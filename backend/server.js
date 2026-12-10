
require("dotenv").config();

const express = require("express");
const cors = require("cors");
const connectDB = require("./config/db");

// Import routes
const locationRoutes = require("./routes/locationRoutes");
const queueReportRoutes = require("./routes/queueReportRoutes");

const app = express();

// Middleware
app.use(
    cors({
        origin: "http://localhost:5173",
        methods: ["GET", "POST"],
        allowedHeaders: ["Content-Type"],
    })
);

app.use(express.json());

// API Routes
app.use("/api/locations", locationRoutes);
app.use("/api/reports", queueReportRoutes);

// Home route
app.get("/", (req, res) => {
    res.send("Welcome to QueuePulse API");
});

// Server port
const PORT = process.env.PORT || 5000;

// Connect database and start server
const startServer = async () => {
    await connectDB();

    app.listen(PORT, () => {
        console.log(`Server running on port ${PORT}`);
    });
};

startServer().catch((error) => {
    console.error("Failed to start server:", error);
    process.exit(1);
});