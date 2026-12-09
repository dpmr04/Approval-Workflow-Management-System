
const Request = require("../models/Request.js");

// CREATE NEW REQUEST (CREATOR)
exports.createRequest = async (req, res) => {
    try {
        const { title, description } = req.body;

        if (!title || !description) {
            return res.status(400).json({
                message: "Title and description are required"
            });
        }

        const newRequest = await Request.create({
            title,
            description,
            createdBy: req.user._id,
            status: "PENDING"
        });

        res.status(201).json({
            message: "Request created successfully",
            request: newRequest
        });

    } catch (error) {
        res.status(500).json({
            message: "Request creation failed",
            error: error.message
        });
    }
};


// GET CREATOR'S OWN REQUESTS
exports.getMyRequests = async (req, res) => {
    try {
        const requests = await Request.find({
            createdBy: req.user._id
        }).sort({ createdAt: -1 });

        res.status(200).json({
            message: "Your requests fetched successfully",
            requests
        });

    } catch (error) {
        res.status(500).json({
            message: "Failed to fetch requests",
            error: error.message
        });
    }
};


// GET ALL PENDING REQUESTS (APPROVER)
exports.getPendingRequests = async (req, res) => {
    try {
        const requests = await Request.find({
            status: "PENDING"
        })
        .populate("createdBy", "name email")
        .sort({ createdAt: -1 });

        res.status(200).json({
            message: "Pending requests fetched successfully",
            requests
        });

    } catch (error) {
        res.status(500).json({
            message: "Failed to fetch pending requests",
            error: error.message
        });
    }
};
// APPROVE OR REJECT A REQUEST (APPROVER)
exports.updateRequestStatus = async (req, res) => {
    try {
        const { status } = req.body;

        if (!["APPROVED", "REJECTED"].includes(status)) {
            return res.status(400).json({
                message: "Invalid status"
            });
        }

        const request = await Request.findById(req.params.id);

        if (!request) {
            return res.status(404).json({
                message: "Request not found"
            });
        }

        if (request.createdBy.toString() === req.user._id.toString()) {
            return res.status(403).json({
                message: "You cannot approve your own request"
            });
        }

        if (request.status !== "PENDING") {
            return res.status(400).json({
                message: "Request has already been processed"
            });
        }

        request.status = status;
        request.approvedBy = req.user._id;

        await request.save();

        res.status(200).json({
            message: `Request ${status.toLowerCase()} successfully`,
            request
        });

    } catch (error) {
        res.status(500).json({
            message: "Failed to update request",
            error: error.message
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
                message: "OTP has expired. Request a new one."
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

        // Hash the new password
        user.password = await bcrypt.hash(newPassword, 10);

        // Clear OTP information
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
