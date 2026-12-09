
const User = require("../models/User.js");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const crypto = require("crypto");
const transporter = require("../config/mailer.js");

// REGISTER USER
exports.register = async (req, res) => {
    try {
        const { name, email, password, role } = req.body || {};

        // Check required fields
        if (!name || !email || !password || !role) {
            return res.status(400).json({
                message: "All fields are required"
            });
        }

        // Check valid role
        if (!["CREATOR", "APPROVER"].includes(role)) {
            return res.status(400).json({
                message: "Invalid role"
            });
        }

        // Check existing user
        const existingUser = await User.findOne({ email });

        if (existingUser) {
            return res.status(409).json({
                message: "Email already registered"
            });
        }

        // Hash password
        const hashedPassword = await bcrypt.hash(password, 10);

        // Create user in MongoDB
        const user = await User.create({
            name,
            email,
            password: hashedPassword,
            role
        });

        return res.status(201).json({
            message: "Registration successful",
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                role: user.role
            }
        });

    } catch (error) {
        console.error("Registration Error:", error);

        return res.status(500).json({
            message: "Registration failed",
            error: error.message
        });
    }
};


// LOGIN USER
exports.login = async (req, res) => {
    try {
        const { email, password } = req.body || {};

        // Check required fields
        if (!email || !password) {
            return res.status(400).json({
                message: "Email and password are required"
            });
        }

        // Find user
        const user = await User.findOne({ email });

        if (!user) {
            return res.status(401).json({
                message: "Invalid email or password"
            });
        }

        // Compare password
        const isMatch = await bcrypt.compare(
            password,
            user.password
        );

        if (!isMatch) {
            return res.status(401).json({
                message: "Invalid email or password"
            });
        }

        // Generate JWT token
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
        console.error("Login Error:", error);

        return res.status(500).json({
            message: "Login failed",
            error: error.message
        });
    }
};

// FORGOT PASSWORD - SEND OTP
exports.forgotPassword = async (req, res) => {
    try {
        const { email } = req.body || {};

        if (!email) {
            return res.status(400).json({
                message: "Email is required"
            });
        }

        const user = await User.findOne({
            email: email.trim().toLowerCase()
        });

        // Use the same response whether the account exists or not
        if (!user) {
            return res.status(200).json({
                message: "If the account exists, an OTP will be sent."
            });
        }

        // Prevent repeated OTP requests for 60 seconds
        if (
            user.resetOtpLastSent &&
            Date.now() - user.resetOtpLastSent.getTime() < 60000
        ) {
            return res.status(429).json({
                message: "Please wait before requesting another OTP."
            });
        }

        // Generate a secure 6-digit OTP
        const otp = crypto.randomInt(100000, 1000000).toString();

        // Store only the SHA-256 hash
        user.resetOtpHash = crypto
            .createHash("sha256")
            .update(otp)
            .digest("hex");

        // OTP expires after 10 minutes
        user.resetOtpExpires = new Date(Date.now() + 10 * 60 * 1000);
        user.resetOtpAttempts = 0;
        user.resetOtpLastSent = new Date();

        await user.save();

        try {
            const info = await transporter.sendMail({
                from: process.env.EMAIL_USER,
                to: user.email,
                subject: "Password Reset OTP",
                text: `Your password reset OTP is ${otp}. It expires in 10 minutes.`
            });
            console.log("Email sent successfully:", info.messageId);
            console.log("Accepted recipients:", info.accepted);
            console.log("Rejected recipients:", info.rejected);
        } catch (emailError) {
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
        console.error("Forgot Password Error:", error.message);

        return res.status(500).json({
            message: "Unable to process password reset request."
        });
    }
};

 // RESET PASSWORD - VERIFY OTP AND UPDATE PASSWORD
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
            await user.save();

            return res.status(400).json({
                message: "OTP expired. Request a new one."
            });
        }

        if (user.resetOtpAttempts >= 5) {
            user.resetOtpHash = null;
            user.resetOtpExpires = null;
            user.resetOtpAttempts = 0;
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
