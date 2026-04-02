-- Sales Returns (Credit Notes)
CREATE TABLE IF NOT EXISTS sales_returns (
    id SERIAL PRIMARY KEY,
    company_id INTEGER NOT NULL,
    customer_id INTEGER NOT NULL,
    return_number VARCHAR(50) NOT NULL,
    date DATE NOT NULL DEFAULT CURRENT_DATE,
    original_invoice_id INTEGER,
    customer_name VARCHAR(255),
    mobile VARCHAR(20),
    gst_type VARCHAR(10) DEFAULT 'EXC',
    reason TEXT,
    subtotal DECIMAL(15, 2) DEFAULT 0,
    tax_amount DECIMAL(15, 2) DEFAULT 0,
    grand_total DECIMAL(15, 2) DEFAULT 0,
    status VARCHAR(20) DEFAULT 'confirmed',
    remark TEXT,
    created_by INTEGER,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS sales_return_items (
    id SERIAL PRIMARY KEY,
    return_id INTEGER REFERENCES sales_returns(id) ON DELETE CASCADE,
    item_id INTEGER,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    qty DECIMAL(15, 2) NOT NULL,
    unit VARCHAR(20),
    price DECIMAL(15, 2) NOT NULL,
    discount DECIMAL(15, 2) DEFAULT 0,
    gst INTEGER DEFAULT 0,
    taxable_amount DECIMAL(15, 2) DEFAULT 0,
    total_amount DECIMAL(15, 2) DEFAULT 0
);

-- Sales Orders
CREATE TABLE IF NOT EXISTS sales_orders (
    id SERIAL PRIMARY KEY,
    company_id INTEGER NOT NULL,
    customer_id INTEGER NOT NULL,
    order_number VARCHAR(50) NOT NULL,
    date DATE NOT NULL DEFAULT CURRENT_DATE,
    ship_date DATE,
    customer_name VARCHAR(255),
    mobile VARCHAR(20),
    gst_type VARCHAR(10) DEFAULT 'EXC',
    subtotal DECIMAL(15, 2) DEFAULT 0,
    tax_amount DECIMAL(15, 2) DEFAULT 0,
    grand_total DECIMAL(15, 2) DEFAULT 0,
    status VARCHAR(20) DEFAULT 'pending',
    remark TEXT,
    terms TEXT,
    created_by INTEGER,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS sales_order_items (
    id SERIAL PRIMARY KEY,
    order_id INTEGER REFERENCES sales_orders(id) ON DELETE CASCADE,
    item_id INTEGER,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    qty DECIMAL(15, 2) NOT NULL,
    unit VARCHAR(20),
    price DECIMAL(15, 2) NOT NULL,
    discount DECIMAL(15, 2) DEFAULT 0,
    gst INTEGER DEFAULT 0,
    taxable_amount DECIMAL(15, 2) DEFAULT 0,
    total_amount DECIMAL(15, 2) DEFAULT 0
);

-- Sales Estimates (Quotations)
CREATE TABLE IF NOT EXISTS sales_estimates (
    id SERIAL PRIMARY KEY,
    company_id INTEGER NOT NULL,
    customer_id INTEGER NOT NULL,
    estimate_number VARCHAR(50) NOT NULL,
    date DATE NOT NULL DEFAULT CURRENT_DATE,
    expiry_date DATE,
    customer_name VARCHAR(255),
    mobile VARCHAR(20),
    gst_type VARCHAR(10) DEFAULT 'EXC',
    subtotal DECIMAL(15, 2) DEFAULT 0,
    tax_amount DECIMAL(15, 2) DEFAULT 0,
    grand_total DECIMAL(15, 2) DEFAULT 0,
    status VARCHAR(20) DEFAULT 'draft',
    remark TEXT,
    terms TEXT,
    created_by INTEGER,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS sales_estimate_items (
    id SERIAL PRIMARY KEY,
    estimate_id INTEGER REFERENCES sales_estimates(id) ON DELETE CASCADE,
    item_id INTEGER,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    qty DECIMAL(15, 2) NOT NULL,
    unit VARCHAR(20),
    price DECIMAL(15, 2) NOT NULL,
    discount DECIMAL(15, 2) DEFAULT 0,
    gst INTEGER DEFAULT 0,
    taxable_amount DECIMAL(15, 2) DEFAULT 0,
    total_amount DECIMAL(15, 2) DEFAULT 0
);
