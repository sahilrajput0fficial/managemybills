export const createAccountValidator = (data) => {
    const { company_id, name, type, acc_number, ifsc } = data;
    if (!company_id || !name || !type) {
        throw new Error("Company ID, name, and type are required");
    }

    if (type === 'Bank') {
        if (!acc_number || !ifsc) {
            throw new Error("Bank account number and IFSC are required for Bank accounts");
        }
    }
};

export const updateAccountValidator = (data) => {
    // Basic validation for updates
    const { name, type, acc_number, ifsc } = data;
    if (type === 'Bank') {
        if (!acc_number || !ifsc) {
            throw new Error("Bank account number and IFSC are required for Bank accounts");
        }
    }
};
