import express from "express";
import pool from "./config/db.js";
import authRoutes from "./routes/authRoutes.js";
import readingRoutes from "./routes/readingRoutes.js";
import reportRoutes from "./routes/reportRoutes.js";

const app = express();

app.use(express.json());

const port = process.env.PORT || 5000;

app.use("/api/auth", authRoutes);
app.use("/api/readings", readingRoutes);
app.use("/api/reports", reportRoutes);

app.get("/api/health", (req, res) => {
    res.json({ status: "ok" });
});



const testConnection = async () => {
    try {
        const result = await pool.query("SELECT NOW()");
        console.log("Database connected successfully");
        console.log(result.rows[0]);
    } catch (error) {
        console.error("Database connection failed:", error.message);
    }
};

testConnection();

app.listen(port, () => {
    console.log(`Server running on port ${port}`);
});