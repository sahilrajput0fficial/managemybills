import { 
    addCategoryController, getCategoriesController, 
    addBrandController, getBrandsController, 
    addUnitController, getUnitsController, 
    addModelController, getModelsController,
    addItemController, getItemsController,
    softDeleteItemController
} from "./items.controller.js";
import express from "express";
import { cacheMiddleware } from "../../middlewares/cache.js";

const itemsRoutes = express.Router();

/**
 * @swagger
 * tags:
 *   name: Items
 *   description: Product Items and Master Data (Categories, Brands, etc.)
 */

/**
 * @swagger
 * /api/v1/items/category/add:
 *   post:
 *     summary: Add a new item category
 *     tags: [Items]
 *     security:
 *       - cookieAuth: []
 *         companyId: []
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
 *               status:
 *                 type: string
 *                 default: Active
 *     responses:
 *       200:
 *         description: Category added successfully
 */
itemsRoutes.post("/category/add", addCategoryController);

/**
 * @swagger
 * /api/v1/items/category/get:
 *   get:
 *     summary: Get all item categories
 *     tags: [Items]
 *     security:
 *       - cookieAuth: []
 *         companyId: []
 *     parameters:
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           default: 1
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 10
 *       - in: query
 *         name: search
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Categories fetched successfully
 */
itemsRoutes.get("/category/get", cacheMiddleware(3600), getCategoriesController);

/**
 * @swagger
 * /api/v1/items/brand/add:
 *   post:
 *     summary: Add a new item brand
 *     tags: [Items]
 *     security:
 *       - cookieAuth: []
 *         companyId: []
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
 *               status:
 *                 type: string
 *                 default: Active
 *     responses:
 *       200:
 *         description: Brand added successfully
 */
itemsRoutes.post("/brand/add", addBrandController);

/**
 * @swagger
 * /api/v1/items/brand/get:
 *   get:
 *     summary: Get all item brands
 *     tags: [Items]
 *     security:
 *       - cookieAuth: []
 *         companyId: []
 *     parameters:
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           default: 1
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 10
 *       - in: query
 *         name: search
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Brands fetched successfully
 */
itemsRoutes.get("/brand/get", cacheMiddleware(3600), getBrandsController);

/**
 * @swagger
 * /api/v1/items/unit/add:
 *   post:
 *     summary: Add a new unit of measurement
 *     tags: [Items]
 *     security:
 *       - cookieAuth: []
 *         companyId: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - name
 *               - short_name
 *             properties:
 *               name:
 *                 type: string
 *               short_name:
 *                 type: string
 *     responses:
 *       200:
 *         description: Unit added successfully
 */
itemsRoutes.post("/unit/add", addUnitController);

/**
 * @swagger
 * /api/v1/items/unit/get:
 *   get:
 *     summary: Get all units of measurement
 *     tags: [Items]
 *     security:
 *       - cookieAuth: []
 *         companyId: []
 *     parameters:
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           default: 1
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 10
 *       - in: query
 *         name: search
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Units fetched successfully
 */
itemsRoutes.get("/unit/get", cacheMiddleware(3600), getUnitsController);

/**
 * @swagger
 * /api/v1/items/model/add:
 *   post:
 *     summary: Add a new item model
 *     tags: [Items]
 *     security:
 *       - cookieAuth: []
 *         companyId: []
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
 *               status:
 *                 type: string
 *                 default: Active
 *     responses:
 *       200:
 *         description: Model added successfully
 */
itemsRoutes.post("/model/add", addModelController);

/**
 * @swagger
 * /api/v1/items/model/get:
 *   get:
 *     summary: Get all item models
 *     tags: [Items]
 *     security:
 *       - cookieAuth: []
 *         companyId: []
 *     parameters:
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           default: 10
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 10
 *       - in: query
 *         name: search
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Models fetched successfully
 */
itemsRoutes.get("/model/get", cacheMiddleware(3600), getModelsController);

/**
 * @swagger
 * /api/v1/items/add:
 *   post:
 *     summary: Add a new inventory item
 *     tags: [Items]
 *     security:
 *       - cookieAuth: []
 *         companyId: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - name
 *               - type
 *             properties:
 *               name:
 *                 type: string
 *               sku:
 *                 type: string
 *               barcode:
 *                 type: string
 *               category_id:
 *                 type: string
 *                 format: uuid
 *               brand_id:
 *                 type: string
 *                 format: uuid
 *               model:
 *                 type: string
 *               hsn:
 *                 type: string
 *               unit_id:
 *                 type: string
 *                 format: uuid
 *               type:
 *                 type: string
 *                 example: Product
 *               sale_price:
 *                 type: number
 *               purchase_price:
 *                 type: number
 *               stock:
 *                 type: number
 *                 default: 0
 *               min_stock:
 *                 type: number
 *               gst:
 *                 type: number
 *               cess:
 *                 type: number
 *               expiry:
 *                 type: string
 *                 format: date
 *               status:
 *                 type: string
 *                 default: Active
 *     responses:
 *       200:
 *         description: Item added successfully
 */
import { checkDataLimit } from "../../middlewares/subscriptionMiddleware.js";

itemsRoutes.post("/add", checkDataLimit('items'), addItemController);

/**
 * @swagger
 * /api/v1/items/get:
 *   get:
 *     summary: Get all items
 *     tags: [Items]
 *     security:
 *       - cookieAuth: []
 *       - companyId: []
 *     parameters:
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           default: 1
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 10
 *       - in: query
 *         name: search
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Items fetched successfully
 */
itemsRoutes.get("/get", cacheMiddleware(600), getItemsController);

/**
 * @swagger
 * /api/v1/items/{id}:
 *   delete:
 *     summary: Delete an item (Soft delete)
 *     tags: [Items]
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
 *         description: Item deleted successfully
 */
itemsRoutes.delete("/:id", softDeleteItemController);

export default itemsRoutes;