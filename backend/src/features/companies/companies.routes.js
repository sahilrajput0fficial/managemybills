import express from "express";
import { createCompanyController, getCompaniesController, getCompanyByIdController, updateCompanyController } from "./companies.controller.js";
import companyAuthMiddleware from "../../middlewares/companyAuthMiddleware.js";

export const router = express.Router();

/**
 * @swagger
 * tags:
 *   name: Companies
 *   description: Company management
 */

/**
 * @swagger
 * /api/v1/companies/create:
 *   post:
 *     summary: Create a new company
 *     tags: [Companies]
 *     security:
 *       - cookieAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - name
 *             properties:
 *               name:
 *                 type: string
 *                 example: My Business Name
 *               gstin:
 *                 type: string
 *                 example: 27AABCU1234F1Z1
 *               address:
 *                 type: string
 *               logoUrl:
 *                 type: string
 *               type:
 *                 type: string
 *               currency:
 *                 type: string
 *                 default: INR
 *               financialYearStart:
 *                 type: string
 *                 format: date
 *               invoice_settings:
 *                 type: object
 *     responses:
 *       201:
 *         description: Company created successfully
 *       400:
 *         description: Invalid input
 *       401:
 *         description: Unauthorized
 */
router.post("/create", createCompanyController);

/**
 * @swagger
 * /api/v1/companies/get:
 *   get:
 *     summary: Get all companies for the current user
 *     tags: [Companies]
 *     security:
 *       - cookieAuth: []
 *     responses:
 *       200:
 *         description: Companies fetched successfully
 *       401:
 *         description: Unauthorized
 */
router.get("/get", getCompaniesController);

/**
 * @swagger
 * /api/v1/companies/get/{id}:
 *   get:
 *     summary: Get company by ID
 *     tags: [Companies]
 *     security:
 *       - cookieAuth: []
 *       - companyId: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *     responses:
 *       200:
 *         description: Company fetched successfully
 *       403:
 *         description: Access denied
 *       404:
 *         description: Company not found
 */
router.get("/get/:id", companyAuthMiddleware, getCompanyByIdController);

/**
 * @swagger
 * /api/v1/companies/{id}:
 *   patch:
 *     summary: Update company details
 *     tags: [Companies]
 *     security:
 *       - cookieAuth: []
 *       - companyId: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               name:
 *                 type: string
 *               gstin:
 *                 type: string
 *               address:
 *                 type: string
 *               logoUrl:
 *                 type: string
 *               type:
 *                 type: string
 *               currency:
 *                 type: string
 *               financial_year_start:
 *                 type: string
 *                 format: date
 *               invoice_settings:
 *                 type: object
 *     responses:
 *       200:
 *         description: Company updated successfully
 *       403:
 *         description: Access denied
 */
router.patch("/:id", companyAuthMiddleware, updateCompanyController);

export default router;

