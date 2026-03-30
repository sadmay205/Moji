import { chatService } from '@/services/chatService';
import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { useAuthStore } from './useAuthStore';
import { useSocketStore } from './useSocketStore';

export const useChatStore = create(
    persist(
        (set, get) => ({
            conversations: [],
            messages: {},
            activeConversationId: null,
            convoLoading: false, // conversation loading
            messagesLoading: false, // messages loading
            loading: false,

            setActiveConversationId: (id) => set({ activeConversationId: id }),

            reset: () => set({
                conversations: [],
                messages: {},
                activeConversationId: null,
                convoLoading: false, // conversation loading
                messagesLoading: false, // messages loading
            }),

            fetchConversations: async () => {
                try {
                    set({ convoLoading: true });
                    // ERROR
                    // const conversations = await chatService.fetchConversations();
                    // set({ conversations, loading: false });
                    const response = await chatService.fetchConversations();

                    // ĐÃ FIX BÓC DỮ LIỆU: Đảm bảo luôn lấy ra Mảng (Array)
                    // Nếu response có chứa mảng conversations thì lấy, không thì lấy chính nó, lỗi thì trả mảng rỗng
                    const conversationsData = response?.conversations || response || [];
                    const validConversations = Array.isArray(conversationsData) ? conversationsData : [];

                    set({ conversations: validConversations, convoLoading: false });
                } catch (error) {
                    console.error("Fetch conversations error:", error);
                    set({ convoLoading: false });
                }
            },

            fetchMessages: async (conversationId) => {
                const { activeConversationId, messages } = get();
                const { user } = useAuthStore.getState();

                const convoId = conversationId ?? activeConversationId;

                if (!convoId) return;

                const current = messages?.[convoId];
                const nextCursor = current?.nextCursor === undefined ? "" : current?.nextCursor;

                if (nextCursor === null) return;

                set({ messagesLoading: true });

                try {
                    const { messages: fetched, cursor } = await chatService.fetchMessages(convoId, nextCursor);

                    const processed = fetched.map((m) => {
                        const senderIdStr = String(m.senderId?._id || m.senderId);
                        const myIdStr = String(user?._id);

                        return {
                            ...m,
                            isOwn: senderIdStr === myIdStr
                        };
                    });

                    set((state) => {
                        const prev = state.messages[convoId]?.items || [];
                        const merged = prev.length > 0 ? [...processed, ...prev] : processed;

                        return {
                            messages: {
                                ...state.messages,
                                [convoId]: {
                                    items: merged,
                                    hasMore: !!cursor,
                                    nextCursor: cursor ?? null
                                }
                            }
                        }
                    })
                } catch (error) {
                    console.error("Fetch messages error:", error);
                } finally {
                    set({ messagesLoading: false });
                }
            },

            sendDirectMessage: async (recipientId, content, imgUrl) => {
                try {
                    const { activeConversationId } = get();
                    await chatService.sendDirectMessage(recipientId, content, imgUrl, activeConversationId || undefined);

                    set((state) => ({
                        conversations: state.conversations.map((c) => c._id === activeConversationId ? { ...c, seenBy: [] } : c)
                    }))
                } catch (error) {
                    console.error("Send direct message error:", error);
                }
            },

            sendGroupMessage: async (conversationId, content, imgUrl) => {
                try {
                    await chatService.sendGroupMessage(conversationId, content, imgUrl);

                    set((state) => ({
                        conversations: state.conversations.map((c) => c._id === get().activeConversationId ? { ...c, seenBy: [] } : c)
                    }))
                } catch (error) {
                    console.error("Send group message error:", error);
                }
            },

            addMessage: async (message) => {
                try {
                    const { user } = useAuthStore.getState();
                    const { fetchMessages } = get();

                    const senderIdStr = String(message.senderId?._id || message.senderId);
                    const myIdStr = String(user?._id);
                    message.isOwn = senderIdStr === myIdStr;

                    const convoId = message.conversationId;

                    let prevItems = get().messages[convoId]?.items ?? [];

                    // Nếu chưa có tin nhắn nào, load lịch sử về trước
                    if (prevItems.length === 0) {
                        await fetchMessages(message.conversationId);
                        prevItems = get().messages[convoId]?.items ?? [];
                    }

                    set((state) => {
                        if (prevItems.some((m) => m._id === message._id)) {
                            return state;
                        }

                        const currentConvoMessages = state.messages[convoId] || {};

                        return {
                            messages: {
                                ...state.messages,
                                [convoId]: {
                                    items: [...prevItems, message],
                                    hasMore: currentConvoMessages.hasMore || false,
                                    nextCursor: currentConvoMessages.nextCursor || null,
                                }
                            }
                        }
                    });
                } catch (error) {
                    console.error("Add message error:", error);
                }
            },

            updateConversation: (conversation) => {
                set((state) => {
                    const updatedConversation = { ...conversation };

                    return {
                        conversations: state.conversations.map((c) =>
                            c._id === conversation._id ? { ...c, ...updatedConversation } : c
                        )
                    };
                });
            },

            markAsSeen: async () => {
                try {
                    const { user } = useAuthStore.getState();
                    const { activeConversationId, conversations } = get();

                    if (!activeConversationId || !user) {
                        return null;
                    }

                    const convo = conversations.find((c) => c._id === activeConversationId);

                    if (!convo) {
                        return null;
                    }

                    if ((convo.unreadCounts?.[user._id] ?? 0) === 0) {
                        return null;
                    }

                    await chatService.markAsSeen(activeConversationId);

                    set((state) => ({
                        conversations: state.conversations.map((c) => c._id === activeConversationId && c.lastMessage ? {
                            ...c, unreadCounts: {
                                ...c.unreadCounts,
                                [user._id]: 0
                            }
                        } : c)
                    }));
                } catch (error) {
                    console.error("Mark as seen error:", error);
                }
            },

            addConversation: (conversation) => {
                set((state) => {
                    const exists = state.conversations.some((c) => c._id.toString() === conversation._id.toString());

                    return ({
                        conversations: exists ? state.conversations : [conversation, ...state.conversations],
                        activeConversationId: conversation._id
                    })
                })
            },

            createConversation: async (type, name, memberIds, recipientId) => {
                try {
                    set({ loading: true });
                    const conversation = await chatService.createConversation(type, name, memberIds, recipientId);

                    get().addConversation(conversation);
                    useSocketStore.getState().socket?.emit("createConversation", conversation._id);
                } catch (error) {
                    console.error("Create conversation error:", error.response?.data?.message || error.message);
                } finally {
                    set({ loading: false });
                }
            }


        }),
        {
            name: 'chat-storage',
            partialize: (state) => ({ conversations: state.conversations })
        }
    )
)