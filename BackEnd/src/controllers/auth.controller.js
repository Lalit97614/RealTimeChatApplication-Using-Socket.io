import User from "../models/User.js";
import bcrypt from "bcryptjs";
import { generateToken, jwtCookieOptions } from "../lib/util.js";
import { ENV } from "../lib/env.js";
import { sendWelcomeEmail } from "../emails/emailHandler.js";
import cloudinary from "../lib/cloudinary.js";

export const signup = async (req, resp) => {
    const { fullname, email, password } = req.body ?? {};


    try {
        if (typeof fullname !== "string" || typeof email !== "string" || typeof password !== "string" || !fullname.trim() || !email.trim() || !password) {
            return resp.status(400).json({
                success: false,
                message: "All feilds are required"

            })
        }

        if (password.length < 6) {
            return resp.status(400).json({
                success: false,
                message: "Password must be at least 6 characters"
            })
        }

        //check email
        const normalizedEmail = email.trim().toLowerCase();
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(normalizedEmail)) {
            return resp.status(400).json({
                success: false,
                message: "Invalid email format"
            });
        }

        //user already exist
        const existUser = await User.findOne({ email: normalizedEmail })
        if (existUser) {
            return resp.status(409).json({
                success: false,
                message: "Email is already registered"
            })
        }



        const hashPassword = await bcrypt.hash(password, 10);

        const user = await User.create({ fullname: fullname.trim(), email: normalizedEmail, password: hashPassword });

        const token = generateToken(user._id, resp);


        // Send welcome email
        try {
            await sendWelcomeEmail(
                user.email,
                user.fullname,
                ENV.CLIENT_URL
            );
        } catch (error) {
            console.log("Welcome email error:", error);
        }

        return resp.status(201).json({
            success: true,
            message: "User is successfully registered",
            user: {
                id: user._id,
                email: user.email,
                fullname: user.fullname
            }
        })



    } catch (error) {
        console.log(error);
        if (error?.code === 11000) {
            return resp.status(409).json({
                success: false,
                message: "Email is already registered",
            });
        }
        resp.status(500).json({
            success: false,
            message: "Internal Server Error"
        })
    }
}
export const login = async (req, resp) => {
    const { email, password } = req.body ?? {};
    try {
        if (typeof email !== "string" || typeof password !== "string" || !email.trim() || !password) {
            return resp.status(400).json({
                success: false,
                message: "Email and password are required"
            });
        }
        const user = await User.findOne({ email: email.trim().toLowerCase() })
        if (!user) {
            return resp.status(400).json({
                success: false,
                message: "Invalid credentials"
            })
        }
        const isPasswordCorrect = await bcrypt.compare(password, user.password);
        if (!isPasswordCorrect) {
            return resp.status(400).json({
                success: false,
                message: "Invalid credentials"
            })
        }
        const token = generateToken(user._id, resp);
        return resp.status(200).json({
            success: true,
            message: "User is successfully LogedIn",
            user: {
                id: user._id,
                fullname: user.fullname,
                email: user.email,
                profilePic: user.profilePic
            }
        })


    } catch (error) {
        console.error("Error in Login Controller", error);
        resp.status(500).json({
            success: false,
            message: "Internal Server Error"
        })
    }
}

export const logout = async (_, resp) => {
    resp.clearCookie("jwt", jwtCookieOptions);
    return resp.status(200).json({
        success: true,
        message: "Logged out successfully"
    })
}

export const updateProfile = async (req, resp) => {
    try {
        const { profilePic } = req.body ?? {}
        if (typeof profilePic !== "string" || !profilePic.trim()) {
            return resp.status(400).json({
                success: false,
                message: "Profile picture is required"
            })
        }
        if (profilePic.length > 9 * 1024 * 1024) {
            return resp.status(413).json({
                success: false,
                message: "Profile picture payload is too large"
            })
        }
        const userId = req.user._id;
        const uploadResponse = await cloudinary.uploader.upload(profilePic);
        const updatedUser = await User.findByIdAndUpdate(
            userId,
            { profilePic: uploadResponse.secure_url },
            { new: true, runValidators: true }
        ).select("-password")

        return resp.status(200).json({
            success: true,
            message: "Profile pictue is uploaded",
            user: updatedUser
        })
    } catch (error) {
        console.error("Error in updateProfile:", error);

        return resp.status(500).json({
            success: false,
            message: "Internal Server Error"
        });
    }
}
