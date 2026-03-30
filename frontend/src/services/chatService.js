import api from '@/lib/axios';

const pageLimit = 20;

export const chatService = {
    async fetchConversations() {
        const response = await api.get('/conversations');
        return response.data;
    },

    async fetchMessages(id, cursor) {
        // Dùng object `params` của Axios thay vì tự nối chuỗi bằng dấu ? và &
        const response = await api.get(`/conversations/${id}/messages`, {
            params: {
                limit: pageLimit,
                // Nếu cursor có thật thì gửi, nếu rỗng thì Axios sẽ tự động ẩn nó đi
                cursor: cursor || undefined
            }
        });

        return {
            messages: response.data.messages,
            cursor: response.data.nextCursor
        };
    },

    async sendDirectMessage(recipientId, content, imgUrl, conversationId) {
        const response = await api.post('/messages/direct', {
            recipientId,
            content,
            imgUrl,
            conversationId
        })

        return response.data.message;
    },

    async sendGroupMessage(conversationId, content, imgUrl) {
        const response = await api.post('/messages/group', {
            conversationId,
            content,
            imgUrl
        })

        return response.data.message;
    },

    async markAsSeen(conversationId) {
        const res = await api.patch(`/conversations/${conversationId}/seen`);
        return res.data;
    },

    async createConversation(type, name, memberIds, recipientId) {
        const res = await api.post('/conversations', {
            type,
            name,
            memberIds,
            recipientId
        });
        return res.data.conversation;
    }
}