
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
