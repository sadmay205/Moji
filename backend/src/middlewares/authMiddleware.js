import jwt from "jsonwebtoken";
import User from "../models/User.js";

export const protectRoute = async (req, res, next) => {
    try {
        // 1. Get token từ header
        const authHeader = req.headers['authorization'];
        const token = authHeader && authHeader.split(' ')[1];

        if (!token) {
            return res.status(401).json({ message: "No token provided" });
        }

        // 2. Verify token
        const decoded = jwt.verify(token, process.env.ACCESS_TOKEN_SECRET);

        // 3. Get user từ token
        const user = await User.findById(decoded.userId).select('-hashedPassword');

        if (!user) {
            return res.status(404).json({ message: "User not found" });
        }

        // 4. Resolve user = req
        req.user = user;
        next();

    } catch (error) {
        console.error("Error in auth middleware:", error.message);

        if (error.name === 'TokenExpiredError') {
            return res.status(401).json({ message: "Token expired" });
        }
        if (error.name === 'JsonWebTokenError') {
            return res.status(401).json({ message: "Token not valid" });
        }

        return res.status(500).json({ message: "Internal server error" });
    }
}