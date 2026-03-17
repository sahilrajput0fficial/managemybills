export const createCompanyValidator = (data) => {
    try {
        const { name, gstin, address, logoUrl, type, currency, financialYearStart } = data;
        if (!name || !gstin || !address || !logoUrl || !type || !currency || !financialYearStart) {
            throw new Error("All fields are required");
        }
    } catch (error) {
        throw error;
    }
}


export const updateCompanyValidator = (data) => {
    try {
        const { name, gstin, address, logoUrl, type, currency, financialYearStart } = data;
        if (!name || !gstin || !address || !logoUrl || !type || !currency || !financialYearStart) {
            throw new Error("All fields are required");
        }
    } catch (error) {
        throw error;
    }
}




