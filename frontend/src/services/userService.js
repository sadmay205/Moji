import api from "@/lib/axios";

export const userService = {
    uploadAvatarUrl: async (formData) => {
        const res = await api.post("/users/uploadAvatar", formData, {
            headers: {
                "Content-Type": "multipart/form-data"
            }
        });

        return res.data;
    }
}