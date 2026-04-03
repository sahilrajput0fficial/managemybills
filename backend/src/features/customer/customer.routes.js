import express from "express";
//import { getCompanies, getCompanyById, updateCompany, deleteCompany, createCompanyController } from "./companies.controller.js";
import { getCustomerController, createCustomerController, getPartyByIdController, updateCustomerController } from "./customer.controller.js";
export const router = express.Router();


router.post("/create", createCustomerController)
router.get("/get/:id", getPartyByIdController)
router.get("/get", getCustomerController)
router.put("/update/:id", updateCustomerController)
// router.get("/", getCompanies);
// router.get("/:id", getCompanyById);
// router.put("/:id", updateCompany);
// router.delete("/:id", deleteCompany);

export default router;

