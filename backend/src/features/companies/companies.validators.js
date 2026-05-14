export const createCompanyValidator = (data) => {
    try {
        const { name, gstin, address, logoUrl, type, currency, financialYearStart, invoice_settings } = data;
        if (!name || !gstin || !address || !logoUrl || !type || !currency || !financialYearStart) {
            throw new Error("All fields are required");
        }
    } catch (error) {
        throw error;
    }
}


export const updateCompanyValidator = (data) => {
    console.log(data)
    try {
        let { name, gstin, address, logoUrl, type, currency, financialYearStart } = data;
        if (!gstin) {
            gstin = "Unregistered"
        }

        if (!name || !address || !type || !currency || !financialYearStart) {
            console.log(data.financialYearStart)
            throw new Error("All fields are required");
        }
    } catch (error) {
        throw error;
    }
}




