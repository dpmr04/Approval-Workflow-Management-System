
const express = require("express");
const cors = require("cors");
require("dotenv").config();

const connectDB = require("./config/db");
const seedApprover = require("./config/seedApprover");
const authRoutes = require("./routes/authRoutes");
const requestRoutes = require("./routes/requestRoutes.js");

const app = express();

app.use(cors());
app.use(express.json());

// API ROUTES
app.use("/api/auth", authRoutes);
app.use("/api/requests", requestRoutes);

app.get("/", (req, res) => {
    res.send("Approval Workflow Backend is Running!");
});

const startServer = async () => {
    try {
        await connectDB();
        await seedApprover();

        const PORT = process.env.PORT || 5000;

        app.listen(PORT, () => {
            console.log(`Server running on port ${PORT}`);
        });

    } catch (error) {
        console.log("Database connection failed:", error.message);
        process.exit(1);
    }
};

startServer();
