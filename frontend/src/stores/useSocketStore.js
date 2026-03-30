import { create } from 'zustand';
import { io } from 'socket.io-client';
import { useAuthStore } from './useAuthStore';
import { useChatStore } from './useChatStore';

const baseUrl = import.meta.env.VITE_SOCKET_URL;

export const useSocketStore = create((set, get) => ({
    socket: null,
    onlineUsers: [],

    connectSocket: () => {
        const accessToken = useAuthStore.getState().accessToken;
        const existingSocket = get().socket;

        if (existingSocket) return;

        const socket = io(baseUrl, {
            auth: { token: accessToken },
            transports: ["websocket"]
        });

        set({ socket });

        socket.on("connect", () => {
            console.log("Socket connected");
        });

        // online user
        socket.on("onlineUsers", (userIds) => {
            set({ onlineUsers: userIds });
        })

        // new message
        socket.on("newMessage", (data) => {
            const { conversation, message, unreadCounts } = data;
            useChatStore.getState().addMessage(message);

            const lastMessage = {
                _id: conversation.lastMessage._id,
                content: conversation.lastMessage.content,
                createdAt: conversation.lastMessage.createdAt,
                sender: {
                    _id: conversation.lastMessage.senderId,
                    displayName: "",
                    avatarUrl: null
                }
            };

            const updatedConversation = {
                ...conversation,
                lastMessage,
                unreadCounts
            }

            delete updatedConversation.participants;

            if (useChatStore.getState().activeConversationId === message.conversationId) {
                useChatStore.getState().markAsSeen();
            }

            useChatStore.getState().updateConversation(updatedConversation);
        })

        // read message
        socket.on("readMessage", ({ conversation, lastMessage }) => {
            const updated = {
                ...conversation, lastMessage
            };

            delete updated.participants;

            useChatStore.getState().updateConversation(updated);
        })

        // new group
        socket.on("newGroup", (conversation) => {
            useChatStore.getState().addConversation(conversation);
            socket.emit("joinConversation", conversation._id);
        })

    },

    disconnectSocket: () => {
        const socket = get().socket;
        if (socket) {
            socket.disconnect();
            set({ socket: null, onlineUsers: [] });
        }
    }
}));