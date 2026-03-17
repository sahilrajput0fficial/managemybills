import express from "express";
import { signup, login, logout, getMe, updatePassword, resendVerification } from "../features/auth/auth.controller.js";
import authMiddleware from "../middlewares/authMiddleware.js";

const router = express.Router();

// Public routes
router.post("/signup", signup);
router.post("/login", login);
router.post("/logout", logout);
router.post("/resend-verification", resendVerification);

// Protected routes
router.get("/me", authMiddleware, getMe);
router.put("/update-password", authMiddleware, updatePassword);

export default router;
