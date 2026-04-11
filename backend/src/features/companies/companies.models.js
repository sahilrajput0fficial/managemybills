import crypto from 'node:crypto';

class CompanyModel {
    constructor(name, gstin, address, logo_url, type, currency, financial_year_start) {
        this.id = crypto.randomUUID();
        this.name = name;
        this.gstin = gstin;
        this.address = address;
        this.logo_url = logo_url;
        this.type = type;
        this.currency = currency;
        this.financial_year_start = financial_year_start;
        this.created_at = new Date();
        this.updated_at = new Date();
    }
}
