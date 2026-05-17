import * as recycleBinService from "./recycle_bin.services.js";
import { clearCache } from "../../middlewares/cache.js";

export const getRecycleBinItemsController = async (req, res) => {
    try {
        const { page = 1, limit = 10, type = '' } = req.query;
        const companyId = req.currentCompanyId;
        
        const result = await recycleBinService.getRecycleBinItems(
            companyId, 
            parseInt(page), 
            parseInt(limit), 
            type
        );
        
        res.json(result);
    } catch (err) {
        res.status(500).json({ message: err.message || "Error fetching recycle bin items" });
    }
};

export const restoreItemController = async (req, res) => {
    try {
        const { id } = req.params;
        const companyId = req.currentCompanyId;
        
        await recycleBinService.restoreItem(companyId, id);
        
        // Invalidate relevant caches
        clearCache("dashboard", companyId);
        clearCache("/api/v1/subscription/usage", companyId);
        // We don't know exactly which entity was restored here easily without fetching first, 
        // but it's safer to clear common ones or let them expire.
        // For better precision, we could fetch entity_type first.
        
        res.json({ message: "Item restored successfully" });
    } catch (err) {
        res.status(500).json({ message: err.message || "Error restoring item" });
    }
};

export const permanentDeleteController = async (req, res) => {
    try {
        const { id } = req.params;
        const companyId = req.currentCompanyId;
        
        const success = await recycleBinService.permanentDelete(companyId, id);
        
        if (!success) {
            return res.status(404).json({ message: "Item not found in recycle bin" });
        }
        
        res.json({ message: "Item permanently deleted" });
    } catch (err) {
        res.status(500).json({ message: err.message || "Error purging item" });
    }
};

export const bulkRestoreController = async (req, res) => {
    try {
        const { ids } = req.body;
        const companyId = req.currentCompanyId;
        
        if (!ids || !Array.isArray(ids)) {
            return res.status(400).json({ message: "Invalid IDs provided" });
        }
        
        const results = await recycleBinService.bulkRestore(companyId, ids);
        
        // Invalidate caches
        clearCache("dashboard", companyId);
        clearCache("usage", companyId);
        
        res.json({ message: "Bulk restore completed", results });
    } catch (err) {
        res.status(500).json({ message: err.message || "Error during bulk restore" });
    }
};

export const bulkPurgeController = async (req, res) => {
    try {
        const { ids } = req.body;
        const companyId = req.currentCompanyId;
        
        if (!ids || !Array.isArray(ids)) {
            return res.status(400).json({ message: "Invalid IDs provided" });
        }
        
        const purgedIds = await recycleBinService.bulkPurge(companyId, ids);
        
        res.json({ message: `${purgedIds.length} items permanently deleted`, purgedIds });
    } catch (err) {
        res.status(500).json({ message: err.message || "Error during bulk purge" });
    }
};

