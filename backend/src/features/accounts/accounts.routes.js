import express from "express";
import * as accountController from "./accounts.controller.js";

const router = express.Router();

router.post("/create", accountController.createAccount);
router.get("/get", accountController.getAccounts);
router.get("/get/:id", accountController.getAccountById);
router.patch("/:id", accountController.updateAccount);
router.delete("/:id", accountController.deleteAccount);

export default router;
