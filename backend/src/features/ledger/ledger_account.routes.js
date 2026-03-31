import express from "express";
import * as ledgerAccountController from "./ledger_account.controller.js";

const router = express.Router();

router.get("/", ledgerAccountController.getAllLedgerAccounts);
router.get("/:accountId", ledgerAccountController.getLedgerAccount);

export default router;
