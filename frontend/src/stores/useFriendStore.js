import { friendService } from "@/services/friendService";
import { create } from "zustand";

export const useFriendStore = create((set, get) => ({
    friends: [],
    loading: false,
    receivedFriendList: [],
    sentFriendList: [],

    searchByUsername: async (username) => {
        try {
            set({ loading: true });

            const user = await friendService.searchByUsername(username);

            return user;
        }
        catch (error) {
            console.error("Search by username error:", error);
        }
        finally {
            set({ loading: false });
        }
    },

    addFriend: async (to, message) => {
        try {
            set({ loading: true });

            const resultMessage = await friendService.sendFriendRequest(to, message);

            return resultMessage;
        }
        catch (error) {
            console.error("Add friend error:", error);
            return "Error when sent add friend. Please try again."
        }
        finally {
            set({ loading: false });
        }
    },

    getAllFriendRequest: async () => {
        try {
            set({ loading: true });

            const result = await friendService.getAllFriendRequest();

            if (!result) return;

            const { received, sent } = result;

            set({ receivedFriendList: received, sentFriendList: sent })
        }
        catch (error) {
            console.error("Get all friend request error:", error);
        }
        finally {
            set({ loading: false });
        }
    },

    acceptFriendRequest: async (requestId) => {
        try {
            set({ loading: true });

            await friendService.acceptFriendRequest(requestId);

            set((state) => ({
                receivedFriendList: state.receivedFriendList.filter((r) => r._id !== requestId),
            }))
        } catch (error) {
            console.error("Accept friend request error:", error);
            return ("Error when accept friend request. Please try again.")
        } finally {
            set({ loading: false });
        }
    },

    declineFriendRequest: async (requestId) => {
        try {
            set({ loading: true });

            await friendService.declineFriendRequest(requestId);

            set((state) => ({
                receivedFriendList: state.receivedFriendList.filter((r) => r._id !== requestId),
            }))
        } catch (error) {
            console.error("Decline friend request error:", error);
            return ("Error when decline friend request. Please try again.")
        } finally {
            set({ loading: false });
        }
    },

    getFriends: async () => {
        try {
            set({ loading: true })

            const friends = await friendService.getFriendList();

            set({ friends: friends });
        } catch (error) {
            console.error("Get friends error:", error);
            set({ friends: [] });
        } finally {
            set({ loading: false });
        }
    }

}))