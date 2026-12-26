import express from "express";
import requireAuth from "../middleware/authMiddleware.js";

import {
  getReadings,
  addReading
} from "../controllers/readingController.js";

const router = express.Router();

router.use(requireAuth);

router.get("/", getReadings);
router.post("/", addReading);

export default router;