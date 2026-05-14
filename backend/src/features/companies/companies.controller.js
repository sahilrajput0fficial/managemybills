
// Normalize DB snake_case columns → camelCase for the frontend
const normalizeCompany = (company) => {
    if (!company) return company;
    return {
        ...company,
        logoUrl: company.logo_url ?? company.logoUrl ?? null,
        financialYearStart: company.financial_year_start ?? company.financialYearStart ?? null,
    };
};

import { createCompany, getCompanies, getCompanyById, updateCompany } from "./companies.services.js";
export const createCompanyController = async (req, res, next) => {
    try {
        let data = req.body;
        const user_fk = req.user.id;
        const result = await createCompany(user_fk, data);
        res.status(201).json({
            success: true,
            message: "Company created successfully",
            data: normalizeCompany(result)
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
                invoice_settings: {
                    templateId: 'modern',
                    visibility: {
                        logo: true,
                        businessDetails: true,
                        taxSummary: true,
                        upiQr: false,
                        terms: true,
                        notes: true
                    }
                }
            };
            const defaultCompany = await createCompany(user, defaultCompanyData);
            result = [defaultCompany];
        }

        res.status(200).json({
            success: true,
            message: "Companies fetched successfully",
            data: result.map(normalizeCompany)
        });
    } catch (error) {
        next(error);
    }
}


export const getCompanyByIdController = async (req, res, next) => {
    try {
        const id = req.currentCompanyId || req.params.id;
        let result = await getCompanyById(id);
        
        // Secondary authorization check
        if (!result || result.user_fk !== req.user.id) {
            return res.status(403).json({
                success: false,
                message: "Access denied. You do not have permission to view this company."
            });
        }

        res.status(200).json({
            success: true,
            message: "Company fetched successfully",
            data: normalizeCompany(result)
        });
    } catch (error) {
        next(error);
    }
}


export const updateCompanyController = async (req, res, next) => {
    try {
        const id = req.currentCompanyId || req.params.id;
        const data = req.body;

        // Verify ownership before update
        const company = await getCompanyById(id);
        if (!company || company.user_fk !== req.user.id) {
            return res.status(403).json({
                success: false,
                message: "Access denied. You do not have permission to update this company."
            });
        }

        console.log(data)

        let result = await updateCompany(id, data);
        res.status(200).json({
            success: true,
            message: "Company updated successfully",
            data: normalizeCompany(result)
        });
    } catch (error) {
        next(error);
    }
}