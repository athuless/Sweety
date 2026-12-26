import express from "express";
import requireAuth from "../middleware/authMiddleware.js";

import {
  getReadings,
  addReading,
  updateReading,
  deleteReading,
  validateReading
} from "../controllers/readingController.js";

const router = express.Router();

router.use(requireAuth);

router.get("/", getReadings);

router.post("/", validateReading, addReading);

router.put("/:id", validateReading, updateReading);

router.delete("/:id", deleteReading);

export default router;