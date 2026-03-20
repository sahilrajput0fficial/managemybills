import express from "express";
//import { getCompanies, getCompanyById, updateCompany, deleteCompany, createCompanyController } from "./companies.controller.js";
import { createSupplierController, getSupplierController } from "./supplier.controller.js";
export const router = express.Router();


router.post("/create", createSupplierController)
router.get("/get/:company_id", getSupplierController)
// router.get("/", getCompanies);
// router.get("/:id", getCompanyById);
// router.put("/:id", updateCompany);
// router.delete("/:id", deleteCompany);

export default router;

