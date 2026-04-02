import express from "express";
//import { getCompanies, getCompanyById, updateCompany, deleteCompany, createCompanyController } from "./companies.controller.js";
import { createCompanyController, getCompaniesController, getCompanyByIdController, updateCompanyController } from "./companies.controller.js";
import companyAuthMiddleware from "../../middlewares/companyAuthMiddleware.js";
export const router = express.Router();

router.post("/create", createCompanyController);
router.get("/get", getCompaniesController);
router.get("/get/:id", companyAuthMiddleware, getCompanyByIdController);
router.patch("/:id", companyAuthMiddleware, updateCompanyController);
// router.get("/", getCompanies);
// router.get("/:id", getCompanyById);
// router.put("/:id", updateCompany);
// router.delete("/:id", deleteCompany);

export default router;

