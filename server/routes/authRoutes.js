import express from "express";
import { register, login } from "../controllers/authController.js";
import requireAuth from "../middleware/authMiddleware.js";

const router = express.Router();

router.post("/register", register);

router.post("/login", login);

router.get("/me", requireAuth, (req, res) => {
  res.json({
    userId: req.userId
  });
});

export default router;