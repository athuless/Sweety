import express from "express";
import requireAuth from "../middleware/authMiddleware.js";

import {
  getReadings,
  addReading,
  updateReading,
  validateReading
} from "../controllers/readingController.js";

const router = express.Router();

// Protect all reading routes
router.use(requireAuth);

// Get readings
router.get("/", getReadings);

// Add reading
router.post("/", validateReading, addReading);

// Update reading
router.put("/:id", validateReading, updateReading);

export default router;