import categoriesService from "./categories.services.js";

const getAllCategories = async (req, res) => {
  try {
    const companyId = req.currentCompanyId;
    const { type } = req.query; // Optional category type filter
    const categories = await categoriesService.getAllCategories(companyId, type);
    res.json(categories);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getCategoryById = async (req, res) => {
  try {
    const companyId = req.currentCompanyId;
    const { id } = req.params;
    const category = await categoriesService.getCategoryById(id, companyId);
    if (!category) return res.status(404).json({ message: "Category not found" });
    res.json(category);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

const createCategory = async (req, res) => {
  try {
    const companyId = req.currentCompanyId;
    const category = await categoriesService.createCategory(companyId, req.body);
    res.status(201).json(category);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

const updateCategory = async (req, res) => {
  try {
    const companyId = req.currentCompanyId;
    const { id } = req.params;
    const category = await categoriesService.updateCategory(id, companyId, req.body);
    if (!category) return res.status(404).json({ message: "Category not found" });
    res.json(category);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

const deleteCategory = async (req, res) => {
  try {
    const companyId = req.currentCompanyId;
    const { id } = req.params;
    const success = await categoriesService.deleteCategory(id, companyId);
    if (!success) return res.status(404).json({ message: "Category not found" });
    res.json({ message: "Category deleted successfully" });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

export default {
  getAllCategories,
  getCategoryById,
  createCategory,
  updateCategory,
  deleteCategory,
};
