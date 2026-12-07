
const express = require("express");
const router = express.Router();

const {
    createRequest,
    getMyRequests,
    getPendingRequests,
    updateRequestStatus
} = require("../controllers/requestController.js");

const authMiddleware = require("../middleware/authMiddleware.js");
const roleMiddleware = require("../middleware/roleMiddleware.js");

// CREATOR: Create request
router.post(
    "/",
    authMiddleware,
    roleMiddleware("CREATOR"),
    createRequest
);

// CREATOR: View own requests
router.get(
    "/my",
    authMiddleware,
    roleMiddleware("CREATOR"),
    getMyRequests
);

// APPROVER: View pending requests
router.get(
    "/pending",
    authMiddleware,
    roleMiddleware("APPROVER"),
    getPendingRequests
);

// APPROVER: Approve or reject request
router.patch(
    "/:id/status",
    authMiddleware,
    roleMiddleware("APPROVER"),
    updateRequestStatus
);

module.exports = router;
