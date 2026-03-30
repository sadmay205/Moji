import bcrypt from "bcrypt";
import User from "../models/User.js";
import Session from "../models/Session.js";

import jwt from "jsonwebtoken";
import crypto from "crypto";

const ACCESS_TOKEN_TTL = '30m';
const REFRESH_TOKEN_TTL = 14 * 24 * 60 * 60 * 1000;

export const signUp = async (req, res) => {
    try {
        const { username, password, email, firstName, lastName } = req.body;

        // Validate input
        if (!username || !password || !email || !firstName || !lastName) {
            return res.status(400).json({ message: "All fields are required." });
        }

        // Check if user already exists
        const duplicateUser = await User.findOne({ username });

        if (duplicateUser) {
            return res.status(409).json({ message: "User already exists." });
        }

        // Hash password
        const hashedPassword = await bcrypt.hash(password, 10);

        // Create new user
        await User.create({
            username,
            hashedPassword: hashedPassword,
            email,
            displayName: `${lastName} ${firstName}`
        })

        // Respond with success
        return res.status(201).json({ message: "User created successfully." });
    } catch (error) {
        console.error("Error during sign up:", error);
        return res.status(500).json({ message: "Internal server error." });
    }
}

export const signIn = async (req, res) => {
    try {
        // Input 
        const { username, password } = req.body;

        if (!username || !password) {
            return res.status(400).json({ message: "All fields are required." });
        }

        // Compare hashed passwords
        const user = await User.findOne({ username });

        if (!user) {
            return res.status(401).json({ message: "User not found." });
        }

        // Check password
        const passwordCorrect = await bcrypt.compare(password, user.hashedPassword);

        if (!passwordCorrect) {
            return res.status(401).json({ message: "Incorrect password or username." });
        }
        // If correct, create jwt token
        const accessToken = jwt.sign({ userId: user._id }, process.env.ACCESS_TOKEN_SECRET, { expiresIn: ACCESS_TOKEN_TTL });

        // Create refresh token
        const refreshToken = crypto.randomBytes(64).toString('hex');

        // Create collection session in database 
        await Session.create({
            userId: user._id,
            refreshToken,
            expiresAt: new Date(Date.now() + REFRESH_TOKEN_TTL)
        });

        // Give refresh token in cookie
        res.cookie('refreshToken', refreshToken, {
            httpOnly: true,
            secure: true,
            sameSite: 'none',
            maxAge: REFRESH_TOKEN_TTL
        });

        // Give access token in response
        return res.status(200).json({ message: `User ${user.displayName} logged in successfully.`, accessToken });
    } catch (error) {
        console.error("Error during sign in:", error);
        return res.status(500).json({ message: "Internal server error." });
    }
}

export const signOut = async (req, res) => {
    try {
        // Get refresh token from cookie
        const token = req.cookies?.refreshToken;

        if (token) {
            // Delete refresh token from database
            await Session.deleteOne({ refreshToken: token });

            // Clear cookie
            res.clearCookie('refreshToken');
        }

        return res.status(200).json({ message: "User signed out successfully." });
    } catch (error) {
        console.error("Error during sign out:", error);
        return res.status(500).json({ message: "Internal server error." });
    }
}

export const refreshToken = async (req, res) => {
    try {
        // Get refresh token from cookie
        const token = req.cookies?.refreshToken;

        if (!token) {
            return res.status(401).json({ message: "Token not exists." });
        }

        // Compare token with database
        const session = await Session.findOne({ refreshToken: token });

        if (!session) {
            return res.status(403).json({ message: "Invalid token or token expired." });
        }
        // Check if token exists
        if (session.expiresAt < new Date()) {
            await Session.deleteOne({ refreshToken: token });
            return res.status(403).json({ message: "Token expired." });
        }
        // Create new access token
        const accessToken = jwt.sign({ userId: session.userId }, process.env.ACCESS_TOKEN_SECRET, { expiresIn: ACCESS_TOKEN_TTL });

        // Return new access token
        return res.status(200).json({ accessToken });
    } catch (error) {
        console.error("Error during token refresh:", error);
        return res.status(500).json({ message: "Internal server error." });
    }
}