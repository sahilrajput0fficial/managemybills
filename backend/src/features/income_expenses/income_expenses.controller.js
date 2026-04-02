import incomeExpensesService from "./income_expenses.services.js";

const getAllEntries = async (req, res) => {
  try {
    const companyId = req.currentCompanyId;
    const { type } = req.query; // 'Income' or 'Expense'
    const entries = await incomeExpensesService.getAllEntries(companyId, type);
    res.json(entries);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getEntryById = async (req, res) => {
  try {
    const companyId = req.currentCompanyId;
    const { id } = req.params;
    const entry = await incomeExpensesService.getEntryById(id, companyId);
    if (!entry) return res.status(404).json({ message: "Entry not found" });
    res.json(entry);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

const createEntry = async (req, res) => {
  try {
    const companyId = req.currentCompanyId;
    const createdBy = req.user.id;
    const entry = await incomeExpensesService.createEntry(companyId, createdBy, req.body);
    res.status(201).json(entry);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

const updateEntry = async (req, res) => {
  try {
    const companyId = req.currentCompanyId;
    const { id } = req.params;
    const entry = await incomeExpensesService.updateEntry(id, companyId, req.body);
    if (!entry) return res.status(404).json({ message: "Entry not found" });
    res.json(entry);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

const deleteEntry = async (req, res) => {
  try {
    const companyId = req.currentCompanyId;
    const { id } = req.params;
    const success = await incomeExpensesService.deleteEntry(id, companyId);
    if (!success) return res.status(404).json({ message: "Entry not found" });
    res.json({ message: "Entry deleted successfully" });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

export default {
  getAllEntries,
  getEntryById,
  createEntry,
  updateEntry,
  deleteEntry,
};
