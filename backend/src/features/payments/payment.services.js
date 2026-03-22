export const EntryPayment = async (data) => {
    try {
        const {
            companyId,
            accountId,
            partyId,
            ledgerTxnId,
            amount,
            paymentDate,
            paymentMethod,
            referenceNumber,
            notes
        } = data;

        query = `INSERT INTO payments (companyId, accountId, partyId, 
        ledgerTxnId, date, amount, paymentMethod, referenceNumber, notes) 
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`

        const result = await pool.query(query, [
            companyId,
            accountId,
            partyId,
            ledgerTxnId,
            date,
            amount,
            paymentMethod,
            referenceNumber,
            notes
        ]);

        return result;

    } catch (error) {

    }
}