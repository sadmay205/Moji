import api from "@/lib/axios";

export const friendService = {
    async searchByUsername(username) {
        const res = await api.get("/users/search", {
            params: { username }
        });
        return res.data.user;
    },

    async sendFriendRequest(to, message) {
        const res = await api.post("/friends/requests", { to, message });
        return res.data.message;
    },

    async getAllFriendRequest() {
        const res = await api.get("/friends/requests");
        const { sent, received } = res.data;
        return { sent, received };
    },

    async acceptFriendRequest(requestId) {
        const res = await api.post(`/friends/requests/${requestId}/accept`);
        return res.data.requestAcceptedBy;
    },

    async declineFriendRequest(requestId) {
        const res = await api.post(`/friends/requests/${requestId}/decline`);
        return res.data;
    },

    async getFriendList() {
        const res = await api.get("/friends");
        return res.data.friends;
    }
}