import Friend from "../models/Friend.js";
import User from "../models/User.js";
import FriendRequest from "../models/FriendRequest.js";

export const sendFriendRequest = async (req, res) => {
    try {
        const { to, message } = req.body;

        const from = req.user._id;

        if (from.toString() === to.toString()) {
            return res.status(400).json({ message: "You can't send friend request to yourself" });
        }

        const userExists = await User.findOne({ _id: to });

        if (!userExists) {
            return res.status(404).json({ message: "User not found" });
        }

        let userA = from.toString();
        let userB = to.toString();

        if (userA > userB) {
            [userA, userB] = [userB, userA];
        }

        const [alreadyFriends, existingRequest] = await Promise.all([
            Friend.findOne({ userA, userB }),
            FriendRequest.findOne({ $or: [{ from, to }, { from: to, to: from }] })
        ])

        if (alreadyFriends) {
            return res.status(400).json({ message: "You are already friends" });
        }

        if (existingRequest) {
            return res.status(400).json({ message: "Friend request already sent" });
        }

        const request = await FriendRequest.create({ from, to, message });

        return res.status(201).json({ message: "Friend request sent successfully", request });
    } catch (error) {
        console.error("Error in addFriend:", error);
        return res.status(500).json({ message: "Internal server error" });
    }
};

export const acceptFriendRequest = async (req, res) => {
    try {
        const { requestId } = req.params;
        const userId = req.user._id;

        const request = await FriendRequest.findById(requestId);

        if (!request) {
            return res.status(404).json({ message: "Friend request not found" });
        }

        if (request.to.toString() !== userId.toString()) {
            return res.status(403).json({ message: "You are not authorized to accept this request" });
        }

        const friend = await Friend.create({ userA: request.from, userB: request.to });

        await FriendRequest.deleteOne({ _id: requestId });

        const from = await User.findById(request.from).select('_id displayName avatarUrl').lean();

        return res.status(200).json({
            message: "Friend request accepted successfully", newFriend: {
                _id: friend._id,
                displayName: from.displayName,
                avatarUrl: from.avatarUrl
            }
        });

    } catch (error) {
        console.error("Error when give accept request addFriend", error);
        return res.status(500).json({ message: "Internal server error" });
    }
};

export const declineFriendRequest = async (req, res) => {
    try {
        const { requestId } = req.params;
        const userId = req.user._id;

        const request = await FriendRequest.findById(requestId);

        if (!request) {
            return res.status(404).json({ message: "Friend request not found" });
        }

        if (request.to.toString() !== userId.toString()) {
            return res.status(403).json({ message: "You are not authorized to decline this request" });
        }

        await FriendRequest.deleteOne({ _id: requestId });

        return res.status(200).json({ message: "Friend request declined successfully" });

    } catch (error) {
        console.error("Error when give decline request addFriend", error);
        return res.status(500).json({ message: "Internal server error" });
    }
}

export const getAllFriends = async (req, res) => {
    try {
        const userId = req.user._id;

        const friends = await Friend.find({
            $or: [
                { userA: userId },
                { userB: userId }
            ]
        })
            .populate('userA', '_id displayName avatarUrl username')
            .populate('userB', '_id displayName avatarUrl username')
            .lean();

        if (!friends || friends.length === 0) {
            return res.status(200).json({ friends: [] });
        }

        const friendList = friends.map(friend => {
            if (friend.userA._id.toString() === userId.toString()) {
                return friend.userB;
            }
            return friend.userA;
        });

        return res.status(200).json({ friends: friendList });

    } catch (error) {
        console.log("Error when get list all friend", error);
        return res.status(500).json({ message: "Internal server error" });
    }
}

export const getFriendRequests = async (req, res) => {
    try {
        const userId = req.user._id;

        const populateFields = '_id username displayName avatarUrl';

        const [sent, received] = await Promise.all([
            FriendRequest.find({ from: userId }).populate('to', populateFields),
            FriendRequest.find({ to: userId }).populate('from', populateFields)
        ])

        res.status(200).json({ sent, received });
    } catch (error) {
        console.log("Error when get list friend request", error);
        return res.status(500).json({ message: "Internal server error" });
    }
}


