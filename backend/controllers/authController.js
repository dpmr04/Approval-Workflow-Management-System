
const User = require("../models/User.js");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const crypto = require("crypto");
const transporter = require("../config/mailer.js");

// REGISTER CREATOR
exports.register = async (req, res) => {
    try {
        const { name, email, password, role } = req.body || {};

        if (!name || !email || !password || !role) {
            return res.status(400).json({
                message: "All fields are required"
            });
        }

        // Only creators can register publicly
        if (role !== "CREATOR") {
            return res.status(403).json({
                message: "Only Creator registration is allowed"
            });
        }

        if (password.length < 8) {
            return res.status(400).json({
                message: "Password must be at least 8 characters"
            });
        }

        const normalizedEmail = email.trim().toLowerCase();

        const existingUser = await User.findOne({
            email: normalizedEmail
        });

        if (existingUser) {
            return res.status(409).json({
                message: "Email already registered"
            });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const user = await User.create({
            name,
            email: normalizedEmail,
            password: hashedPassword,
            role: "CREATOR"
        });

        return res.status(201).json({
            message: "Creator registration successful",
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                role: user.role
            }
        });

    } catch (error) {
        console.error("Registration Error:", error.message);

        return res.status(500).json({
            message: "Registration failed"
        });
    }
};


// LOGIN CREATOR / APPROVER
exports.login = async (req, res) => {
    try {
        const { email, password } = req.body || {};

        if (!email || !password) {
            return res.status(400).json({
                message: "Email and password are required"
            });
        }

        const user = await User.findOne({
            email: email.trim().toLowerCase()
        });

        if (!user) {
            return res.status(401).json({
                message: "Invalid email or password"
            });
        }

        const isMatch = await bcrypt.compare(
            password,
            user.password
        );

        if (!isMatch) {
            return res.status(401).json({
                message: "Invalid email or password"
            });
        }

        const token = jwt.sign(
            {
                id: user._id,
                role: user.role
            },
            process.env.JWT_SECRET,
            { expiresIn: "1d" }
        );

        return res.status(200).json({
            message: "Login successful",
            token,
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                role: user.role
            }
        });

    } catch (error) {
        console.error("Login Error:", error.message);

        return res.status(500).json({
            message: "Login failed"
        });
    }
};


// FORGOT PASSWORD - SEND OTP
exports.forgotPassword = async (req, res) => {
    try {
        const { email } = req.body || {};

        if (!email || typeof email !== "string") {
            return res.status(400).json({
                message: "Valid email is required"
            });
        }

        const normalizedEmail = email.trim().toLowerCase();

        console.log(
            "[FORGOT PASSWORD] Request received for:",
            normalizedEmail
        );
        const mongoose = require("mongoose");
        console.log("DATABASE:", mongoose.connection.name);
        console.log("COLLECTION:", User.collection.name);
        console.log("EMAIL SEARCH:", JSON.stringify(normalizedEmail));

        // Find account
        const user = await User.findOne({
            email: normalizedEmail
        });

        console.log(
            "[FORGOT PASSWORD] User found:",
            Boolean(user)
        );

        if (!user) {
            console.log(
                "[FORGOT PASSWORD] No matching account found."
            );

            return res.status(200).json({
                message: "If the account exists, an OTP will be sent."
            });
        }

        console.log(
            "[FORGOT PASSWORD] User role:",
            user.role
        );

        // Resend cooldown: 60 seconds
        if (
            user.resetOtpLastSent &&
            Date.now() - user.resetOtpLastSent.getTime() < 60000
        ) {
            console.log(
                "[FORGOT PASSWORD] OTP cooldown active."
            );

            return res.status(429).json({
                message: "Please wait before requesting another OTP."
            });
        }

        // Generate six-digit OTP
        const otp = crypto.randomInt(100000, 1000000).toString();

        // Store only hashed OTP
        user.resetOtpHash = crypto
            .createHash("sha256")
            .update(otp)
            .digest("hex");

        user.resetOtpExpires = new Date(
            Date.now() + 10 * 60 * 1000
        );

        user.resetOtpAttempts = 0;
        user.resetOtpLastSent = new Date();

        // Save OTP details in MongoDB
        await user.save();

        console.log(
            "[FORGOT PASSWORD] OTP saved successfully for user:",
            user._id.toString()
        );

        try {
            if (!process.env.OTP_RECEIVER_EMAIL) {
                throw new Error(
                    "OTP_RECEIVER_EMAIL environment variable is missing"
                );
            }

            console.log(
                "[FORGOT PASSWORD] Sending email through Resend."
            );

            const { data, error } = await transporter.emails.send({
                from: "ApprovalFlow <onboarding@resend.dev>",
                to: process.env.OTP_RECEIVER_EMAIL,
                subject: "Password Reset OTP",
                text: `Your password reset OTP is ${otp}. It expires in 10 minutes.`
            });

            if (error) {
                console.error("RESEND ERROR:", error);
                throw new Error(error.message);
            }

            if (!data || !data.id) {
                throw new Error(
                    "Resend did not return an email ID."
                );
            }

            console.log(
                "[FORGOT PASSWORD] OTP email accepted by Resend. Email ID:",
                data.id
            );

        } catch (emailError) {
            console.error(
                "[FORGOT PASSWORD] Email sending failed:",
                emailError.message
            );

            // Clear OTP if email sending fails
            user.resetOtpHash = null;
            user.resetOtpExpires = null;
            user.resetOtpAttempts = 0;
            user.resetOtpLastSent = null;

            await user.save();

            throw emailError;
        }

        return res.status(200).json({
            message: "If the account exists, an OTP will be sent."
        });

    } catch (error) {
        console.error(
            "[FORGOT PASSWORD] ERROR:",
            error.message
        );

        return res.status(500).json({
            message: "Unable to send OTP. Please try again later."
        });
    }
};


// RESET PASSWORD - VERIFY OTP
exports.resetPassword = async (req, res) => {
    try {
        const { email, otp, newPassword } = req.body || {};

        if (!email || !otp || !newPassword) {
            return res.status(400).json({
                message: "Email, OTP and new password are required"
            });
        }

        if (!/^\d{6}$/.test(otp)) {
            return res.status(400).json({
                message: "Invalid or expired OTP"
            });
        }

        if (newPassword.length < 8) {
            return res.status(400).json({
                message: "Password must be at least 8 characters"
            });
        }
        

        const user = await User.findOne({
            email: email.trim().toLowerCase()
        });

        if (!user || !user.resetOtpHash || !user.resetOtpExpires) {
            return res.status(400).json({
                message: "Invalid or expired OTP"
            });
        }

        if (user.resetOtpExpires.getTime() < Date.now()) {
            user.resetOtpHash = null;
            user.resetOtpExpires = null;
            user.resetOtpAttempts = 0;
            user.resetOtpLastSent = null;

            await user.save();

            return res.status(400).json({
                message: "OTP expired. Request a new one."
            });
        }

        if (user.resetOtpAttempts >= 5) {
            user.resetOtpHash = null;
            user.resetOtpExpires = null;
            user.resetOtpAttempts = 0;
            user.resetOtpLastSent = null;

            await user.save();

            return res.status(400).json({
                message: "Too many attempts. Request a new OTP."
            });
        }

        const enteredOtpHash = crypto
            .createHash("sha256")
            .update(otp)
            .digest("hex");

        if (enteredOtpHash !== user.resetOtpHash) {
            user.resetOtpAttempts += 1;
            await user.save();

            return res.status(400).json({
                message: "Invalid or expired OTP"
            });
        }

        user.password = await bcrypt.hash(newPassword, 10);

        user.resetOtpHash = null;
        user.resetOtpExpires = null;
        user.resetOtpAttempts = 0;
        user.resetOtpLastSent = null;

        await user.save();

        return res.status(200).json({
            message: "Password reset successful. Please log in."
        });

    } catch (error) {
        console.error("Reset Password Error:", error.message);

        return res.status(500).json({
            message: "Password reset failed."
        });
    }
};


// CHANGE PASSWORD - LOGGED-IN USERS
exports.changePassword = async (req, res) => {
    try {
        const { currentPassword, newPassword } = req.body || {};

        if (!currentPassword || !newPassword) {
            return res.status(400).json({
                message: "Current password and new password are required"
            });
        }

        if (newPassword.length < 8) {
            return res.status(400).json({
                message: "New password must be at least 8 characters"
            });
        }

        const user = await User.findById(req.user.id);

        if (!user) {
            return res.status(404).json({
                message: "User not found"
            });
        }

        const isMatch = await bcrypt.compare(
            currentPassword,
            user.password
        );

        if (!isMatch) {
            return res.status(401).json({
                message: "Current password is incorrect"
            });
        }

        if (currentPassword === newPassword) {
            return res.status(400).json({
                message: "New password must be different"
            });
        }

        user.password = await bcrypt.hash(newPassword, 10);

        await user.save();

        return res.status(200).json({
            message: "Password changed successfully"
        });

    } catch (error) {
        console.error("Change Password Error:", error.message);

        return res.status(500).json({
            message: "Password change failed"
        });
    }
};
