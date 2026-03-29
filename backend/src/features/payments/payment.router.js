import express from "express";
import * as paymentController from "./payment.controller.js";

const router = express.Router();

router.get("/get", paymentController.getPayments);
router.post("/create", paymentController.createPayment);

export default router;
