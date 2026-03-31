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
itemsRoutes.get("/category/get", getCategoriesController);

itemsRoutes.post("/brand/add", addBrandController);
itemsRoutes.get("/brand/get", getBrandsController);

itemsRoutes.post("/unit/add", addUnitController);
itemsRoutes.get("/unit/get", getUnitsController);

itemsRoutes.post("/model/add", addModelController);
itemsRoutes.get("/model/get", getModelsController);

itemsRoutes.post("/add", addItemController);
itemsRoutes.get("/get", getItemsController);

export default itemsRoutes;