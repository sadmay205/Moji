// import { create } from 'zustand';
// import { toast } from 'sonner';
// import { authService } from '@/services/authService';
// import { persist } from 'zustand/middleware';
// import { useChatStore } from './useChatStore';

// export const useAuthStore = create(
//     persist((set, get) => ({
//         accessToken: null,
//         user: null,
//         loading: false,

//         setAccessToken: (accessToken) => {
//             set({ accessToken });
//         },

//         clearState: () => {
//             set({ accessToken: null, user: null, loading: false });
//             localStorage.clear();
//             useChatStore.getState().reset();
//         },

//         signUp: async (username, password, email, firstName, lastName) => {
//             try {
//                 set({ loading: true });
//                 // Call API to sign up
//                 await authService.signUp(username, password, email, firstName, lastName);

//                 toast.success("Đăng ký thành công! Vui lòng đăng nhập.");
//             }
//             catch (error) {
//                 console.error("Sign up error:", error);
//                 toast.error("Đăng ký không thành công.");
//             } finally {
//                 set({ loading: false });
//             }
//         },

//         signIn: async (username, password) => {
//             try {
//                 set({ loading: true });

//                 localStorage.clear();
//                 useChatStore.getState().reset();

//                 const { accessToken } = await authService.signIn(username, password);
//                 get().setAccessToken(accessToken);

//                 await get().fetchMe();
//                 useChatStore.getState().fetchConversations();

//                 toast.success("Đăng nhập thành công!");
//             } catch (error) {
//                 console.error("Sign in error:", error);
//                 toast.error("Đăng nhập không thành công.");
//             } finally {
//                 set({ loading: false });
//             }
//         },

//         signOut: async () => {
//             try {
//                 get().clearState();
//                 await authService.signOut();
//                 toast.success("Đăng xuất thành công!");
//             } catch (error) {
//                 console.error("Sign out error:", error);
//                 toast.error("Đăng xuất không thành công.");
//             } finally {
//                 set({ loading: false });
//             }
//         },

//         fetchMe: async () => {
//             try {
//                 set({ loading: true });
//                 const user = await authService.fetchMe();
//                 set({ user });
//             } catch (error) {
//                 console.error("Fetch me error:", error);
//                 set({ user: null, accessToken: null });
//                 toast.error("Lấy thông tin người dùng không thành công.");
//             } finally {
//                 set({ loading: false });
//             }
//         },

//         refresh: async () => {
//             try {
//                 set({ loading: true });
//                 const { user, fetchMe, setAccessToken } = get();
//                 const accessToken = await authService.refresh();

//                 setAccessToken(accessToken);

//                 if (!user) {
//                     await fetchMe();
//                 }
//             } catch (error) {
//                 console.error("Refresh token error:", error);
//                 toast.error("Cập nhật token không thành công.");
//                 get().clearState();
//             } finally {
//                 set({ loading: false });
//             }
//         }
//     }), {
//         name: 'auth-storage',
//         partialize: (state) => ({ user: state.user })
//     })
// )

import { create } from 'zustand';
import { toast } from 'sonner';
import { authService } from '@/services/authService';
import { persist } from 'zustand/middleware';
import { useChatStore } from './useChatStore';

export const useAuthStore = create(
    persist(
        (set, get) => ({
            // --- 1. STATE ---
            accessToken: null,
            user: null,
            loading: false,

            // --- 2. ACTIONS ---
            setAccessToken: (accessToken) => set({ accessToken }),

            setUser: (user) => {
                set({ user });
            },

            clearState: () => {
                set({ accessToken: null, user: null, loading: false });

                // CHỈ XÓA ĐÚNG KEY CỦA AUTH VÀ CHAT, ĐỪNG DÙNG .clear() XÓA HẾT MỌI THỨ
                localStorage.removeItem('auth-storage');
                localStorage.removeItem('chat-storage');

                // Reset lại kho chat về trạng thái rỗng
                useChatStore.getState().reset();
                sessionStorage.clear();
            },

            signUp: async (username, password, email, firstName, lastName) => {
                try {
                    set({ loading: true });
                    await authService.signUp(username, password, email, firstName, lastName);
                    toast.success("Đăng ký thành công! Vui lòng đăng nhập.");
                } catch (error) {
                    console.error("Sign up error:", error);
                    toast.error("Đăng ký không thành công.");
                } finally {
                    set({ loading: false });
                }
            },

            signIn: async (username, password) => {
                try {
                    get().clearState();

                    set({ loading: true });

                    // Xóa rác cũ trước khi đăng nhập mới (an toàn hơn localStorage.clear())
                    get().clearState();

                    const response = await authService.signIn(username, password);
                    // Lấy accessToken từ response (tùy cấu trúc API của bạn, có thể là response.accessToken)
                    const accessToken = response?.accessToken || response;
                    get().setAccessToken(accessToken);

                    await get().fetchMe();
                    useChatStore.getState().fetchConversations();

                    toast.success("Đăng nhập thành công!");
                } catch (error) {
                    console.error("Sign in error:", error);
                    toast.error("Đăng nhập không thành công.");
                } finally {
                    set({ loading: false });
                }
            },

            signOut: async () => {
                try {
                    // Bật loading để nút đăng xuất quay quay nếu có
                    set({ loading: true });
                    await authService.signOut();
                    get().clearState();
                    toast.success("Đăng xuất thành công!");
                } catch (error) {
                    console.error("Sign out error:", error);
                    toast.error("Đăng xuất không thành công.");
                    // Lỗi mạng thì vẫn ép đăng xuất ở Local cho an toàn
                    get().clearState();
                } finally {
                    set({ loading: false });
                }
            },

            fetchMe: async () => {
                try {
                    set({ loading: true });
                    const user = await authService.fetchMe();
                    set({ user });
                } catch (error) {
                    console.error("Fetch me error:", error);
                    // Nếu fetchMe lỗi (token hết hạn), lập tức xóa state
                    get().clearState();
                    toast.error("Phiên đăng nhập hết hạn.");
                } finally {
                    set({ loading: false });
                }
            },

            refresh: async () => {
                try {
                    set({ loading: true });
                    const accessToken = await authService.refresh();
                    get().setAccessToken(accessToken);

                    // Nếu chưa có user thì đi lấy lại (do F5 trang)
                    if (!get().user) {
                        await get().fetchMe();
                    }
                } catch (error) {
                    console.error("Refresh token error:", error);
                    toast.error("Vui lòng đăng nhập lại.");
                    get().clearState();
                } finally {
                    set({ loading: false });
                }
            }
        }),
        {
            name: 'auth-storage',
            // CHÚ Ý: Chỉ lưu 'user' xuống Local Storage, KHÔNG LƯU accessToken (bảo mật)
            partialize: (state) => ({ user: state.user })
        }
    )
);