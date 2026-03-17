

import { createCompany, getCompanies, getCompanyById, updateCompany } from "./companies.services.js";
export const createCompanyController = async (req, res, next) => {
    try {
        let data = req.body;
        data.user = req.user.id;
        const result = await createCompany(data);
        res.status(201).json({
            success: true,
            message: "Company created successfully",
            data: result
        });

    } catch (error) {
        next(error);
    }
}


export const getCompaniesController = async (req, res, next) => {
    try {
        const user = req.user.id;
        let result = await getCompanies(user);

        // If user has no companies, always add a default company for user
        if (result.length === 0) {
            const defaultCompanyData = {
                name: "Demo Company",
                gstin: "27AABCU1234F1Z1",
                address: "New Business Address, Default City",
                logoUrl: null,
                type: "Retail",
                currency: "INR",
                financialYearStart: "2026-04-01",
                user: user
            };
            const defaultCompany = await createCompany(defaultCompanyData);
            result = [defaultCompany];
        }

        res.status(200).json({
            success: true,
            message: "Companies fetched successfully",
            data: result
        });
    } catch (error) {
        next(error);
    }
}


export const getCompanyByIdController = async (req, res, next) => {
    try {
        const id = req.params.id;
        let result = await getCompanyById(id);
        res.status(200).json({
            success: true,
            message: "Company fetched successfully",
            data: result
        });
    } catch (error) {
        next(error);
    }
}


export const updateCompanyController = async (req, res, next) => {
    try {
        const id = req.params.id;
        const data = req.body;
        let result = await updateCompany(id, data);
        res.status(200).json({
            success: true,
            message: "Company updated successfully",
            data: result
        });
    } catch (error) {
        next(error);
    }
}