import { 
    addCategoryController, getCategoriesController, 
    addBrandController, getBrandsController, 
    addUnitController, getUnitsController, 
    addModelController, getModelsController,
    addItemController, getItemsController
} from "./items.controller.js";
import express from "express";

const itemsRoutes = express.Router();

itemsRoutes.post("/category/add", addCategoryController);
itemsRoutes.get("/category/get/:company_id", getCategoriesController);

itemsRoutes.post("/brand/add", addBrandController);
itemsRoutes.get("/brand/get/:company_id", getBrandsController);

itemsRoutes.post("/unit/add", addUnitController);
itemsRoutes.get("/unit/get/:company_id", getUnitsController);

itemsRoutes.post("/model/add", addModelController);
itemsRoutes.get("/model/get/:company_id", getModelsController);

itemsRoutes.post("/add", addItemController);
itemsRoutes.get("/get/:company_id", getItemsController);

export default itemsRoutes;