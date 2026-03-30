import Friend from "../models/Friend.js";
import Conversation from "../models/Conversation.js";

const pair = (a, b) => (a < b ? [a, b] : [b, a]);

export const checkFriendship = async (req, res, next) => {
    try {
        const me = req.user._id.toString();
        const { type, recipientId, memberIds } = req.body;

        if (type === 'group') {
            return next();
        }

        const targetUser = recipientId || (memberIds && memberIds[0]);

        if (!targetUser) {
            return res.status(400).json({ message: "Recipient ID or memberIds is required" });
        }

        const [userA, userB] = pair(me, targetUser);

        const isFriend = await Friend.findOne({ userA, userB });

        if (!isFriend) {
            return res.status(403).json({ message: "You are not friends" });
        }

        return next();

    } catch (error) {
        console.error("Error in checkFriendship:", error);
        return res.status(500).json({ message: "Internal server error" });
    }
};

export const checkGroupMembership = async (req, res, next) => {
    try {
        const { conversationId } = req.body;
        const userId = req.user._id;

        const conversation = await Conversation.findById(conversationId);

        if (!conversation) {
            return res.status(404).json({ message: "Conversation not found" });
        }

        const isMember = conversation.participants.some(p => p.userId.toString() === userId.toString());

        if (!isMember) {
            return res.status(403).json({ message: "You are not a member of this group" });
        }

        req.conversation = conversation;
        next();
    }
    catch (error) {
        console.error("Error in checkGroupMembership:", error);
        return res.status(500).json({ message: "Internal server error" });
    }
};