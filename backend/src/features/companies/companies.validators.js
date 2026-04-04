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
        let { name, gstin, address, logoUrl, type, currency, financial_year_start, invoice_settings } = data;
        if (!gstin) {
            gstin = "Unregistered"
        }
        console.log(invoice_settings);

        if (!name || !address || !type || !currency || !financial_year_start || !invoice_settings) {
            console.log(data.financialYearStart)
            throw new Error("All fields are required");
        }
    } catch (error) {
        throw error;
    }
}




