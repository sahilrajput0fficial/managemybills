import express from "express";
import * as ledgerController from "./ledger.controller.js";

const router = express.Router();

router.get("/", ledgerController.getLedger);

export default router;
