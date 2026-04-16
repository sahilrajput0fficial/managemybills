/**
 * Invoice HTML Template Generator — Pixel-perfect port of InvoiceDocument.jsx
 * Font: Public Sans (same as app) + ui-monospace for mono
 * Colors: Tailwind slate palette exact hex values
 * Structure: mirrors InvoiceDocument.jsx section-by-section
 */

// ─── Color tokens (Tailwind slate palette) ──────────────────────────────────
const C = {
  slate900: '#0f172a',
  slate800: '#1e293b',
  slate700: '#334155',
  slate600: '#475569',
  slate500: '#64748b',
  slate400: '#94a3b8',
  slate300: '#cbd5e1',
  slate200: '#e2e8f0',
  slate100: '#f1f5f9',
  slate50:  '#f8fafc',
  white:    '#ffffff',
  amber50:  '#fffbeb',
  amber200: '#fde68a',
  amber400: '#fbbf24',
  amber700: '#b45309',
};

// ─── Helpers ─────────────────────────────────────────────────────────────────

const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const fmtCurrency = (n) => {
  const num = parseFloat(n) || 0;
  return num.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
};

const fmtDate = (d) => {
  if (!d) return '';
  try { return new Date(d).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }); }
  catch { return ''; }
};

const numberToWords = (amount) => {
  if (!amount) return '';
  const ones = ['', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine',
    'Ten', 'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen', 'Seventeen', 'Eighteen', 'Nineteen'];
  const tens = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety'];
  const convert = (n) => {
    if (n === 0) return '';
    if (n < 20) return ones[n] + ' ';
    if (n < 100) return tens[Math.floor(n / 10)] + (n % 10 ? '-' + ones[n % 10] : '') + ' ';
    if (n < 1000) return ones[Math.floor(n / 100)] + ' Hundred ' + convert(n % 100);
    if (n < 100000) return convert(Math.floor(n / 1000)) + 'Thousand ' + convert(n % 1000);
    if (n < 10000000) return convert(Math.floor(n / 100000)) + 'Lakh ' + convert(n % 100000);
    return convert(Math.floor(n / 10000000)) + 'Crore ' + convert(n % 10000000);
  };
  const num = Math.round(parseFloat(amount) || 0);
  if (num === 0) return 'Zero Rupees Only';
  return convert(num).trim() + ' Rupees Only';
};

const normalizeInvoice = (inv) => ({
  ...inv,
  invoice_number: inv.invoice_number || inv.invoiceNumber || 'Draft',
  date: inv.date || inv.invoice_date || inv.invoiceDate || '',
  due_date: inv.due_date || inv.dueDate || '',
  customer_name: inv.customer_name || inv.customerName || inv.customer || 'N/A',
  address: inv.address || '',
  mobile: inv.mobile || inv.customer_mobile || '',
  gstin: inv.gstin || inv.customer_gstin || '',
  place_of_supply: inv.place_of_supply || inv.placeOfSupply || '',
  grand_total: parseFloat(inv.grand_total || inv.grandTotal || inv.amount || 0),
  tax_amount: parseFloat(inv.tax_amount || inv.totalGST || inv.taxAmt || 0),
  subtotal: parseFloat(inv.subtotal || inv.totalTaxable || 0),
  total_cgst: parseFloat(inv.total_cgst || inv.totalCGST || 0),
  total_sgst: parseFloat(inv.total_sgst || inv.totalSGST || 0),
  total_igst: parseFloat(inv.total_igst || inv.totalIGST || 0),
  total_cess: parseFloat(inv.total_cess || inv.totalCESS || 0),
  terms: inv.terms || '',
  remark: inv.remark || '',
  items: (inv.items || inv.products || []).map(item => ({
    ...item,
    name: item.name || item.product_name || 'Item',
    description: item.description || '',
    hsn_code: item.hsn_code || item.hsnCode || item.hsn || '',
    qty: parseFloat(item.qty || item.quantity || 0),
    unit: item.unit || 'NOS',
    price: parseFloat(item.price || item.rate || 0),
    total: parseFloat(item.total || item.total_amount || item.amount || 0),
    gst_rate: parseFloat(item.gst_rate || item.gst || 0),
    cgst: parseFloat(item.cgst || 0),
    sgst: parseFloat(item.sgst || 0),
    igst: parseFloat(item.igst || 0),
    taxable_amount: parseFloat(item.taxable_amount || item.taxableAmount || 0),
  })),
});

// ─── Shared HTML partials (mirrors JSX sub-components exactly) ────────────────

/** Label — text-[9px] font-semibold uppercase tracking-widest text-slate-400 */
const Label = (text, extraStyle = '') =>
  `<p style="font-size:9px; font-weight:600; text-transform:uppercase; letter-spacing:0.12em; color:${C.slate400}; margin:0; ${extraStyle}">${esc(text)}</p>`;

/** BankBlock */
const BankBlock = (bankDetails, dark = false) => {
  const lbl = dark ? `color:rgba(255,255,255,0.4)` : `color:${C.slate400}`;
  const val = dark ? `color:rgba(255,255,255,0.8)` : `color:${C.slate700}`;
  const fields = [
    { l: 'Bank', v: bankDetails?.bank_name, mono: false },
    { l: 'IFSC', v: bankDetails?.ifsc, mono: true },
    { l: 'Account No', v: bankDetails?.account_number, mono: true },
    { l: 'Account Holder', v: bankDetails?.account_holder, mono: false },
  ].filter(f => f.v);
  if (!fields.length) return '';
  return `
  <div>
    <p style="font-size:9px; font-weight:600; text-transform:uppercase; letter-spacing:0.12em; ${dark ? 'color:rgba(255,255,255,0.4)' : `color:${C.slate400}`}; margin:0 0 8px;">Bank Details</p>
    <div style="display:grid; grid-template-columns:1fr 1fr; gap:10px 24px; margin-top:0;">
      ${fields.map(f => `
      <div>
        <p style="font-size:9px; text-transform:uppercase; letter-spacing:0.06em; ${lbl}; margin:0;">${esc(f.l)}</p>
        <p style="font-size:12px; font-weight:500; margin:2px 0 0; ${f.mono ? 'font-family:ui-monospace,"Courier New",monospace;' : ''} ${val};">${esc(f.v)}</p>
      </div>`).join('')}
    </div>
  </div>`;
};

/** SigBlock */
const SigBlock = (company, align = 'right', dark = false) => `
  <div style="text-align:${align};">
    <div style="height:40px; width:160px; margin-bottom:8px; border-bottom:1px solid ${dark ? 'rgba(255,255,255,0.3)' : C.slate300}; ${align === 'right' ? 'margin-left:auto;' : ''}"></div>
    <p style="font-size:9px; font-weight:600; text-transform:uppercase; letter-spacing:0.12em; ${dark ? 'color:rgba(255,255,255,0.4)' : `color:${C.slate400}`}; margin:0;">Authorized Signatory</p>
    <p style="font-size:12px; font-weight:500; margin:2px 0 0; ${dark ? 'color:rgba(255,255,255,0.7)' : `color:${C.slate600}`};">For ${esc(company?.name || '')}</p>
  </div>`;

/** TotalsStack — mirrors TotalsStack component exactly */
const TotalsStack = (data, visibility, dark = false) => {
  const txt = dark ? 'color:rgba(255,255,255,0.5)' : `color:${C.slate500}`;
  const border = dark ? 'rgba(255,255,255,0.1)' : C.slate200;
  const totalLbl = dark ? 'color:rgba(255,255,255,0.7)' : `color:${C.slate600}`;
  const totalAmt = dark ? 'color:#fff' : `color:${C.slate900}`;

  let taxRows = '';
  if (visibility?.taxSummary) {
    if (data.total_igst > 0) {
      taxRows += `<div style="display:flex;justify-content:space-between;font-size:11px;${txt};margin-top:8px;"><span>IGST</span><span style="font-family:ui-monospace,'Courier New',monospace;font-weight:500;">${fmtCurrency(data.total_igst)}</span></div>`;
    }
    if (data.total_cgst > 0 || data.total_sgst > 0) {
      taxRows += `<div style="display:flex;justify-content:space-between;font-size:11px;${txt};margin-top:8px;"><span>CGST</span><span style="font-family:ui-monospace,'Courier New',monospace;font-weight:500;">${fmtCurrency(data.total_cgst)}</span></div>`;
      taxRows += `<div style="display:flex;justify-content:space-between;font-size:11px;${txt};margin-top:8px;"><span>SGST</span><span style="font-family:ui-monospace,'Courier New',monospace;font-weight:500;">${fmtCurrency(data.total_sgst)}</span></div>`;
    }
    if (data.total_cess > 0) {
      taxRows += `<div style="display:flex;justify-content:space-between;font-size:11px;${txt};margin-top:8px;"><span>CESS</span><span style="font-family:ui-monospace,'Courier New',monospace;font-weight:500;">${fmtCurrency(data.total_cess)}</span></div>`;
    }
    if (!data.total_igst && !data.total_cgst && !data.total_sgst && !data.total_cess && data.tax_amount > 0) {
      taxRows += `<div style="display:flex;justify-content:space-between;font-size:11px;${txt};margin-top:8px;"><span>Tax</span><span style="font-family:ui-monospace,'Courier New',monospace;font-weight:500;">${fmtCurrency(data.tax_amount)}</span></div>`;
    }
  }

  return `
  <div style="display:flex;flex-direction:column;gap:0;">
    <div style="display:flex;justify-content:space-between;font-size:12px;${txt};">
      <span>Subtotal</span>
      <span style="font-family:ui-monospace,'Courier New',monospace;">${fmtCurrency(data.subtotal)}</span>
    </div>
    ${taxRows}
    <div style="border-top:1px solid ${border}; padding-top:12px; margin-top:12px; display:flex; justify-content:space-between; align-items:baseline;">
      <span style="font-size:12px;font-weight:600;${totalLbl}">Total Due</span>
      <span style="font-size:20px;font-weight:700;font-family:ui-monospace,'Courier New',monospace;${totalAmt}">${fmtCurrency(data.grand_total || 0)}</span>
    </div>
  </div>`;
};

/** HsnSummaryTable */
const HsnSummaryTable = (items) => {
  const hsnGroups = {};
  (items || []).forEach(item => {
    const hsn = item.hsn_code || item.hsn || '—';
    if (!hsnGroups[hsn]) hsnGroups[hsn] = { taxable: 0, cgst: 0, sgst: 0, igst: 0, total: 0 };
    const taxable = item.taxable_amount || (item.total - (item.cgst || 0) - (item.sgst || 0) - (item.igst || 0));
    hsnGroups[hsn].taxable += taxable;
    hsnGroups[hsn].cgst += item.cgst || 0;
    hsnGroups[hsn].sgst += item.sgst || 0;
    hsnGroups[hsn].igst += item.igst || 0;
    hsnGroups[hsn].total += (item.cgst || 0) + (item.sgst || 0) + (item.igst || 0);
  });
  const entries = Object.entries(hsnGroups);
  if (!entries.length) return '';
  const mono = `font-family:ui-monospace,'Courier New',monospace;`;
  const tdBase = `padding:8px 16px; font-size:10px; ${mono} color:${C.slate600};`;

  return `
  <div style="margin-top:32px; border:1px solid ${C.slate200}; border-radius:8px; overflow:hidden;">
    <div style="background:${C.slate50}; padding:8px 16px; border-bottom:1px solid ${C.slate200};">
      <p style="font-size:10px; font-weight:700; color:${C.slate800}; text-transform:uppercase; letter-spacing:0.08em; margin:0;">HSN Wise Tax Summary</p>
    </div>
    <table style="width:100%;border-collapse:collapse;">
      <thead>
        <tr style="background:${C.white};border-bottom:1px solid ${C.slate100};">
          <th style="padding:8px 16px;text-align:left;font-size:10px;font-weight:600;color:${C.slate400};">HSN</th>
          <th style="padding:8px 16px;text-align:right;font-size:10px;font-weight:600;color:${C.slate400};">Taxable Value</th>
          <th style="padding:8px 16px;text-align:right;font-size:10px;font-weight:600;color:${C.slate400};">CGST</th>
          <th style="padding:8px 16px;text-align:right;font-size:10px;font-weight:600;color:${C.slate400};">SGST</th>
          <th style="padding:8px 16px;text-align:right;font-size:10px;font-weight:600;color:${C.slate400};">IGST</th>
          <th style="padding:8px 16px;text-align:right;font-size:10px;font-weight:600;color:${C.slate400};">Total Tax</th>
        </tr>
      </thead>
      <tbody>
        ${entries.map(([hsn, g]) => `
        <tr style="border-bottom:1px solid ${C.slate100};">
          <td style="${tdBase}">${esc(hsn)}</td>
          <td style="${tdBase} text-align:right;">${fmtCurrency(g.taxable)}</td>
          <td style="${tdBase} text-align:right;">${g.cgst > 0 ? fmtCurrency(g.cgst) : '—'}</td>
          <td style="${tdBase} text-align:right;">${g.sgst > 0 ? fmtCurrency(g.sgst) : '—'}</td>
          <td style="${tdBase} text-align:right;">${g.igst > 0 ? fmtCurrency(g.igst) : '—'}</td>
          <td style="${tdBase} text-align:right; color:${C.slate900}; font-weight:600;">${fmtCurrency(g.total)}</td>
        </tr>`).join('')}
      </tbody>
    </table>
  </div>`;
};

/** AmountInWords */
const AmountInWords = (amount, dark = false) => {
  if (!amount) return '';
  return `
  <div style="margin-top:24px;">
    <p style="font-size:9px; text-transform:uppercase; letter-spacing:0.12em; font-weight:600; ${dark ? 'color:rgba(255,255,255,0.4)' : `color:${C.slate400}`}; margin:0;">Amount in Words</p>
    <p style="font-size:12px; margin:6px 0 0; line-height:1.6; font-weight:500; ${dark ? 'color:rgba(255,255,255,0.7)' : `color:${C.slate700}`};">${esc(numberToWords(amount))}</p>
  </div>`;
};

/** ItemTable — mirrors ItemTable component exactly (black header) */
const ItemTable = (items, compact = false) => {
  const py = compact ? '10px' : '16px';
  const thStyle = `padding:${compact ? '8px' : '12px'} 8px; text-align:left; font-size:9px; font-weight:600; text-transform:uppercase; letter-spacing:0.12em; color:#fff; background:${C.slate900};`;
  const mono = `font-family:ui-monospace,'Courier New',monospace;`;

  const rows = (items || []).map(item => `
    <tr style="border-bottom:1px solid ${C.slate100};">
      <td style="padding:${py} 16px ${py} 8px; vertical-align:top;">
        <p style="font-size:14px; font-weight:500; color:${C.slate900}; margin:0;">${esc(item.name)}</p>
        ${item.description ? `<p style="font-size:12px; color:${C.slate400}; margin:2px 0 0;">${esc(item.description)}</p>` : ''}
      </td>
      <td style="padding:${py} 8px; text-align:center; font-size:12px; ${mono} color:${C.slate400};">${esc(item.hsn_code || item.hsn || '—')}</td>
      <td style="padding:${py} 8px; text-align:center; font-size:12px; color:${C.slate600};">${item.qty} ${esc(item.unit)}</td>
      <td style="padding:${py} 8px; text-align:right; font-size:12px; ${mono} color:${C.slate500};">${fmtCurrency(item.price)}</td>
      <td style="padding:${py} 8px; text-align:right; font-size:12px; ${mono} color:${C.slate500};">${item.gst_rate || 0}%</td>
      <td style="padding:${py} 8px; text-align:right; font-size:14px; ${mono} font-weight:600; color:${C.slate900};">${fmtCurrency(item.total || item.total_amount)}</td>
    </tr>`).join('');

  return `
  <table style="width:100%; border-collapse:collapse;">
    <thead>
      <tr>
        <th style="${thStyle} padding-left:8px;">Description</th>
        <th style="${thStyle} text-align:center; width:64px;">HSN</th>
        <th style="${thStyle} text-align:center; width:80px;">Qty</th>
        <th style="${thStyle} text-align:right; width:96px;">Price</th>
        <th style="${thStyle} text-align:right; width:96px;">Tax</th>
        <th style="${thStyle} text-align:right; width:112px; padding-right:8px;">Amount</th>
      </tr>
    </thead>
    <tbody>${rows}</tbody>
  </table>`;
};

// ─── Base document wrapper ────────────────────────────────────────────────────

const baseHtml = (bodyContent, isThermal = false) => `
<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Public+Sans:ital,wght@0,300;0,400;0,500;0,600;0,700;0,800;1,400&display=swap" rel="stylesheet">
<style>
  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
  html, body {
    font-family: 'Public Sans', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
    font-size: 14px;
    color: ${C.slate900};
    background: #fff;
    -webkit-print-color-adjust: exact;
    print-color-adjust: exact;
  }
  ${isThermal ? `
  body { padding: 32px 16px; display:flex; flex-direction:column; align-items:center; }
  ` : `
  body { min-height: 100vh; }
  `}
</style>
</head>
<body>${bodyContent}</body>
</html>`;

// ─── MODERN ─────────────────────────────────────────────────────────────────

const renderModern = (data, company, visibility) => {
  const bankDetails = company.bank_details || {};
  const showBank = visibility?.bankDetails !== false && Object.keys(bankDetails).length > 0;
  const showSig = visibility?.signature !== false;

  const body = `
  <div style="background:#fff; color:${C.slate900}; min-height:1050px; display:flex; flex-direction:column;">

    <!-- Top accent bar -->
    <div style="height:3px; width:100%; background:${C.slate900};"></div>

    <!-- Header -->
    <div style="padding:40px 48px 32px; display:flex; justify-content:space-between; align-items:flex-start;">
      <div>
        ${visibility?.logo ? `
        <div style="width:36px;height:36px;border-radius:6px;background:${C.slate900};display:flex;align-items:center;justify-content:center;margin-bottom:20px;">
          <span style="color:#fff;font-size:11px;font-weight:700;letter-spacing:-0.02em;">${esc((company.name || 'CO').slice(0, 2).toUpperCase())}</span>
        </div>` : ''}
        <p style="font-size:16px; font-weight:600; color:${C.slate900}; margin:0;">${esc(company.name || '')}</p>
        ${visibility?.businessDetails ? `
          <p style="font-size:12px; color:${C.slate500}; max-width:220px; line-height:1.6; margin:4px 0 0; white-space:pre-wrap;">${esc(company.address || '')}</p>
          ${company.gstin ? `<p style="font-size:10px; font-family:ui-monospace,'Courier New',monospace; color:${C.slate400}; margin:4px 0 0;">GSTIN · ${esc(company.gstin)}</p>` : ''}
          ${company.mobile ? `<p style="font-size:10px; color:${C.slate400}; margin:2px 0 0;">${esc(company.mobile)}</p>` : ''}
        ` : ''}
      </div>
      <div style="text-align:right;">
        <p style="font-size:30px; font-weight:600; color:${C.slate900}; letter-spacing:-0.02em; margin:0;">Invoice</p>
        <p style="font-size:12px; font-family:ui-monospace,'Courier New',monospace; color:${C.slate400}; margin:6px 0 0;">#${esc(data.invoice_number)}</p>
        <div style="margin-top:20px; display:flex; flex-direction:column; gap:8px; align-items:flex-end;">
          <div>
            ${Label('Issue Date', 'margin-bottom:2px;')}
            <p style="font-size:12px; font-weight:500; color:${C.slate700}; margin:0;">${fmtDate(data.date)}</p>
          </div>
          <div>
            ${Label('Due Date', 'margin-bottom:2px;')}
            <p style="font-size:12px; font-weight:500; color:${C.slate700}; margin:0;">${fmtDate(data.due_date)}</p>
          </div>
        </div>
      </div>
    </div>

    <!-- Amount Banner -->
    <div style="margin:0 48px 32px; border-radius:12px; background:${C.slate50}; border:1px solid ${C.slate100}; padding:20px 28px; display:flex; justify-content:space-between; align-items:center;">
      <div>
        ${Label('Amount Due', 'margin-bottom:6px;')}
        <p style="font-size:30px; font-weight:700; font-family:ui-monospace,'Courier New',monospace; color:${C.slate900}; letter-spacing:-0.02em; margin:0;">${fmtCurrency(data.grand_total || 0)}</p>
      </div>
      <div style="text-align:right;">
        ${Label('Status', 'margin-bottom:6px;')}
        <div style="display:inline-flex; align-items:center; gap:6px; padding:4px 10px; background:${C.amber50}; color:${C.amber700}; font-size:10px; font-weight:600; border-radius:9999px; border:1px solid ${C.amber200};">
          <span style="width:6px;height:6px;border-radius:50%;background:${C.amber400};display:inline-block;"></span>
          Unpaid
        </div>
      </div>
    </div>

    <!-- Billed To -->
    <div style="margin:0 48px 40px;">
      ${Label('Billed To', 'margin-bottom:8px;')}
      <p style="font-size:14px; font-weight:600; color:${C.slate900}; margin:8px 0 0;">${esc(data.customer_name)}</p>
      ${data.address ? `<p style="font-size:12px; color:${C.slate500}; margin:4px 0 0; line-height:1.6; max-width:280px; white-space:pre-wrap;">${esc(data.address)}</p>` : ''}
      ${data.gstin ? `<p style="font-size:10px; font-family:ui-monospace,'Courier New',monospace; color:${C.slate400}; margin:6px 0 0;">GSTIN · ${esc(data.gstin)}</p>` : ''}
      ${data.mobile ? `<p style="font-size:10px; color:${C.slate400}; margin:2px 0 0;">${esc(data.mobile)}</p>` : ''}
      ${data.place_of_supply ? `<p style="font-size:10px; color:${C.slate400}; margin:6px 0 0; font-style:italic;">Place of Supply: ${esc(data.place_of_supply)}</p>` : ''}
    </div>

    <!-- Items Table -->
    <div style="margin:0 48px; flex:1;">
      ${ItemTable(data.items)}
      ${visibility?.taxSummary ? HsnSummaryTable(data.items) : ''}
    </div>

    <!-- Totals + Amount in Words -->
    <div style="margin:24px 48px 0; display:flex; justify-content:space-between; align-items:flex-start;">
      ${AmountInWords(data.grand_total)}
      <div style="width:256px;">
        ${TotalsStack(data, visibility)}
      </div>
    </div>

    <!-- Footer: Bank + Terms -->
    <div style="margin:40px 48px 0; padding-top:32px; border-top:1px solid ${C.slate100}; display:grid; grid-template-columns:1fr 1fr; gap:48px;">
      ${showBank ? BankBlock(bankDetails) : ''}
      ${visibility?.terms && (data.terms || data.remark) ? `
      <div>
        ${Label('Terms & Notes', 'margin-bottom:12px;')}
        ${data.terms ? `<p style="font-size:12px; color:${C.slate500}; line-height:1.6; margin:0;">${esc(data.terms)}</p>` : ''}
        ${data.remark ? `<p style="font-size:12px; color:${C.slate400}; font-style:italic; margin:8px 0 0;">${esc(data.remark)}</p>` : ''}
      </div>` : ''}
    </div>

    <!-- Signature -->
    ${showSig ? `
    <div style="margin:32px 48px 40px; padding-top:24px; border-top:1px solid ${C.slate100}; display:flex; justify-content:space-between; align-items:flex-end;">
      <p style="font-size:9px; color:${C.slate300}; text-transform:uppercase; letter-spacing:0.12em;">System Generated · Original for Recipient</p>
      ${SigBlock(company, 'right')}
    </div>` : `<div style="margin-bottom:40px;"></div>`}
  </div>`;

  return baseHtml(body);
};

// ─── PROFESSIONAL ────────────────────────────────────────────────────────────

const renderProfessional = (data, company, visibility) => {
  const bankDetails = company.bank_details || {};
  const showBank = visibility?.bankDetails !== false && Object.keys(bankDetails).length > 0;
  const showSig = visibility?.signature !== false;

  const body = `
  <div style="background:#fff; color:${C.slate900}; min-height:1050px; display:flex; flex-direction:column;">

    <!-- Dark Header -->
    <div style="background:${C.slate900}; padding:40px 48px 56px;">
      <div style="display:flex; justify-content:space-between; align-items:flex-start;">
        <div>
          <p style="font-size:36px; font-weight:700; color:#fff; letter-spacing:-0.02em; margin:0;">Invoice</p>
          <p style="font-size:12px; font-family:ui-monospace,'Courier New',monospace; color:rgba(255,255,255,0.4); margin:8px 0 0;">#${esc(data.invoice_number)}</p>
          <p style="font-size:9px; color:rgba(255,255,255,0.3); text-transform:uppercase; letter-spacing:0.12em; margin:4px 0 0; font-weight:500;">${fmtDate(data.date)}</p>
        </div>
        <div style="text-align:right;">
          ${visibility?.logo ? `
          <div style="width:36px;height:36px;border-radius:6px;background:rgba(255,255,255,0.1);border:1px solid rgba(255,255,255,0.2);display:flex;align-items:center;justify-content:center;margin-bottom:16px;margin-left:auto;">
            <span style="color:#fff;font-size:11px;font-weight:700;">${esc((company.name || 'CO').slice(0, 2).toUpperCase())}</span>
          </div>` : ''}
          <p style="font-size:16px; font-weight:600; color:#fff; margin:0;">${esc(company.name || '')}</p>
          ${visibility?.businessDetails && company.mobile ? `<p style="font-size:10px; color:rgba(255,255,255,0.4); margin:4px 0 0;">${esc(company.mobile)}</p>` : ''}
        </div>
      </div>
    </div>

    <!-- Floating Card -->
    <div style="margin:0 48px; margin-top:-28px; position:relative; z-index:10;">
      <div style="background:#fff; border-radius:12px; border:1px solid ${C.slate200}; box-shadow:0 1px 3px rgba(0,0,0,0.06); padding:20px 28px; display:flex; justify-content:space-between; align-items:center;">
        <div>
          ${Label('Total Receivable', 'margin-bottom:6px;')}
          <p style="font-size:24px; font-weight:700; font-family:ui-monospace,'Courier New',monospace; color:${C.slate900}; margin:0;">${fmtCurrency(data.grand_total || 0)}</p>
        </div>
        <div style="text-align:right;">
          ${Label('Due Date', 'margin-bottom:4px;')}
          <p style="font-size:12px; font-weight:500; color:${C.slate700}; margin:0;">${fmtDate(data.due_date)}</p>
        </div>
      </div>
    </div>

    <!-- Billing: Bill To + From -->
    <div style="margin:32px 48px; display:grid; grid-template-columns:1fr 1fr; gap:48px;">
      <div>
        ${Label('Bill To', 'margin-bottom:8px;')}
        <p style="font-size:14px; font-weight:600; color:${C.slate900}; margin:8px 0 0;">${esc(data.customer_name)}</p>
        ${data.address ? `<p style="font-size:12px; color:${C.slate500}; margin:4px 0 0; line-height:1.6; max-width:280px; white-space:pre-wrap;">${esc(data.address)}</p>` : ''}
        ${data.gstin ? `<p style="font-size:10px; font-family:ui-monospace,'Courier New',monospace; color:${C.slate400}; margin:6px 0 0;">GSTIN · ${esc(data.gstin)}</p>` : ''}
        ${data.place_of_supply ? `<p style="font-size:10px; color:${C.slate400}; margin:6px 0 0; font-style:italic;">POS: ${esc(data.place_of_supply)}</p>` : ''}
      </div>
      ${visibility?.businessDetails ? `
      <div>
        ${Label('From', 'margin-bottom:8px;')}
        <p style="font-size:14px; font-weight:600; color:${C.slate900}; margin:8px 0 0;">${esc(company.name || '')}</p>
        ${company.address ? `<p style="font-size:12px; color:${C.slate500}; margin:4px 0 0; line-height:1.6; max-width:280px; white-space:pre-wrap;">${esc(company.address)}</p>` : ''}
        ${company.gstin ? `<p style="font-size:10px; font-family:ui-monospace,'Courier New',monospace; color:${C.slate400}; margin:6px 0 0;">GSTIN · ${esc(company.gstin)}</p>` : ''}
      </div>` : ''}
    </div>

    <!-- Items -->
    <div style="margin:0 48px; flex:1;">
      ${ItemTable(data.items)}
      ${visibility?.taxSummary ? HsnSummaryTable(data.items) : ''}
    </div>

    <!-- Totals + Amount in Words -->
    <div style="margin:24px 48px 0; display:flex; justify-content:space-between; align-items:flex-start;">
      <div style="flex:1; padding-right:48px;">
        ${AmountInWords(data.grand_total)}
      </div>
      <div style="width:288px; background:${C.slate50}; border:1px solid ${C.slate100}; border-radius:12px; padding:20px;">
        ${TotalsStack(data, visibility)}
      </div>
    </div>

    <!-- Footer: Bank + Terms -->
    <div style="margin:40px 48px 0; padding-top:32px; border-top:1px solid ${C.slate100}; display:grid; grid-template-columns:1fr 1fr; gap:48px;">
      ${showBank ? BankBlock(bankDetails) : ''}
      ${visibility?.terms && data.terms ? `
      <div>
        ${Label('Terms & Declarations', 'margin-bottom:12px;')}
        <p style="font-size:12px; color:${C.slate500}; line-height:1.6; margin:0;">${esc(data.terms)}</p>
      </div>` : ''}
    </div>

    <!-- Signature -->
    ${showSig ? `
    <div style="margin:32px 48px 40px; padding-top:24px; border-top:1px solid ${C.slate100}; display:flex; justify-content:space-between; align-items:flex-end;">
      <p style="font-size:9px; color:${C.slate300}; text-transform:uppercase; letter-spacing:0.12em;">Original for Recipient</p>
      ${SigBlock(company, 'right')}
    </div>` : `<div style="margin-bottom:40px;"></div>`}
  </div>`;

  return baseHtml(body);
};

// ─── CLASSIC ────────────────────────────────────────────────────────────────

const renderClassic = (data, company, visibility) => {
  const bankDetails = company.bank_details || {};
  const showBank = visibility?.bankDetails !== false && Object.keys(bankDetails).length > 0;
  const showSig = visibility?.signature !== false;

  const body = `
  <div style="background:#fff; color:${C.slate900}; min-height:1050px; display:flex; flex-direction:column;">

    <!-- Top rule (h-1 = 4px) -->
    <div style="height:4px; background:${C.slate900}; width:100%;"></div>

    <!-- Header -->
    <div style="padding:40px 48px 32px; display:flex; justify-content:space-between; align-items:flex-end; border-bottom:1px solid ${C.slate200};">
      <div>
        ${visibility?.logo ? `
        <div style="width:36px;height:36px;border-radius:6px;background:${C.slate900};display:flex;align-items:center;justify-content:center;margin-bottom:20px;">
          <span style="color:#fff;font-size:11px;font-weight:700;">${esc((company.name || 'CO').slice(0, 2).toUpperCase())}</span>
        </div>` : ''}
        <p style="font-size:20px; font-weight:700; color:${C.slate900}; margin:0;">${esc(company.name || '')}</p>
        ${visibility?.businessDetails ? `
          <p style="font-size:12px; color:${C.slate500}; margin:6px 0 0; max-width:280px; line-height:1.6; white-space:pre-wrap;">${esc(company.address || '')}</p>
          ${company.gstin ? `<p style="font-size:10px; font-family:ui-monospace,'Courier New',monospace; color:${C.slate400}; margin:4px 0 0;">GSTIN · ${esc(company.gstin)}</p>` : ''}
        ` : ''}
      </div>
      <div style="text-align:right;">
        <p style="font-size:9px; font-weight:600; text-transform:uppercase; letter-spacing:0.3em; color:${C.slate400}; margin:0;">Tax Invoice</p>
        <p style="font-size:24px; font-weight:700; color:${C.slate900}; letter-spacing:-0.02em; margin:8px 0 0;">#${esc(data.invoice_number)}</p>
      </div>
    </div>

    <!-- Info Row: 2/3 client + 1/3 dates -->
    <div style="margin:32px 48px; display:grid; grid-template-columns:2fr 1fr; gap:40px;">
      <div style="border-right:1px solid ${C.slate100}; padding-right:40px;">
        ${Label('Client', 'margin-bottom:8px;')}
        <p style="font-size:20px; font-weight:700; color:${C.slate900}; margin:8px 0 0; line-height:1.3;">${esc(data.customer_name)}</p>
        ${data.address ? `<p style="font-size:12px; color:${C.slate500}; margin:8px 0 0; line-height:1.6; max-width:280px; white-space:pre-wrap;">${esc(data.address)}</p>` : ''}
        ${data.gstin ? `<p style="font-size:10px; font-family:ui-monospace,'Courier New',monospace; color:${C.slate400}; margin:8px 0 0;">GSTIN · ${esc(data.gstin)}</p>` : ''}
        ${data.place_of_supply ? `<p style="font-size:10px; color:${C.slate400}; margin:4px 0 0; font-style:italic;">POS: ${esc(data.place_of_supply)}</p>` : ''}
      </div>
      <div style="display:flex; flex-direction:column; gap:20px;">
        <div>
          ${Label('Issue Date')}
          <p style="font-size:14px; font-weight:500; color:${C.slate800}; margin:4px 0 0;">${fmtDate(data.date)}</p>
        </div>
        <div>
          ${Label('Due Date')}
          <p style="font-size:14px; font-weight:500; color:${C.slate800}; margin:4px 0 0;">${fmtDate(data.due_date)}</p>
        </div>
        <div>
          ${Label('Invoice Amount')}
          <p style="font-size:20px; font-weight:700; font-family:ui-monospace,'Courier New',monospace; color:${C.slate900}; margin:4px 0 0;">${fmtCurrency(data.grand_total || 0)}</p>
          ${AmountInWords(data.grand_total)}
        </div>
      </div>
    </div>

    <!-- Items -->
    <div style="margin:0 48px; flex:1;">
      ${ItemTable(data.items)}
      ${visibility?.taxSummary ? HsnSummaryTable(data.items) : ''}
    </div>

    <!-- Totals only (right-aligned, with double top border) -->
    <div style="margin:24px 48px 0; display:flex; justify-content:flex-end;">
      <div style="width:256px; border-top:2px solid ${C.slate900}; padding-top:16px;">
        ${TotalsStack(data, visibility)}
      </div>
    </div>

    <!-- Footer: Bank + Terms + Sig (3-col) -->
    <div style="margin:40px 48px 0; padding-top:32px; border-top:1px solid ${C.slate200}; display:grid; grid-template-columns:1fr 1fr 1fr; gap:40px;">
      ${showBank ? BankBlock(bankDetails) : '<div></div>'}
      ${visibility?.terms && data.terms ? `
      <div>
        ${Label('Terms', 'margin-bottom:12px;')}
        <p style="font-size:12px; color:${C.slate500}; line-height:1.6; margin:0;">${esc(data.terms)}</p>
      </div>` : '<div></div>'}
      ${showSig ? SigBlock(company, 'right') : ''}
    </div>

    <div style="margin:32px 48px;">
      <p style="font-size:9px; color:${C.slate300}; text-transform:uppercase; letter-spacing:0.12em;">Original for Recipient · System Generated</p>
    </div>
  </div>`;

  return baseHtml(body);
};

// ─── TALLY ───────────────────────────────────────────────────────────────────

const renderTally = (data, company, visibility) => {
  const bankDetails = company.bank_details || {};
  const showBank = visibility?.bankDetails !== false && Object.keys(bankDetails).length > 0;
  const showSig = visibility?.signature !== false;

  const body = `
  <div style="background:#fff; color:${C.slate900}; min-height:1050px; display:flex; flex-direction:column;">

    <!-- Centered Header -->
    <div style="padding:20px 40px; background:${C.slate50}; border-bottom:1px solid ${C.slate200}; text-align:center;">
      <p style="font-size:18px; font-weight:700; color:${C.slate900}; letter-spacing:-0.02em; margin:0;">${esc(company.name || '')}</p>
      ${visibility?.businessDetails ? `
        <p style="font-size:10px; color:${C.slate400}; margin:4px 0 0;">
          ${esc((company.address || '').replace('\n', ' · '))}
          ${company.gstin ? ` · GSTIN: ${esc(company.gstin)}` : ''}
        </p>` : ''}
      <p style="font-size:9px; font-weight:600; text-transform:uppercase; letter-spacing:0.3em; color:${C.slate400}; margin:8px 0 0; border-top:1px solid ${C.slate200}; padding-top:8px;">Tax Invoice</p>
    </div>

    <!-- Meta + Billing row -->
    <div style="display:flex; border-bottom:1px solid ${C.slate200};">
      <div style="flex:1; padding:24px 40px; border-right:1px solid ${C.slate200};">
        ${Label('Billing Entity', 'margin-bottom:8px;')}
        <p style="font-size:16px; font-weight:700; color:${C.slate900}; margin:8px 0 0;">${esc(data.customer_name)}</p>
        ${data.address ? `<p style="font-size:12px; color:${C.slate500}; margin:4px 0 0; line-height:1.6; max-width:280px; white-space:pre-wrap;">${esc(data.address)}</p>` : ''}
        ${data.gstin ? `<p style="font-size:10px; font-family:ui-monospace,'Courier New',monospace; color:${C.slate400}; margin:6px 0 0;">GSTIN · ${esc(data.gstin)}</p>` : ''}
        ${data.place_of_supply ? `<p style="font-size:10px; color:${C.slate400}; margin:6px 0 0; font-style:italic;">Place of Supply: ${esc(data.place_of_supply)}</p>` : ''}
      </div>
      <!-- Dark panel -->
      <div style="width:208px; background:${C.slate900}; padding:28px; display:flex; flex-direction:column; justify-content:space-between;">
        <div style="display:flex; flex-direction:column; gap:16px;">
          <div>
            <p style="font-size:9px; font-weight:600; text-transform:uppercase; letter-spacing:0.12em; color:rgba(255,255,255,0.3); margin:0;">Invoice No</p>
            <p style="font-size:14px; font-family:ui-monospace,'Courier New',monospace; font-weight:600; color:#fff; margin:4px 0 0;">${esc(data.invoice_number)}</p>
          </div>
          <div>
            <p style="font-size:9px; font-weight:600; text-transform:uppercase; letter-spacing:0.12em; color:rgba(255,255,255,0.3); margin:0;">Date</p>
            <p style="font-size:14px; font-weight:500; color:#fff; margin:4px 0 0;">${fmtDate(data.date)}</p>
          </div>
          <div>
            <p style="font-size:9px; font-weight:600; text-transform:uppercase; letter-spacing:0.12em; color:rgba(255,255,255,0.3); margin:0;">Due</p>
            <p style="font-size:14px; font-weight:500; color:#fff; margin:4px 0 0;">${fmtDate(data.due_date)}</p>
          </div>
        </div>
        <div style="border-top:1px solid rgba(255,255,255,0.1); padding-top:16px; margin-top:16px;">
          <p style="font-size:9px; font-weight:600; text-transform:uppercase; letter-spacing:0.12em; color:rgba(255,255,255,0.3); margin:0;">Payable</p>
          <p style="font-size:20px; font-weight:700; font-family:ui-monospace,'Courier New',monospace; color:#fff; margin:4px 0 0;">${fmtCurrency(data.grand_total || 0)}</p>
        </div>
      </div>
    </div>

    <!-- Items (compact) -->
    <div style="padding:24px 40px; flex:1;">
      ${ItemTable(data.items, true)}
      ${visibility?.taxSummary ? HsnSummaryTable(data.items) : ''}
    </div>

    <!-- Totals + Amount in Words -->
    <div style="padding:0 40px 24px; display:flex; justify-content:space-between; align-items:flex-start;">
      ${AmountInWords(data.grand_total)}
      <div style="width:240px; background:${C.slate50}; border:1px solid ${C.slate100}; border-radius:8px; padding:20px;">
        ${TotalsStack(data, visibility)}
      </div>
    </div>

    <!-- Footer: Bank + Terms + Sig (3-col) -->
    <div style="border-top:1px solid ${C.slate200}; padding:24px 40px; display:grid; grid-template-columns:1fr 1fr 1fr; gap:40px;">
      ${showBank ? BankBlock(bankDetails) : '<div></div>'}
      ${visibility?.terms && data.terms ? `
      <div>
        ${Label('Declaration', 'margin-bottom:12px;')}
        <p style="font-size:12px; color:${C.slate500}; font-style:italic; line-height:1.6; margin:0;">${esc(data.terms)}</p>
      </div>` : '<div></div>'}
      ${showSig ? SigBlock(company, 'right') : ''}
    </div>

    <div style="padding:0 40px 24px;">
      <p style="font-size:9px; color:${C.slate300}; text-transform:uppercase; letter-spacing:0.12em;">Computer Generated Record · No Physical Signature Required</p>
    </div>
  </div>`;

  return baseHtml(body);
};

// ─── THERMAL ────────────────────────────────────────────────────────────────

const renderThermal = (data, company, visibility) => {
  const bankDetails = company.bank_details || {};
  const showBank = visibility?.bankDetails !== false && Object.keys(bankDetails).length > 0;
  const mono = `font-family:ui-monospace,'Courier New',monospace;`;

  // Thermal-specific item rows
  const itemRows = (data.items || []).map(item => `
    <tr>
      <td style="padding:8px 0; vertical-align:top;">
        <p style="font-size:10px; font-weight:500; color:${C.slate800}; margin:0;">${esc(item.name)}</p>
        <p style="font-size:9px; color:${C.slate400}; margin:0;">${fmtCurrency(item.price)} × ${item.qty}</p>
        ${item.hsn_code ? `<p style="font-size:8px; color:${C.slate400}; margin:0;">HSN: ${esc(item.hsn_code)}</p>` : ''}
      </td>
      <td style="padding:8px 0; text-align:center; font-size:10px; color:${C.slate600};">${item.qty}</td>
      <td style="padding:8px 0; text-align:right; font-size:10px; font-weight:600; color:${C.slate800};">${fmtCurrency(item.total || item.total_amount)}</td>
    </tr>`).join('');

  // Thermal-specific totals
  let thermalTotals = `
    <div style="display:flex;justify-content:space-between;font-size:12px;color:${C.slate500};margin-bottom:6px;"><span>Subtotal</span><span style="${mono}">${fmtCurrency(data.subtotal)}</span></div>`;
  if (visibility?.taxSummary) {
    if (data.total_igst > 0) thermalTotals += `<div style="display:flex;justify-content:space-between;font-size:12px;color:${C.slate500};margin-bottom:6px;"><span>IGST</span><span style="${mono}">${fmtCurrency(data.total_igst)}</span></div>`;
    if (data.total_cgst > 0) thermalTotals += `<div style="display:flex;justify-content:space-between;font-size:12px;color:${C.slate500};margin-bottom:6px;"><span>CGST</span><span style="${mono}">${fmtCurrency(data.total_cgst)}</span></div>`;
    if (data.total_sgst > 0) thermalTotals += `<div style="display:flex;justify-content:space-between;font-size:12px;color:${C.slate500};margin-bottom:6px;"><span>SGST</span><span style="${mono}">${fmtCurrency(data.total_sgst)}</span></div>`;
    if (!data.total_igst && !data.total_cgst && !data.total_sgst && data.tax_amount > 0)
      thermalTotals += `<div style="display:flex;justify-content:space-between;font-size:12px;color:${C.slate500};margin-bottom:6px;"><span>Tax</span><span style="${mono}">${fmtCurrency(data.tax_amount)}</span></div>`;
  }
  thermalTotals += `
    <div style="border-top:1px solid ${C.slate200}; padding-top:8px; margin-top:4px; display:flex; justify-content:space-between; align-items:baseline;">
      <span style="font-size:20px; font-weight:700; color:${C.slate900};">Total Due</span>
      <span style="font-size:20px; font-weight:700; ${mono} color:${C.slate900};">${fmtCurrency(data.grand_total || 0)}</span>
    </div>`;

  const body = `
  <div style="font-family:'Public Sans',-apple-system,sans-serif; ${mono.replace('font-family:', 'font-family:').replace(';', ',')} background:#fff; display:flex; flex-direction:column; align-items:center; padding:32px 16px;">
    <div style="width:100%; max-width:340px; font-family:'Public Sans',-apple-system,sans-serif;">

      <!-- Header -->
      <div style="text-align:center; padding-bottom:20px; border-bottom:1px dashed ${C.slate300};">
        ${visibility?.logo ? `
        <div style="width:32px;height:32px;border-radius:4px;background:${C.slate900};display:flex;align-items:center;justify-content:center;margin:0 auto 12px;">
          <span style="color:#fff;font-size:10px;font-weight:700;">${esc((company.name || 'CO').slice(0, 2).toUpperCase())}</span>
        </div>` : ''}
        <p style="font-size:14px; font-weight:700; color:${C.slate900}; text-transform:uppercase; letter-spacing:0.06em; margin:0;">${esc(company.name || '')}</p>
        ${visibility?.businessDetails ? `
          <p style="font-size:10px; color:${C.slate400}; margin:4px 16px 0; line-height:1.6; white-space:pre-wrap;">${esc(company.address || '')}</p>
          ${company.gstin ? `<p style="font-size:9px; color:${C.slate400}; margin:2px 0 0;">GSTIN: ${esc(company.gstin)}</p>` : ''}
        ` : ''}
        <p style="font-size:9px; font-weight:600; text-transform:uppercase; letter-spacing:0.3em; color:${C.slate500}; margin:12px 0 0;">Tax Invoice</p>
      </div>

      <!-- Meta -->
      <div style="padding:16px 0; border-bottom:1px dashed ${C.slate300}; display:flex; flex-direction:column; gap:6px;">
        ${[['Invoice', data.invoice_number], ['Date', fmtDate(data.date)], ['Due', fmtDate(data.due_date)]]
          .map(([l, v]) => `
          <div style="display:flex; justify-content:space-between; font-size:10px;">
            <span style="color:${C.slate400};">${l}</span>
            <span style="font-weight:600; color:${C.slate700};">${esc(String(v || ''))}</span>
          </div>`).join('')}
      </div>

      <!-- Customer -->
      <div style="padding:16px 0; border-bottom:1px dashed ${C.slate300}; font-size:10px;">
        <p style="font-size:9px; text-transform:uppercase; letter-spacing:0.12em; color:${C.slate400}; margin:0 0 6px;">Billed To</p>
        <p style="font-size:12px; font-weight:600; color:${C.slate800}; margin:0;">${esc(data.customer_name)}</p>
        ${data.address ? `<p style="color:${C.slate400}; margin:2px 0 0; line-height:1.6; white-space:pre-wrap;">${esc(data.address)}</p>` : ''}
        ${data.place_of_supply ? `<p style="margin:4px 0 0; font-style:italic; opacity:0.7;">POS: ${esc(data.place_of_supply)}</p>` : ''}
      </div>

      <!-- Items -->
      <div style="padding:16px 0; border-bottom:1px dashed ${C.slate300};">
        <table style="width:100%; border-collapse:collapse;">
          <thead>
            <tr style="border-bottom:1px solid ${C.slate200};">
              <th style="padding-bottom:8px; text-align:left; font-size:9px; font-weight:600; text-transform:uppercase; letter-spacing:0.06em; color:${C.slate400};">Item</th>
              <th style="padding-bottom:8px; text-align:center; font-size:9px; font-weight:600; text-transform:uppercase; letter-spacing:0.06em; color:${C.slate400}; width:32px;">Qty</th>
              <th style="padding-bottom:8px; text-align:right; font-size:9px; font-weight:600; text-transform:uppercase; letter-spacing:0.06em; color:${C.slate400}; width:80px;">Total</th>
            </tr>
          </thead>
          <tbody style="border-top:none;">${itemRows}</tbody>
        </table>
      </div>

      <!-- Totals -->
      <div style="padding:16px 0; border-bottom:1px dashed ${C.slate300};">
        ${thermalTotals}
        <div style="padding-top:8px;">
          ${AmountInWords(data.grand_total)}
        </div>
        ${visibility?.taxSummary ? HsnSummaryTable(data.items) : ''}
      </div>

      <!-- Bank -->
      ${showBank ? `
      <div style="padding:16px 0; border-bottom:1px dashed ${C.slate300}; display:flex; flex-direction:column; gap:6px;">
        <p style="font-size:9px; text-transform:uppercase; letter-spacing:0.12em; color:${C.slate400}; margin:0 0 8px;">Payment Details</p>
        ${[['Bank', bankDetails?.bank_name], ['A/C', bankDetails?.account_number], ['IFSC', bankDetails?.ifsc]]
          .filter(([, v]) => v)
          .map(([l, v]) => `
          <div style="display:flex; justify-content:space-between; font-size:10px;">
            <span style="color:${C.slate400};">${l}</span>
            <span style="font-weight:500; color:${C.slate700};">${esc(String(v))}</span>
          </div>`).join('')}
      </div>` : ''}

      <!-- Terms -->
      ${visibility?.terms && data.terms ? `
      <div style="padding:16px 0; border-bottom:1px dashed ${C.slate300};">
        <p style="font-size:9px; color:${C.slate400}; text-align:center; line-height:1.6; margin:0;">${esc(data.terms)}</p>
      </div>` : ''}

      <!-- Footer -->
      <div style="padding-top:20px; text-align:center; display:flex; flex-direction:column; gap:4px;">
        <p style="font-size:10px; font-weight:600; color:${C.slate700}; text-transform:uppercase; letter-spacing:0.08em; margin:0;">Thank You</p>
        <p style="font-size:9px; color:${C.slate400}; margin:0;">Visit Again</p>
        <p style="font-size:8px; color:${C.slate300}; text-transform:uppercase; letter-spacing:0.12em; margin:8px 0 0;">System Generated</p>
      </div>

    </div>
  </div>`;

  return baseHtml(body, true);
};

// ─── Main Export ─────────────────────────────────────────────────────────────

/**
 * Generates an HTML string for Puppeteer to convert to PDF.
 * Designed to be a pixel-perfect port of InvoiceDocument.jsx.
 *
 * @param {object} invoiceData   - Raw invoice row (with items[] populated)
 * @param {object} companyData   - Company row (with bank_details, invoice_settings, etc.)
 * @param {string} templateId    - 'modern' | 'professional' | 'classic' | 'tally' | 'thermal'
 * @param {object} visibility    - { logo, businessDetails, taxSummary, terms, bankDetails, signature }
 * @returns {string}             - Full HTML string for Puppeteer
 */
export const generateInvoiceHtml = (invoiceData, companyData, templateId = 'modern', visibility = {}) => {
  const defaultVisibility = {
    logo: true,
    businessDetails: true,
    taxSummary: true,
    upiQr: false,
    terms: true,
    notes: true,
    bankDetails: true,
    signature: true,
  };
  const cfg = { ...defaultVisibility, ...visibility };
  const data = normalizeInvoice(invoiceData);
  const company = companyData || {};

  switch (templateId) {
    case 'professional': return renderProfessional(data, company, cfg);
    case 'classic':      return renderClassic(data, company, cfg);
    case 'tally':        return renderTally(data, company, cfg);
    case 'thermal':      return renderThermal(data, company, cfg);
    case 'modern':
    default:             return renderModern(data, company, cfg);
  }
};
