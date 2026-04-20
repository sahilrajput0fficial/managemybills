import pool from "../../config/db.js";

/**
 * Aggregates main KPIs for the dashboard.
 */
export const getDashboardKPIs = async (companyId, startDate, endDate) => {
    const params = [companyId];
    let dateFilter = "";
    if (startDate && endDate) {
        dateFilter = "AND date >= $2 AND date <= $3";
        params.push(startDate, endDate);
    } else if (startDate) {
        dateFilter = "AND date >= $2";
        params.push(startDate);
    }

    const kpiQuery = `
        SELECT 
            -- Sales & Purchases
            (SELECT COALESCE(SUM(grand_total), 0) FROM invoices 
             WHERE company_id = $1 AND status != 'cancelled' AND status != 'draft' ${dateFilter}) as total_sales,
            
            (SELECT COALESCE(SUM(grand_total), 0) FROM purchase_bills 
             WHERE company_id = $1 AND status != 'cancelled' ${dateFilter}) as total_purchases,
            
            -- Tax Liability (GST)
            (SELECT COALESCE(SUM(tax_amount), 0) FROM invoices 
             WHERE company_id = $1 AND status != 'cancelled' AND status != 'draft' ${dateFilter}) as tax_collected,
            
            (SELECT COALESCE(SUM(tax_amount), 0) FROM purchase_bills 
             WHERE company_id = $1 AND status != 'cancelled' ${dateFilter}) as tax_paid,

            -- Receivables & Payables (Snapshots)
            (SELECT COALESCE(SUM(balance_due), 0) FROM invoices 
             WHERE company_id = $1 AND status != 'cancelled' AND status != 'draft') as receivables,
            
            (SELECT COALESCE(SUM(balance_due), 0) FROM purchase_bills 
             WHERE company_id = $1 AND status != 'cancelled') as payables,
            
            -- Profitability (Gross Profit)
            (SELECT COALESCE(SUM(ii.taxable_amount - (ii.qty * i_item.purchase_price)), 0)
             FROM invoice_items ii
             JOIN invoices inv ON ii.invoice_id = inv.id
             JOIN items i_item ON ii.item_id = i_item.id
             WHERE inv.company_id = $1 AND inv.status != 'cancelled' AND inv.status != 'draft' 
             ${startDate ? 'AND inv.date >= $2' : ''} ${endDate ? 'AND inv.date <= $3' : ''}) as gross_profit,

            -- Inventory Value (Snapshot)
            (SELECT COALESCE(SUM(stock * purchase_price), 0) FROM items 
             WHERE company_id = $1) as inventory_value,
            
            -- Efficiency Metrics
            (SELECT COALESCE(AVG(grand_total), 0) FROM invoices 
             WHERE company_id = $1 AND status != 'cancelled' AND status != 'draft' ${dateFilter}) as average_order,

            -- Inventory Turnover (COGS / Current Inventory Value)
            COALESCE(
              (SELECT SUM(ii.qty * i_item.purchase_price)
               FROM invoice_items ii
               JOIN invoices inv ON ii.invoice_id = inv.id
               JOIN items i_item ON ii.item_id = i_item.id
               WHERE inv.company_id = $1 AND inv.status != 'cancelled' AND inv.status != 'draft' ${dateFilter})
               / NULLIF((SELECT SUM(stock * purchase_price) FROM items WHERE company_id = $1), 0),
            0) as inventory_turnover,
            
            (SELECT COUNT(*) FROM parties WHERE company_id = $1 AND type = 'Customer') as total_customers,
            (SELECT COUNT(*) FROM parties WHERE company_id = $1 AND type = 'Supplier') as total_suppliers
    `;

    const result = await pool.query(kpiQuery, params);
    return result.rows[0];
};


/**
 * Fetches top 5 products by sales value in a period.
 */
export const getTopProducts = async (companyId, startDate, endDate) => {
    let query = `
        SELECT 
            ii.item_id, 
            ii.name, 
            SUM(ii.total_amount) as total_value, 
            SUM(ii.qty) as total_qty 
        FROM invoice_items ii
        JOIN invoices i ON ii.invoice_id = i.id 
        WHERE i.company_id = $1 AND i.status != 'cancelled' AND i.status != 'draft'
    `;
    
    const params = [companyId];
    let paramIndex = 2;
    
    if (startDate) {
        query += ` AND i.date >= $${paramIndex++}`;
        params.push(startDate);
    }
    if (endDate) {
        query += ` AND i.date <= $${paramIndex++}`;
        params.push(endDate);
    }
    
    query += `
        GROUP BY ii.item_id, ii.name 
        ORDER BY total_value DESC 
        LIMIT 5
    `;
    
    const result = await pool.query(query, params);
    
    const maxVal = result.rows.length > 0 ? parseFloat(result.rows[0].total_value) : 1;
    return result.rows.map(row => ({
        name: row.name,
        value: row.total_value,
        percentage: maxVal > 0 ? (parseFloat(row.total_value) / maxVal) * 100 : 0
    }));
};

/**
 * Fetches low stock and overdue invoice alerts.
 */
export const getOperationalAlerts = async (companyId) => {
    const lowStockQuery = `
        SELECT name, stock, min_stock 
        FROM items 
        WHERE company_id = $1 AND stock <= min_stock 
        ORDER BY (stock - min_stock) ASC 
        LIMIT 10
    `;
    
    const overdueQuery = `
        SELECT invoice_number as id, customer_name as name, balance_due as amount, due_date 
        FROM invoices 
        WHERE company_id = $1 AND balance_due > 0 AND due_date < CURRENT_DATE AND status != 'cancelled' AND status != 'draft'
        ORDER BY due_date ASC 
        LIMIT 10
    `;

    const [lowStockResult, overdueResult] = await Promise.all([
        pool.query(lowStockQuery, [companyId]),
        pool.query(overdueQuery, [companyId])
    ]);

    return {
        lowStock: lowStockResult.rows.map(item => ({
            name: item.name,
            status: `${item.stock} left`
        })),
        lowStockCount: lowStockResult.rows.length,
        overdue: overdueResult.rows.map(inv => ({
            name: `${inv.id} - ${inv.name}`,
            status: `Overdue by ${Math.ceil((new Date() - new Date(inv.due_date)) / (1000 * 60 * 60 * 24))} days`
        })),
        overdueCount: overdueResult.rows.length
    };
};

/**
 * Fetches sales and purchase trends for the analytics chart.
 */
export const getTrends = async (companyId, startDate, endDate) => {
    const params = [companyId];
    let dateFilter = "";
    
    if (startDate && endDate) {
        dateFilter = "AND date >= $2 AND date <= $3";
        params.push(startDate, endDate);
    } else {
        dateFilter = "AND date >= CURRENT_DATE - INTERVAL '30 days'";
    }

    const query = `
        SELECT 
            label,
            COALESCE(SUM(sales), 0) as sales,
            COALESCE(SUM(purchases), 0) as purchases
        FROM (
            SELECT 
                TO_CHAR(date, 'DD Mon') as label,
                grand_total as sales,
                0 as purchases,
                date
            FROM invoices 
            WHERE company_id = $1 AND status != 'cancelled' AND status != 'draft' ${dateFilter}
            
            UNION ALL
            
            SELECT 
                TO_CHAR(date, 'DD Mon') as label,
                0 as sales,
                grand_total as purchases,
                date
            FROM purchase_bills 
            WHERE company_id = $1 AND status != 'cancelled' ${dateFilter}
        ) as combined
        GROUP BY label, date
        ORDER BY date ASC
    `;
    const result = await pool.query(query, params);
    
    const data = result.rows;
    const maxVal = Math.max(...data.map(d => Math.max(parseFloat(d.sales), parseFloat(d.purchases))), 1);
    
    return data.map(d => ({
        label: d.label,
        sales: d.sales,
        purchases: d.purchases,
        salesPct: (parseFloat(d.sales) / maxVal) * 100,
        purchasesPct: (parseFloat(d.purchases) / maxVal) * 100
    }));
};

/**
 * Calculates Receivable Aging Buckets.
 */
export const getAgingAnalysis = async (companyId) => {
    const query = `
        SELECT 
            SUM(CASE WHEN (CURRENT_DATE - due_date) <= 30 THEN balance_due ELSE 0 END) as "0-30 days",
            SUM(CASE WHEN (CURRENT_DATE - due_date) > 30 AND (CURRENT_DATE - due_date) <= 60 THEN balance_due ELSE 0 END) as "31-60 days",
            SUM(CASE WHEN (CURRENT_DATE - due_date) > 60 AND (CURRENT_DATE - due_date) <= 90 THEN balance_due ELSE 0 END) as "61-90 days",
            SUM(CASE WHEN (CURRENT_DATE - due_date) > 90 THEN balance_due ELSE 0 END) as "90+ days"
        FROM invoices
        WHERE company_id = $1 AND balance_due > 0 AND status != 'cancelled' AND status != 'draft'
    `;
    const result = await pool.query(query, [companyId]);
    const row = result.rows[0];
    
    return [
        { label: '0-30 Days', value: parseFloat(row['0-30 days'] || 0) },
        { label: '31-60 Days', value: parseFloat(row['31-60 days'] || 0) },
        { label: '61-90 Days', value: parseFloat(row['61-90 days'] || 0) },
        { label: '90+ Days', value: parseFloat(row['90+ days'] || 0) }
    ];
};

/**
 * Fetches Cash Collection Trend (Actual payments received vs invoices).
 */
export const getCashFlowTrends = async (companyId, startDate, endDate) => {
    const params = [companyId];
    let dateFilter = "";
    
    if (startDate && endDate) {
        dateFilter = "AND date >= $2 AND date <= $3";
        params.push(startDate, endDate);
    } else {
        dateFilter = "AND date >= CURRENT_DATE - INTERVAL '30 days'";
    }

    const query = `
        SELECT 
            TO_CHAR(date, 'DD Mon') as label,
            SUM(amount_paid) as collected,
            SUM(grand_total) as invoiced,
            date
        FROM invoices
        WHERE company_id = $1 AND status != 'cancelled' AND status != 'draft' ${dateFilter}
        GROUP BY label, date
        ORDER BY date ASC
    `;
    const result = await pool.query(query, params);
    return result.rows.map(row => ({
        label: row.label,
        collected: parseFloat(row.collected || 0),
        invoiced: parseFloat(row.invoiced || 0)
    }));
};

