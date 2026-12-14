const mongoose = require("mongoose");

const connectDB = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI, {
            dbName: "approval_workflow"
        });

        console.log("MongoDB Connected Successfully!");
        console.log("Connected Database:", mongoose.connection.name);

    } catch (error) {
        console.log("MongoDB Error:", error.message);
        throw error;
    }
};

module.exports = connectDB;