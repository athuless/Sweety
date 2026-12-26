import express from "express";
import requireAuth from "../middleware/authMiddleware.js";
import { getReadings } from "../controllers/readingController.js";

const router = express.Router();

router.use(requireAuth);

router.get("/", getReadings);

export default router;