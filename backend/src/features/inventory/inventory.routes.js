import express from "express";
import { getStockLedgerController } from "./inventory.controller.js";

const inventoryRouter = express.Router();

inventoryRouter.get("/stock-ledger", getStockLedgerController);

export default inventoryRouter;
