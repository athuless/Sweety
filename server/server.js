import express from "express";
import cookieParser from "cookie-parser";

import pool from "./config/db.js";
import authRoutes from "./routes/authRoutes.js";
import readingRoutes from "./routes/readingRoutes.js";
import reportRoutes from "./routes/reportRoutes.js";

const app = express();

const port = process.env.PORT || 5000;

// Middleware
app.use(express.json());
app.use(cookieParser());

// API routes
app.use("/api/auth", authRoutes);
app.use("/api/readings", readingRoutes);
app.use("/api/reports", reportRoutes);

// Health check
app.get("/api/health", (req, res) => {
  res.json({ status: "ok" });
});

// Test database connection
const testConnection = async () => {
  try {
    const result = await pool.query("SELECT NOW()");

    console.log("Database connected successfully");
    console.log(result.rows[0]);
  } catch (error) {
    console.error(
      "Database connection failed:",
      error.message
    );
  }
};

testConnection();

// Start server
app.listen(port, () => {
  console.log(`Server running on port ${port}`);
});