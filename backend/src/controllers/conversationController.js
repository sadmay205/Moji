import { urlencoded } from "express";
import Conversation from "../models/Conversation.js";
import Message from "../models/Message.js";
import { io } from "../socket/index.js";

export const createConversation = async (req, res) => {
    try {
        const { type, name, memberIds } = req.body;
        const userId = req.user._id;

        if (!type || (type === 'group' && !name) || !memberIds || !Array.isArray(memberIds) || memberIds.length === 0) {
            return res.status(400).json({ message: "Type NameGroup and memberIds are required" });
        }

        let conversation;

        if (type === 'direct') {
            const participantId = memberIds[0];

            conversation = await Conversation.findOne({
                type: 'direct',
                "participants.userId": { $all: [userId, participantId] }
            });

            if (!conversation) {
                conversation = new Conversation({
                    type: 'direct',
                    participants: [{ userId }, { userId: participantId }],
                    lastMessageAt: new Date(),
                });
                await conversation.save();
            }
        }

        if (type === 'group') {
            conversation = new Conversation({
                type: 'group',
                participants: [{ userId },
                ...memberIds.map((id) => ({ userId: id }))
                ],
                group: {
                    name,
                    createdBy: userId
                },
                lastMessageAt: new Date(),
            });
            await conversation.save();
        }

        if (!conversation) {
            return res.status(400).json({ message: "Conversation type is not correct" });
        }

        await conversation.populate([
            { path: 'participants.userId', select: "displayName avatarUrl" },
            { path: "seenBy", select: "displayName avatarUrl" },
            { path: "lastMessage.senderId", select: "displayName avatarUrl" }
        ]);

        const participants = (conversation.participants || []).map((p) => ({
            _id: p.userId?._id,
            displayName: p.userId?.displayName,
            avatarUrl: p.userId?.avatarUrl ?? null,
            joinedAt: p.joinedAt
        }));

        const formatted = { ...conversation.toObject(), participants }

        if (type === 'group') {
            memberIds.forEach((userId) => { io.to(userId).emit("newGroup", formatted) })
        }

        return res.status(201).json({ conversation: formatted });

    } catch (error) {
        console.error("Error in createConversation:", error);
        return res.status(500).json({ message: "Internal server error" });
    }
};

export const getConversation = async (req, res) => {
    try {
        const userId = req.user._id;
        const conversations = await Conversation.find({
            "participants.userId": userId
        }).sort({ lastMessageAt: -1 }).populate({
            path: 'participants.userId',
            select: "displayName avatarUrl"
        }).populate({
            path: 'lastMessage.senderId',
            select: "displayName avatarUrl"
        }).populate({
            path: 'seenBy',
            select: "displayName avatarUrl"
        }).lean();

        const formatted = conversations.map((convo) => {
            const participants = (convo.participants || [])
                .map((p) => {
                    if (!p.userId) {
                        return null;
                    }

                    return {
                        _id: p.userId._id,
                        displayName: p.userId.displayName,
                        avatarUrl: p.userId.avatarUrl,
                        joinedAt: p.joinedAt
                    };
                })
                .filter(p => p !== null);

            return {
                ...convo,
                participants,
                unreadCounts: convo.unreadCounts || {},
            }
        });

        return res.status(200).json({ conversations: formatted });

    } catch (error) {
        console.error("Error when getConversation:", error);
        return res.status(500).json({ message: "Internal server error" });
    }
};

export const getMessages = async (req, res) => {
    try {
        const { conversationId } = req.params;
        const { limit = 50, cursor } = req.query;

        const query = { conversationId };

        if (cursor) {
            query.createdAt = { $lt: new Date(cursor) };
        }

        // 2. Query Database
        let messages = await Message.find(query)
            .sort({ createdAt: -1 })
            .limit(parseInt(limit) + 1)
            .populate({
                path: "senderId",
                select: "displayName avatarUrl"
            })
            .lean();

        let nextCursor = null;

        // 3. Xử lý logic phân trang
        if (messages.length > limit) {
            const nextMessage = messages[messages.length - 1];
            nextCursor = nextMessage.createdAt.toISOString();
            messages.pop(); // Vứt cái thừa ra đi
        }

        messages = messages.reverse();

        return res.status(200).json({ messages, nextCursor });

    } catch (error) {
        console.error("Error when getMessages:", error);
        return res.status(500).json({ message: "Internal server error" });
    }
};

export const getUserConversationForSocketIO = async (userId) => {
    try {
        const conversations = await Conversation.find(
            {
                "participants.userId": userId
            },
            { _id: 1 }
        );

        return conversations.map((c) => c._id.toString());
    } catch (error) {
        console.error("Error in getUserConversationForSocketIO:", error);
        return [];
    }
}

export const markAsSeen = async (req, res) => {
    try {
        const { conversationId } = req.params;
        const userId = req.user._id.toString();

        const conversation = await Conversation.findById(conversationId).lean();

        if (!conversation) {
            return res.status(404).json({ message: "Conversation not found" });
        }

        const last = conversation.lastMessage;

        if (!last) {
            return res.status(200).json({ message: "No new message" });
        }

        if (last.senderId.toString() === userId) {
            return res.status(200).json({ message: "Sender no ned mark as seen" });
        }

        const updated = await Conversation.findByIdAndUpdate(conversationId, {
            $addToSet: { seenBy: userId },
            $set: { [`unreadCounts.${userId}`]: 0 },
        }, {
            new: true
        });

        io.to(conversationId).emit("readMessage", {
            conversation: updated,
            lastMessage: {
                _id: updated?.lastMessage._id,
                content: updated?.lastMessage.content,
                createdAt: updated?.lastMessage.createdAt,
                sender: {
                    _id: updated?.lastMessage.senderId
                },
            },
        });

        return res.status(200).json({
            message: "Mark as seen successfully",
            seenBy: updated?.seenBy || [],
            myUnreadCount: updated?.unreadCounts?.[userId] || 0
        });

    } catch (error) {
        console.error("Error in markAsSeen:", error);
        return res.status(500).json({ message: "Internal server error" });
    }
}