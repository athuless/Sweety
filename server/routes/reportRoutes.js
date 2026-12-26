import express from "express";
import requireAuth from "../middleware/authMiddleware.js";
import { getDailyReport } from "../controllers/reportController.js";

const router = express.Router();

router.use(requireAuth);

router.get("/daily", getDailyReport);

export default router;