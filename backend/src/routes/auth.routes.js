import express from "express";
import { signup, login, getMe, updatePassword } from "../features/auth/auth.controller.js";
import authMiddleware from "../middlewares/authMiddleware.js";

const router = express.Router();

// Public routes
router.post("/signup", signup);
router.post("/login", login);

// Protected routes
router.get("/me", authMiddleware, getMe);
router.put("/update-password", authMiddleware, updatePassword);

export default router;
