import express from "express";
import requireAuth from "../middleware/authMiddleware.js";

import {
  getDailyReport,
  getMonthToDateReport,
  getMonthlyReport
} from "../controllers/reportController.js";

const router = express.Router();

router.use(requireAuth);

router.get("/daily", getDailyReport);

router.get("/month-to-date", getMonthToDateReport);

router.get("/monthly", getMonthlyReport);

export default router;