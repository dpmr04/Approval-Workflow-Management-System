
const express = require("express");
const router = express.Router();

const authController = require("../controllers/authController");
const authMiddleware = require("../middleware/authMiddleware.js");

// CREATOR / APPROVER registration
router.post("/register", authController.register);

// CREATOR / APPROVER login
router.post("/login", authController.login);

// Forgot Password - Send OTP
router.post("/forgot-password", authController.forgotPassword);

// Reset Password - Verify OTP
router.post("/reset-password", authController.resetPassword);

// Change Password - Logged-in users only
router.put(
    "/change-password",
    authMiddleware,
    authController.changePassword
);

module.exports = router;
