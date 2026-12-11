
const bcrypt = require("bcryptjs");
const User = require("../models/User");

const seedApprover = async () => {
    try {
        const email = "approver@gmail.com";

        const existingApprover = await User.findOne({ email });

        if (existingApprover) {
            console.log("Built-in approver already exists.");
            return;
        }

        const hashedPassword = await bcrypt.hash(
            process.env.APPROVER_INITIAL_PASSWORD,
            10
        );

        await User.create({
            name: "Admin",
            email,
            password: hashedPassword,
            role: "APPROVER"
        });

        console.log("Built-in approver created successfully!");

    } catch (error) {
        console.error("Approver setup error:", error.message);
        throw error;
    }
};

module.exports = seedApprover;
