const express = require("express");
const app = express();
const cookieParser = require("cookie-parser");
const cors = require("cors");

const authRoutes = require("./routes/auth.routes");
const songRoutes = require("./routes/song.routes");

const allowedOrigins = [
    "http://localhost:5173",
    "http://localhost:3000",
    process.env.CLIENT_URL
].filter(Boolean);

app.use(cors({
    origin: (origin, callback) => {
        // Allow requests with no origin (like mobile apps, curl, server-to-server)
        if (!origin) return callback(null, true);
        if (allowedOrigins.includes(origin) || origin.endsWith(".vercel.app") || origin.includes("localhost")) {
            return callback(null, true);
        }
        return callback(null, true); // Permissive fallback for production while preserving credentials
    },
    credentials: true,
    methods: ["GET", "POST", "PUT", "DELETE", "PATCH", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization", "Cookie"]
}));

app.use(express.json());
app.use(cookieParser());

// Health Check
app.get("/api/health", (req, res) => {
    res.status(200).json({ status: "ok", message: "Moodify Backend is healthy and running", timestamp: new Date().toISOString() });
});

app.use("/api/auth", authRoutes);
app.use("/api/songs", songRoutes);
app.use("/songs", express.static("public/songs"));
app.use("/posters", express.static("public/posters"));

module.exports = app;

