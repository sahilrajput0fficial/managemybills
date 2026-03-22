import * as accountService from "./accounts.services.js";

export const createAccount = async (req, res) => {
    try {
        const account = await accountService.createAccount(req.body);
        res.status(201).json({
            status: "success",
            data: account
        });
    } catch (error) {
        res.status(400).json({
            status: "fail",
            message: error.message
        });
    }
};

export const getAccounts = async (req, res) => {
    try {
        const { companyId } = req.query;
        if (!companyId) {
            return res.status(400).json({
                status: "fail",
                message: "Company ID is required"
            });
        }
        const accounts = await accountService.getAccounts(companyId);
        res.status(200).json({
            status: "success",
            data: accounts
        });
    } catch (error) {
        res.status(500).json({
            status: "error",
            message: error.message
        });
    }
};

export const getAccountById = async (req, res) => {
    try {
        const { id } = req.params;
        const account = await accountService.getAccountById(id);
        if (!account) {
            return res.status(404).json({
                status: "fail",
                message: "Account not found"
            });
        }
        res.status(200).json({
            status: "success",
            data: account
        });
    } catch (error) {
        res.status(500).json({
            status: "error",
            message: error.message
        });
    }
};

export const updateAccount = async (req, res) => {
    try {
        const { id } = req.params;
        const account = await accountService.updateAccount(id, req.body);
        res.status(200).json({
            status: "success",
            data: account
        });
    } catch (error) {
        res.status(400).json({
            status: "fail",
            message: error.message
        });
    }
};

export const deleteAccount = async (req, res) => {
    try {
        const { id } = req.params;
        await accountService.deleteAccount(id);
        res.status(204).json({
            status: "success",
            data: null
        });
    } catch (error) {
        res.status(500).json({
            status: "error",
            message: error.message
        });
    }
};
