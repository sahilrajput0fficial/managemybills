import express from "express";
import incomeExpensesController from "./income_expenses.controller.js";

const router = express.Router();

router.get("/", incomeExpensesController.getAllEntries);
router.get("/:id", incomeExpensesController.getEntryById);
router.post("/", incomeExpensesController.createEntry);
router.put("/:id", incomeExpensesController.updateEntry);
router.delete("/:id", incomeExpensesController.deleteEntry);

export default router;
