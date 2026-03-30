import { useAuthStore } from "@/stores/useAuthStore";
import axios from "axios";

const api = axios.create({
    baseURL: import.meta.env.VITE_API_URL,
    withCredentials: true
});

// Add access token to headers
api.interceptors.request.use((config) => {
    const { accessToken } = useAuthStore.getState();
    if (accessToken) {
        config.headers.Authorization = `Bearer ${accessToken}`;
    }
    return config;
});

api.interceptors.response.use((res) => res, async (error) => {
    const originalRequest = error.config;
    if (originalRequest.url.includes("/auth/signin") ||
        originalRequest.url.includes("/auth/signup") ||
        originalRequest.url.includes("/auth/refresh")) {
        return Promise.reject(error);
    }

    originalRequest._retryCount = originalRequest._retryCount || 0;


    if (error.response.status === 401 && originalRequest._retryCount < 4) {
        try {
            originalRequest._retryCount += 1;
            console.log("refresh", originalRequest._retryCount);
            const res = await api.post('/auth/refresh', { withCredentials: true });
            const newAccessToken = res.data.accessToken;

            useAuthStore.getState().setAccessToken(newAccessToken);

            originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;
            return api(originalRequest);
        } catch (refreshError) {
            useAuthStore.getState().clearState();
            return Promise.reject(refreshError);
        }
    }
    return Promise.reject(error);
});


export default api;

// import { useAuthStore } from "@/stores/useAuthStore";
// import axios from "axios";

// const api = axios.create({
//     baseURL: import.meta.env.MODE === 'development' ? 'http://localhost:5001/api' : '/api',
//     withCredentials: true
// });

// api.interceptors.request.use((config) => {
//     const { accessToken } = useAuthStore.getState();
//     if (accessToken) {
//         config.headers.Authorization = `Bearer ${accessToken}`;
//     }
//     return config;
// }, (error) => Promise.reject(error));

// api.interceptors.response.use((res) => res, async (error) => {
//     const originalRequest = error.config;
//     const status = error.response ? error.response.status : null;
//     if (status === 401 && !originalRequest._retry) {
//         if (originalRequest.url.includes("/auth/refresh") ||
//             originalRequest.url.includes("/auth/signup") ||
//             originalRequest.url.includes("/auth/signin")) {
//             return Promise.reject(error);
//         }

//         originalRequest._retry = true;

//         try {
//             console.log("Token hết hạn (401) > Đang refresh...");
//             const res = await api.post('/auth/refresh');
//             const newAccessToken = res.data.accessToken;

//             useAuthStore.getState().setAccessToken(newAccessToken);
//             originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;

//             return api(originalRequest);
//         } catch (refreshError) {
//             useAuthStore.getState().clearState();
//             return Promise.reject(refreshError);
//         }
//     }

//     return Promise.reject(error);
// }
// );

// export default api;