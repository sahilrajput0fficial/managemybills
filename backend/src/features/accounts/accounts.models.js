class AccountModel {
    constructor({ company_id, name, type, bank_name, acc_number, ifsc, opening_balance, opening_balance_date }) {
        this.company_id = company_id;
        this.name = name;
        this.type = type;
        this.bank_name = bank_name;
        this.acc_number = acc_number;
        this.ifsc = ifsc;
        this.opening_balance = opening_balance || 0;
        this.opening_balance_date = opening_balance_date || new Date().toISOString().split('T')[0];
        this.current_balance = opening_balance || 0;
        this.status = 'Active';
    }
}

export default AccountModel;
