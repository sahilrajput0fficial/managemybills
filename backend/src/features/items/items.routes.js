import { addCategoryController, getCategoriesController } from "./items.controller.js";
import express from "express";


export const router = express.Router();

router.post("/category/add", addCategoryController);
router.get("/category/get/:company_id", getCategoriesController);

export default router;