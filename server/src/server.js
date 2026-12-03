
require("dotenv").config();

const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const rateLimit = require("express-rate-limit");
const pool = require("./config/db");

// Import routes
const authRoutes = require("./routes/authRoutes");
const candidateRoutes = require("./routes/candidateRoutes");
const onboardingRoutes = require("./routes/onboardingRoutes");

const app = express();

// Global middleware
app.use(helmet());
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Rate limiter
app.use(
  rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 100
  })
);

// API routes
app.use("/api/auth", authRoutes);
app.use("/api/candidate", candidateRoutes);
app.use("/api/onboarding", onboardingRoutes);

// Root endpoint
app.get("/", (req, res) => {
  res.json({
    message: "DeafJobs API is running!"
  });
});

// Database health check
app.get("/api/health", async (req, res) => {
  try {
    await pool.query("SELECT 1");

    res.json({
      status: "OK",
      database: "Connected",
      project: "DeafJobs"
    });
  } catch (error) {
    console.error("Database health error:", error);

    res.status(500).json({
      status: "ERROR",
      database: "Disconnected"
    });
  }
});

// Start server
const PORT = process.env.PORT || 5000;

app.listen(PORT, "0.0.0.0", () => {
  console.log(`DeafJobs server running on port ${PORT}`);
});
