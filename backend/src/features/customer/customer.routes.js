import express from "express";
//import { getCompanies, getCompanyById, updateCompany, deleteCompany, createCompanyController } from "./companies.controller.js";
import { getCustomerController, createCustomerController } from "./customer.controller.js";
export const router = express.Router();


router.post("/create", createCustomerController)
router.get("/get/:company_id", getCustomerController)
// router.get("/", getCompanies);
// router.get("/:id", getCompanyById);
// router.put("/:id", updateCompany);
// router.delete("/:id", deleteCompany);

export default router;

