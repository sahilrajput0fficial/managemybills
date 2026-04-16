import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import "../utils/consola.js"
import "../utils/roboto-bold-slab.js"
import "../utils/roboto-light-slab.js"
import "../utils/roboto-regular-slab.js"
import "../utils/roboto-thin-slab.js"
import "../utils/CONSOLAB-bold.js"
import formatCurrency from "./formatCurrency"

// ── Color palette (matches React Tailwind classes) ────────────────────────────
const C = {

    SLATE_900: [15, 23, 42],
    SLATE_800: [30, 41, 59],
    SLATE_700: [51, 65, 85],
    SLATE_600: [71, 85, 105],
    SLATE_500: [100, 116, 139],
    SLATE_400: [148, 163, 184],
    SLATE_300: [203, 213, 225],
    SLATE_200: [226, 232, 240],
    SLATE_100: [241, 245, 249],
    SLATE_50: [248, 250, 252],
    AMBER_700: [180, 83, 9],
    AMBER_200: [253, 230, 138],
    AMBER_50: [255, 251, 235],
    WHITE: [255, 255, 255],
    // White-on-dark approximations (blended against slate-900 bg)
    ON_DARK_FULL: [255, 255, 255],       // text-white
    ON_DARK_70: [195, 205, 218],       // text-white/70
    ON_DARK_40: [120, 128, 142],       // text-white/40
    ON_DARK_30: [90, 98, 112],       // text-white/30
};

// ── Formatting helpers ────────────────────────────────────────────────────────


export const formatDate = (dateStr) => {
    if (!dateStr) return '';
    return new Date(dateStr).toLocaleDateString('en-IN', {
        day: '2-digit', month: 'short', year: 'numeric',
    });
};

// ── Micro-helpers ─────────────────────────────────────────────────────────────
const lbl = (doc, text, x, y, opts = {}) => {
    // Renders a tracking-widest uppercase label (like Tailwind Label component)
    doc.setFontSize(6.5);
    doc.setFont('RobotoSlab-Bold', 'bold');
    doc.setTextColor(...(opts.dark ? C.ON_DARK_40 : C.SLATE_400));
    doc.text(text.toUpperCase(), x, y, opts.align ? { align: opts.align } : undefined);
};

const logoBox = (doc, company, x, y, size = 10, dark = false) => {
    if (dark) {
        doc.setFillColor(40, 52, 72); // slightly lighter than slate-900
        doc.setDrawColor(...C.ON_DARK_30);
        doc.setLineWidth(0.15);
        doc.roundedRect(x, y, size, size, 1.5, 1.5, 'FD');
    } else {
        doc.setFillColor(...C.SLATE_900);
        doc.roundedRect(x, y, size, size, 1.5, 1.5, 'F');
    }
    doc.setFont('RobotoSlab-Bold', 'bold');
    doc.setFontSize(size * 0.65);
    doc.setTextColor(...C.WHITE);
    doc.text((company.name || 'CO').slice(0, 2).toUpperCase(), x + size / 2, y + size * 0.68, { align: 'center' });
};

// Shared autoTable column styles for items
const itemTableStyles = () => ({
    theme: 'plain',

    headStyles: {
        textColor: C.SLATE_400,
        fontSize: 6.5,
        fontStyle: 'bold',
        lineWidth: { top: 0.1, bottom: 0.1 },
        lineColor: C.SLATE_200,
        cellPadding: 3,
    },

    styles: {
        fontSize: 8,
        cellPadding: { top: 3.5, bottom: 3.5, left: 2, right: 2 },
        textColor: C.SLATE_600,
        lineColor: C.SLATE_100,
        lineWidth: { bottom: 0.1 },
    },

    columnStyles: {
        0: { font: 'RobotoSlab', fontStyle: 'bold', textColor: C.SLATE_900 }, // Name/Description
        1: { font: 'CONSOLA' }, // HSN code
        2: { font: 'CONSOLA', halign: 'center' }, // Qty
        3: { font: 'CONSOLA' }, // Unit price
        4: {
            halign: 'left',
            font: 'CONSOLAB',
            fontStyle: 'bold',
            textColor: C.SLATE_900,
            cellWidth: 32
        },
    },

    didParseCell: function (data) {
        if (data.section === 'head' && data.column.index === 4) {
            data.cell.styles.halign = 'left';
        }
    }
});

const itemRows = (items) =>
    items.map(i => [
        { content: i.name + (i.description ? `\n${i.description}` : ''), styles: { fontStyle: 'bold' } },
        i.hsn_code || '—',
        `${i.qty} ${i.unit || ''}`.trim(),
        `₹${formatCurrency(i.price)}`,
        `₹${formatCurrency(i.total)}`,
    ]);

// Draw a simple totals stack, returns final y
const drawTotals = (doc, data, visibility, startX, endX, startY) => {
    let y = startY;
    doc.setFont('RobotoSlab-Regular', 'normal');
    doc.setFontSize(8);
    doc.setTextColor(...C.SLATE_500);
    doc.text('Subtotal', startX, y);
    doc.setFont('CONSOLA', 'normal');
    doc.text(`₹${formatCurrency(data.subtotal)}`, endX, y, { align: 'right' });

    if (visibility.taxSummary) {
        if (data.total_igst > 0) {
            y += 5;
            doc.setFont('RobotoSlab-Regular', 'normal');
            doc.text('IGST', startX, y);
            doc.setFont('CONSOLA', 'normal');
            doc.text(`₹${formatCurrency(data.total_igst)}`, endX, y, { align: 'right' });
        } else if (data.total_cgst > 0 || data.total_sgst > 0) {
            y += 5;
            doc.setFont('RobotoSlab-Regular', 'normal');
            doc.text('CGST', startX, y);
            doc.setFont('CONSOLA', 'normal');
            doc.text(`₹${formatCurrency(data.total_cgst)}`, endX, y, { align: 'right' });

            y += 5;
            doc.setFont('RobotoSlab-Regular', 'normal');
            doc.text('SGST', startX, y);
            doc.setFont('CONSOLA', 'normal');
            doc.text(`₹${formatCurrency(data.total_sgst)}`, endX, y, { align: 'right' });
        } else if (data.tax_amount > 0) {
            y += 5;
            doc.setFont('RobotoSlab-Regular', 'normal');
            doc.text('Tax', startX, y);
            doc.setFont('CONSOLA', 'normal');
            doc.text(`₹${formatCurrency(data.tax_amount)}`, endX, y, { align: 'right' });
        }
    }

    y += 5;
    doc.setDrawColor(...C.SLATE_200);
    doc.setLineWidth(0.1);
    doc.line(startX, y, endX, y);

    y += 5;
    doc.setFont('RobotoSlab-Regular', 'normal');
    doc.setFontSize(8);
    doc.setTextColor(...C.SLATE_600);
    doc.text('Total Due', startX, y);
    doc.setFont('CONSOLAB', 'bold');
    doc.setFontSize(10);
    doc.setTextColor(...C.SLATE_900);
    doc.text(`₹${formatCurrency(data.grand_total)}`, endX, y, { align: 'right' });

    return y;
};

/**
 * Draws the HSN Wise Tax Summary Table
 */
const drawHsnTable = (doc, data, m, y, W) => {
    // Group items by HSN
    const hsnGroups = {};
    (data.items || []).forEach(item => {
        const hsn = item.hsn_code || '—';
        if (!hsnGroups[hsn]) {
            hsnGroups[hsn] = { taxable: 0, cgst: 0, sgst: 0, igst: 0, total: 0 };
        }
        hsnGroups[hsn].taxable += item.taxable_amount || (item.total - (item.cgst + item.sgst + item.igst));
        hsnGroups[hsn].cgst += item.cgst || 0;
        hsnGroups[hsn].sgst += item.sgst || 0;
        hsnGroups[hsn].igst += item.igst || 0;
        hsnGroups[hsn].total += (item.cgst || 0) + (item.sgst || 0) + (item.igst || 0);
    });

    const body = Object.entries(hsnGroups).map(([hsn, g]) => [
        hsn,
        formatCurrency(g.taxable),
        g.cgst > 0 ? formatCurrency(g.cgst) : '—',
        g.sgst > 0 ? formatCurrency(g.sgst) : '—',
        g.igst > 0 ? formatCurrency(g.igst) : '—',
        formatCurrency(g.total)
    ]);

    if (body.length === 0) return y;

    lbl(doc, 'HSN Wise Tax Summary', m, y);
    y += 4;

    autoTable(doc, {
        startY: y,
        margin: { left: m, right: m },
        head: [['HSN', 'Taxable Value', 'CGST', 'SGST', 'IGST', 'Total Tax']],
        body: body,
        theme: 'grid',
        styles: { fontSize: 7, cellPadding: 2, textColor: C.SLATE_600, font: 'CONSOLA' },
        headStyles: { fillColor: C.SLATE_50, textColor: C.SLATE_800, fontStyle: 'bold', font: 'RobotoSlab-Bold' },
        columnStyles: {
            0: { cellWidth: 30, font: 'CONSOLA' },
            1: { halign: 'right' },
            2: { halign: 'right' },
            3: { halign: 'right' },
            4: { halign: 'right' },
            5: { halign: 'right' }
        }
    });

    return doc.lastAutoTable.finalY;
};

/**
 * Draws the Total Amount in Words
 */
const drawAmountInWords = (doc, data, m, y, cw) => {
    lbl(doc, 'Total Amount in Words', m, y);
    y += 5;
    doc.setFont('CONSOLAB', 'bold');
    doc.setFontSize(8);
    doc.setTextColor(...C.SLATE_700);
    const words = doc.splitTextToSize(data.amount_in_words || '—', cw);
    doc.text(words, m, y);
    return y + (words.length * 4);
};

// Draw bank + terms footer block, returns final y
const drawFooterBlocks = (doc, data, company, visibility, m, W, startY, cols = 2) => {
    const cw = W - m * 2;
    const colW = cw / cols;
    let y = startY;

    if (visibility.bankDetails !== false) {
        const bank = company.bank_details || {};
        lbl(doc, 'Bank Details', m, y);
        y += 5;

        // Custom Bank row for Account Holder (if exists)
        const accountHolder = data.account_holder || bank.account_holder || '';
        if (accountHolder) {
            doc.setFontSize(7);
            doc.setFont('CONSOLA', 'normal');
            doc.setTextColor(...C.SLATE_400);
            doc.text('A/C Holder', m, y);
            doc.setFont('CONSOLAB', 'bold');
            doc.setTextColor(...C.SLATE_700);
            doc.text(accountHolder, m + 20, y);
            y += 4;
        }

        [['Bank', bank.bank_name || '—', false], ['IFSC', bank.ifsc || '—', true], ['A/C No', bank.account_number || '—', true]].forEach(([l, v, mono]) => {
            doc.setFontSize(7);
            doc.setFont('CONSOLA', 'normal');
            doc.setTextColor(...C.SLATE_400);
            doc.text(l, m, y);
            doc.setFont('CONSOLA', mono ? 'normal' : 'normal');
            doc.setTextColor(...C.SLATE_700);
            doc.text(v, m + 20, y);
            y += 4;
        });
    }

    if (visibility.terms && data.terms) {
        const tx = cols === 2 ? m + colW + 5 : m + colW * 1 + 8;
        let ty = startY;
        lbl(doc, 'Terms & Notes', tx, ty);
        ty += 5;
        doc.setFont('CONSOLA', 'normal');
        doc.setFontSize(7);
        doc.setTextColor(...C.SLATE_500);
        const tlines = doc.splitTextToSize(data.terms, colW - 8);
        doc.text(tlines, tx, ty);
    }

    return y;
};

// Draw signature block (bottom-right)
const drawSignature = (doc, company, W, m, H) => {
    const sy = H - 26;
    doc.setDrawColor(...C.SLATE_100);
    doc.setLineWidth(0.1);
    doc.line(m, sy - 6, W - m, sy - 6);
    doc.setFontSize(6);
    doc.setFont('CONSOLA', 'normal');
    doc.setTextColor(...C.SLATE_300);
    doc.text('SYSTEM GENERATED · ORIGINAL FOR RECIPIENT', m, sy);
    doc.setDrawColor(...C.SLATE_300);
    doc.line(W - m - 45, sy - 3, W - m, sy - 3);
    lbl(doc, 'Authorized Signatory', W - m - 22.5, sy + 4, { align: 'center' });
    doc.setFontSize(7);
    doc.setFont('CONSOLA', 'normal');
    doc.setTextColor(...C.SLATE_600);
    doc.text(`For ${company.name || ''}`, W - m - 22.5, sy + 8.5, { align: 'center' });
};

// ════════════════════════════════════════════════════════════════════════════
// MODERN  —  matches React 'modern' template
// ════════════════════════════════════════════════════════════════════════════
const drawModern = (doc, data, company, visibility) => {
    const W = doc.internal.pageSize.getWidth();
    const H = doc.internal.pageSize.getHeight();
    const m = 15;
    const cw = W - m * 2;
    let y = 0;

    // Top accent
    doc.setFillColor(...C.SLATE_900);
    doc.rect(0, 0, W, 1.8, 'F');

    // ── Header ──────────────────────────────────────────────────────────────
    y = 8;

    if (visibility.logo) {
        logoBox(doc, company, m, y, 10);
        y += 15;
    }

    doc.setFont('RobotoSlab-Bold', 'bold');
    doc.setFontSize(11);
    doc.setTextColor(...C.SLATE_900);
    doc.text(company.name || '', m, y);

    let leftBottom = y;
    if (visibility.businessDetails) {
        if (company.address) {
            leftBottom += 4.5;
            doc.setFont('CONSOLA', 'normal');
            doc.setFontSize(7);
            doc.setTextColor(...C.SLATE_500);
            const al = doc.splitTextToSize(company.address, 75);
            doc.text(al, m, leftBottom);
            leftBottom += al.length * 3.5;
        }
        if (company.gstin) {
            doc.setFontSize(6.5);
            doc.setFont('CONSOLA', 'normal');
            doc.setTextColor(...C.SLATE_400);
            doc.text(`GSTIN · ${company.gstin}`, m, leftBottom);
            leftBottom += 3.5;
        }
        if (company.mobile) {
            doc.setFontSize(7);
            doc.setFont('CONSOLA', 'normal');
            doc.setTextColor(...C.SLATE_400);
            doc.text(company.mobile, m, leftBottom);
            leftBottom += 3;
        }
    }

    // Right: "Invoice" + meta
    let ry = visibility.logo ? 21 : 8;
    doc.setFont('RobotoSlab-Bold', 'bold');
    doc.setFontSize(22);
    doc.setTextColor(...C.SLATE_900);
    doc.text('Invoice', W - m, ry, { align: 'right' });

    ry += 5;
    doc.setFontSize(7.5);
    doc.setFont('CONSOLA', 'normal');
    doc.setTextColor(...C.SLATE_400);
    doc.text(`#${data.invoice_number}`, W - m, ry, { align: 'right' });

    ry += 7;
    lbl(doc, 'Issue Date', W - m, ry, { align: 'right' });
    ry += 3.5;
    doc.setFont('CONSOLA', 'normal');
    doc.setFontSize(8);
    doc.setTextColor(...C.SLATE_700);
    doc.text(formatDate(data.date), W - m, ry, { align: 'right' });

    ry += 5;
    lbl(doc, 'Due Date', W - m, ry, { align: 'right' });
    ry += 3.5;
    doc.setFont('CONSOLA', 'normal');
    doc.setFontSize(8);
    doc.setTextColor(...C.SLATE_700);
    doc.text(formatDate(data.due_date), W - m, ry, { align: 'right' });

    // ── Amount Banner ────────────────────────────────────────────────────────
    y = Math.max(leftBottom + 6, ry + 6);
    const bannerH = 20;

    doc.setFillColor(...C.SLATE_50);
    doc.setDrawColor(...C.SLATE_100);
    doc.setLineWidth(0.15);
    doc.roundedRect(m, y, cw, bannerH, 2.5, 2.5, 'FD');

    lbl(doc, 'Amount Due', m + 7, y + 7);
    doc.setFont("CONSOLA", "normal");
    doc.setFontSize(16);
    doc.setTextColor(...C.SLATE_900);
    doc.text(`₹${formatCurrency(data.grand_total)}`, m + 7, y + 15.5);

    // Unpaid badge
    doc.setFillColor(...C.AMBER_50);
    doc.setDrawColor(...C.AMBER_200);
    doc.setLineWidth(0.15);
    doc.roundedRect(W - m - 20, y + 6.5, 13, 6.5, 1.5, 1.5, 'FD');
    doc.setFontSize(6);
    doc.setFont('RobotoSlab-Bold', 'bold');
    doc.setTextColor(...C.AMBER_700);
    doc.text('Unpaid', W - m - 13.5, y + 10.8, { align: 'center' });

    y += bannerH + 8;

    // ── Billed To ────────────────────────────────────────────────────────────
    lbl(doc, 'Billed To', m, y);
    y += 4;
    doc.setFont('RobotoSlab-Bold', 'bold');
    doc.setFontSize(10);
    doc.setTextColor(...C.SLATE_900);
    doc.text(data.customer_name, m, y);
    y += 4.5;

    if (data.address) {
        doc.setFont('CONSOLA', 'normal');
        doc.setFontSize(7.5);
        doc.setTextColor(...C.SLATE_500);
        const al = doc.splitTextToSize(data.address, 90);
        doc.text(al, m, y);
        y += al.length * 3.5;
    }
    if (data.customer_mobile) {
        doc.setFontSize(7);
        doc.setFont('CONSOLA', 'normal');
        doc.setTextColor(...C.SLATE_400);
        doc.text(`Ph: ${data.customer_mobile}`, m, y);
        y += 3.5;
    }
    if (data.gstin) {
        doc.setFontSize(6.5);
        doc.setFont('CONSOLA', 'normal');
        doc.setTextColor(...C.SLATE_400);
        doc.text(`GSTIN · ${data.gstin}`, m, y);
        y += 3.5;
    }
    y += 7;

    // ── Items Table ──────────────────────────────────────────────────────────
    autoTable(doc, {
        startY: y,
        margin: { left: m, right: m },
        head: [['Description', 'HSN', 'Qty', 'Rate', 'Amount']],
        body: itemRows(data.items),
        ...itemTableStyles(),
    });

    y = doc.lastAutoTable.finalY + 6;

    // ── Totals ───────────────────────────────────────────────────────────────
    const totalsEndX = W - m;
    const totalsStartX = totalsEndX - 65;
    y = drawTotals(doc, data, visibility, totalsStartX, totalsEndX, y);

    y += 10;
    if (visibility.taxSummary) {
        y = drawHsnTable(doc, data, m, y, W);
        y += 8;
    }
    y = drawAmountInWords(doc, data, m, y, W - m * 2);

    // ── Footer ───────────────────────────────────────────────────────────────
    const footerY = Math.max(y + 14, H - 74);
    doc.setDrawColor(...C.SLATE_100);
    doc.setLineWidth(0.1);
    doc.line(m, footerY, W - m, footerY);
    drawFooterBlocks(doc, data, company, visibility, m, W, footerY + 8, 2);

    if (visibility.signature !== false) drawSignature(doc, company, W, m, H);
};

// ════════════════════════════════════════════════════════════════════════════
// PROFESSIONAL  —  matches React 'professional' template
// ════════════════════════════════════════════════════════════════════════════
const drawProfessional = (doc, data, company, visibility) => {
    const W = doc.internal.pageSize.getWidth();
    const H = doc.internal.pageSize.getHeight();
    const m = 15;
    const cw = W - m * 2;

    // ── Dark header ──────────────────────────────────────────────────────────
    const headerH = 54;
    doc.setFillColor(...C.SLATE_900);
    doc.rect(0, 0, W, headerH, 'F');

    // "Invoice" big left
    doc.setFont('RobotoSlab-Bold', 'bold');
    doc.setFontSize(28);
    doc.setTextColor(...C.ON_DARK_FULL);
    doc.text('Invoice', m, 28);

    doc.setFontSize(7.5);
    doc.setFont('CONSOLAB', 'bold');
    doc.setTextColor(...C.ON_DARK_40);
    doc.text(`#${data.invoice_number}`, m, 35);

    doc.setFontSize(6.5);
    doc.setFont('CONSOLA', 'normal');
    doc.setTextColor(...C.ON_DARK_30);
    doc.text(formatDate(data.date).toUpperCase(), m, 40);

    // Logo + company (right)
    if (visibility.logo) logoBox(doc, company, W - m - 10, 12, 10, true);

    doc.setFont('RobotoSlab-Bold', 'bold');
    doc.setFontSize(12);
    doc.setTextColor(...C.ON_DARK_FULL);
    doc.text(company.name || '', W - m, 30, { align: 'right' });

    if (visibility.businessDetails && company.mobile) {
        doc.setFontSize(7);
        doc.setFont('RobotoSlab-Regular', 'normal');
        doc.setTextColor(...C.ON_DARK_40);
        doc.text(company.mobile, W - m, 36, { align: 'right' });
    }

    // ── Floating card (overlaps header) ──────────────────────────────────────
    const cardY = headerH - 8;
    const cardH = 22;
    const cardPad = 7;

    // Subtle shadow
    doc.setFillColor(210, 218, 228);
    doc.roundedRect(m + 0.6, cardY + 0.8, cw, cardH, 2.5, 2.5, 'F');
    // Card
    doc.setFillColor(...C.WHITE);
    doc.setDrawColor(...C.SLATE_200);
    doc.setLineWidth(0.12);
    doc.roundedRect(m, cardY, cw, cardH, 2.5, 2.5, 'FD');

    lbl(doc, 'Total Receivable', m + cardPad, cardY + 7);
    doc.setFont('CONSOLAB', 'bold');
    doc.setFontSize(17);
    doc.setTextColor(...C.SLATE_900);
    doc.text(`₹${formatCurrency(data.grand_total)}`, m + cardPad, cardY + 16);

    lbl(doc, 'Due Date', W - m - cardPad, cardY + 7, { align: 'right' });
    doc.setFont('CONSOLA', 'normal');
    doc.setFontSize(8.5);
    doc.setTextColor(...C.SLATE_700);
    doc.text(formatDate(data.due_date), W - m - cardPad, cardY + 14.5, { align: 'right' });

    let y = cardY + cardH + 10;

    // ── Bill To / From ───────────────────────────────────────────────────────
    const colW = cw / 2;
    const rightX = m + colW + 6;

    lbl(doc, 'Bill To', m, y);
    y += 5;
    doc.setFont('RobotoSlab-Bold', 'bold');
    doc.setFontSize(10);
    doc.setTextColor(...C.SLATE_900);
    doc.text(data.customer_name, m, y);
    y += 5;
    let leftEnd = y;
    if (data.address) {
        doc.setFont('RobotoSlab-Regular', 'normal');
        doc.setFontSize(7.5);
        doc.setTextColor(...C.SLATE_500);
        const al = doc.splitTextToSize(data.address, colW - 8);
        doc.text(al, m, leftEnd);
        leftEnd += al.length * 3.5;
    }
    if (data.gstin) {
        doc.setFontSize(6.5);
        doc.setFont('CONSOLA', 'normal');
        doc.setTextColor(...C.SLATE_400);
        doc.text(`GSTIN · ${data.gstin}`, m, leftEnd);
        leftEnd += 3.5;
    }

    let rightEnd = cardY + cardH + 10;
    if (visibility.businessDetails) {
        lbl(doc, 'From', rightX, rightEnd);
        rightEnd += 5;
        doc.setFont('RobotoSlab-Bold', 'bold');
        doc.setFontSize(10);
        doc.setTextColor(...C.SLATE_900);
        doc.text(company.name || '', rightX, rightEnd);
        rightEnd += 5;
        if (company.address) {
            doc.setFont('RobotoSlab-Regular', 'normal');
            doc.setFontSize(7.5);
            doc.setTextColor(...C.SLATE_500);
            const cl = doc.splitTextToSize(company.address, colW - 8);
            doc.text(cl, rightX, rightEnd);
            rightEnd += cl.length * 3.5;
        }
        if (company.gstin) {
            doc.setFontSize(6.5);
            doc.setFont('courier', 'normal');
            doc.setTextColor(...C.SLATE_400);
            doc.text(`GSTIN · ${company.gstin}`, rightX, rightEnd);
            rightEnd += 3.5;
        }
    }

    y = Math.max(leftEnd, rightEnd) + 10;

    // ── Items Table ──────────────────────────────────────────────────────────
    autoTable(doc, {
        startY: y,
        margin: { left: m, right: m },
        head: [['Description', 'HSN', 'Qty', 'Rate', 'Amount']],
        body: itemRows(data.items),
        ...itemTableStyles(),
    });

    y = doc.lastAutoTable.finalY + 8;

    // ── Totals in a rounded box ──────────────────────────────────────────────
    const tboxW = 72;
    const tboxPad = 5;
    const tboxLines = visibility.taxSummary ? 3 : 2; // subtotal [+tax] + total
    const tboxH = tboxLines * 5 + 5 + 10 + tboxPad * 2; // approx
    const tboxX = W - m - tboxW;
    const tboxY = y;

    doc.setFillColor(...C.SLATE_50);
    doc.setDrawColor(...C.SLATE_100);
    doc.setLineWidth(0.15);
    doc.roundedRect(tboxX, tboxY, tboxW, tboxH, 2, 2, 'FD');

    drawTotals(doc, data, visibility, tboxX + tboxPad, tboxX + tboxW - tboxPad, tboxY + tboxPad + 2);
    y = tboxY + tboxH + 5;

    if (visibility.taxSummary) {
        y = drawHsnTable(doc, data, m, y, W);
        y += 8;
    }
    y = drawAmountInWords(doc, data, m, y, W - m * 2);
    y += 10;

    // ── Footer ───────────────────────────────────────────────────────────────
    const footerY = Math.max(y + 4, H - 72);
    doc.setDrawColor(...C.SLATE_100);
    doc.setLineWidth(0.1);
    doc.line(m, footerY, W - m, footerY);
    drawFooterBlocks(doc, data, company, visibility, m, W, footerY + 8, 2);

    if (visibility.signature !== false) drawSignature(doc, company, W, m, H);
};

// ════════════════════════════════════════════════════════════════════════════
// CLASSIC  —  matches React 'classic' template
// ════════════════════════════════════════════════════════════════════════════
const drawClassic = (doc, data, company, visibility) => {
    const W = doc.internal.pageSize.getWidth();
    const H = doc.internal.pageSize.getHeight();
    const m = 15;
    const cw = W - m * 2;
    let y = 0;

    // Top rule
    doc.setFillColor(...C.SLATE_900);
    doc.rect(0, 0, W, 1, 'F');

    // ── Header ──────────────────────────────────────────────────────────────
    y = 8;
    if (visibility.logo) {
        logoBox(doc, company, m, y, 10);
        y += 15;
    }

    doc.setFont('RobotoSlab-Bold', 'bold');
    doc.setFontSize(14);
    doc.setTextColor(...C.SLATE_900);
    doc.text(company.name || '', m, y);

    if (visibility.businessDetails) {
        if (company.address) {
            y += 4.5;
            doc.setFont('CONSOLA', 'normal');
            doc.setFontSize(7);
            doc.setTextColor(...C.SLATE_500);
            const al = doc.splitTextToSize(company.address, 75);
            doc.text(al, m, y);
            y += al.length * 3.5;
        }
        if (company.gstin) {
            doc.setFontSize(6.5);
            doc.setFont('CONSOLA', 'normal');
            doc.setTextColor(...C.SLATE_400);
            doc.text(`GSTIN · ${company.gstin}`, m, y);
            y += 3.5;
        }
    }

    // Right: "TAX INVOICE" label + number
    const headerRightBase = visibility.logo ? 21 : 8;
    doc.setFontSize(6.5);
    doc.setFont('RobotoSlab-Bold', 'bold');
    doc.setTextColor(...C.SLATE_400);
    // letter-spacing simulation: space out the characters
    doc.text('TAX  INVOICE', W - m, headerRightBase, { align: 'right' });

    doc.setFontSize(18);
    doc.setFont('CONSOLAB', 'bold');
    doc.setTextColor(...C.SLATE_900);
    doc.text(`#${data.invoice_number}`, W - m, headerRightBase + 9, { align: 'right' });

    // Bottom border
    y = Math.max(y + 4, headerRightBase + 18);
    doc.setDrawColor(...C.SLATE_200);
    doc.setLineWidth(0.1);
    doc.line(m, y, W - m, y);
    y += 8;

    // ── Info Row: 2/3 Client + 1/3 Meta ─────────────────────────────────────
    const clientW = cw * 0.62;
    const metaX = m + clientW + 8;
    // const metaW = cw - clientW - 8;

    lbl(doc, 'Client', m, y);
    y += 5;
    doc.setFont('RobotoSlab-Bold', 'bold');
    doc.setFontSize(14);
    doc.setTextColor(...C.SLATE_900);
    doc.text(data.customer_name, m, y);
    y += 5;

    let leftEnd = y;
    if (data.address) {
        doc.setFont('CONSOLA', 'normal');
        doc.setFontSize(7.5);
        doc.setTextColor(...C.SLATE_500);
        const al = doc.splitTextToSize(data.address || 'Address not provided', clientW - 8);
        doc.text(al, m, leftEnd);
        leftEnd += al.length * 3.5;
    }
    if (data.customer_mobile) {
        doc.setFontSize(7);
        doc.setFont('CONSOLA', 'normal');
        doc.setTextColor(...C.SLATE_400);
        doc.text(`Ph: ${data.customer_mobile}`, m, leftEnd);
        leftEnd += 3.5;
    }
    if (data.gstin) {
        doc.setFontSize(6.5);
        doc.setFont('CONSOLA', 'normal');
        doc.setTextColor(...C.SLATE_400);
        doc.text(`GSTIN · ${data.gstin}`, m, leftEnd);
        leftEnd += 4;
    }

    // Vertical divider
    const divTop = y - 18;
    doc.setDrawColor(...C.SLATE_100);
    doc.line(metaX - 4, divTop, metaX - 4, leftEnd + 5);

    // Meta column
    let ry = divTop + 5;
    [
        ['Issue Date', formatDate(data.date), 9],
        ['Due Date', formatDate(data.due_date), 9],
    ].forEach(([label, val, fs]) => {
        lbl(doc, label, metaX, ry);
        ry += 4;
        doc.setFont('CONSOLA', 'normal');
        doc.setFontSize(fs);
        doc.setTextColor(...C.SLATE_800);
        doc.text(val, metaX, ry);
        ry += 7;
    });

    lbl(doc, 'Invoice Amount', metaX, ry);
    ry += 4;
    doc.setFont('CONSOLAB', 'bold');
    doc.setFontSize(14);
    doc.setTextColor(...C.SLATE_900);
    doc.text(`₹${formatCurrency(data.grand_total)}`, metaX, ry + 1);
    ry += 5;

    y = Math.max(leftEnd, ry) + 8;

    // ── Items Table ──────────────────────────────────────────────────────────
    autoTable(doc, {
        startY: y,
        margin: { left: m, right: m },
        head: [['Description', 'HSN', 'Qty', 'Rate', 'GST', 'Amount']],
        body: data.items.map(i => [
            i.name,
            i.hsn || '—',
            `${i.qty}`,
            formatCurrency(i.price),
            `${i.gst || 0}%`,
            formatCurrency(i.price-i.total),
        ]),
        theme: 'plain',
        headStyles: {
            fillColor: C.SLATE_900,
            textColor: C.WHITE,
            fontSize: 7,
            fontStyle: 'bold',
            cellPadding: 3.5,
        },
        styles: {
            fontSize: 8,
            cellPadding: 3.5,
            lineColor: C.SLATE_100,
            lineWidth: { bottom: 0.1 },
        },
        columnStyles: {
            0: { cellWidth: 'auto' },
            1: { halign: 'center', cellWidth: 18, font: 'CONSOLA' },
            2: { halign: 'center', cellWidth: 18, font: 'CONSOLA' },
            3: { halign: 'right', cellWidth: 26, font: 'CONSOLA' },
            4: { halign: 'center', cellWidth: 18, font: 'CONSOLA' },
            5: { halign: 'right', fontStyle: 'bold', cellWidth: 28, font: 'CONSOLAB' },
        },
    });

    y = doc.lastAutoTable.finalY + 6;

    // ── Totals ───────────────────────────────────────────────────────────────
    const totalsStartX = W - m - 65;
    // border-t-2 border-slate-900
    doc.setDrawColor(...C.SLATE_900);
    doc.setLineWidth(0.8);
    doc.line(totalsStartX, y, W - m, y);
    doc.setLineWidth(0.1);
    y += 5;

    y = drawTotals(doc, data, visibility, totalsStartX, W - m, y);

    y += 10;
    if (visibility.taxSummary) {
        y = drawHsnTable(doc, data, m, y, W);
        y += 8;
    }
    y = drawAmountInWords(doc, data, m, y, cw);

    // ── Footer: 3 cols ───────────────────────────────────────────────────────
    const colW3 = cw / 3;
    const footerY = Math.max(y + 12, H - 72);

    doc.setDrawColor(...C.SLATE_200);
    doc.setLineWidth(0.1);
    doc.line(m, footerY, W - m, footerY);

    let by = footerY + 8;
    if (visibility.bankDetails !== false) {
        const bank = company.bank_details || {};
        lbl(doc, 'Bank Details', m, by);
        by += 5;
        [['Bank', bank.bank_name || '—', false], ['A/C', bank.account_number || '—', true], ['IFSC', bank.ifsc || '—', true]].forEach(([l, v, mono]) => {
            doc.setFontSize(7);
            doc.setFont('RobotoSlab-Regular', 'normal');
            doc.setTextColor(...C.SLATE_400);
            doc.text(l, m, by);
            doc.setFont(mono ? 'courier' : 'RobotoSlab-Regular', 'normal');
            doc.setTextColor(...C.SLATE_700);
            doc.text(v, m + 12, by);
            by += 4;
        });
    }

    if (visibility.terms && data.terms) {
        const tx = m + colW3 + 4;
        let ty = footerY + 8;
        lbl(doc, 'Terms & Conditions', tx, ty);
        ty += 5;
        doc.setFont('RobotoSlab-Regular', 'normal');
        doc.setFontSize(7);
        doc.setTextColor(...C.SLATE_500);
        const tl = doc.splitTextToSize(data.terms, colW3 + 4);
        doc.text(tl, tx, ty);
    }

    if (visibility.signature !== false) {
        const sx = m + colW3 * 2 + 4;
        let sy = footerY + 18;
        doc.setDrawColor(...C.SLATE_300);
        doc.setLineWidth(0.15);
        doc.line(sx, sy, W - m, sy);
        sy += 4;
        lbl(doc, 'Authorized Signatory', (sx + W - m) / 2, sy, { align: 'center' });
        sy += 3.5;
        doc.setFont('RobotoSlab-Regular', 'normal');
        doc.setFontSize(7);
        doc.setTextColor(...C.SLATE_600);
        doc.text(`For ${company.name || ''}`, (sx + W - m) / 2, sy, { align: 'center' });
    }

    doc.setFontSize(6);
    doc.setFont('RobotoSlab-Regular', 'normal');
    doc.setTextColor(...C.SLATE_300);
    doc.text('ORIGINAL FOR RECIPIENT · SYSTEM GENERATED', m, H - 10);
};

// ════════════════════════════════════════════════════════════════════════════
// TALLY  —  matches React 'tally' template (modern, not legacy ERP layout)
// ════════════════════════════════════════════════════════════════════════════
const drawTally = (doc, data, company, visibility) => {
    const W = doc.internal.pageSize.getWidth();
    const H = doc.internal.pageSize.getHeight();
    const m = 15;
    const cw = W - m * 2;

    // ── Centered header (slate-50 bg) ─────────────────────────────────────────
    const hdrH = visibility.businessDetails ? 28 : 20;
    doc.setFillColor(...C.SLATE_50);
    doc.rect(0, 0, W, hdrH, 'F');
    doc.setDrawColor(...C.SLATE_200);
    doc.setLineWidth(0.1);
    doc.line(0, hdrH, W, hdrH);

    doc.setFont('RobotoSlab-Bold', 'bold');
    doc.setFontSize(13);
    doc.setTextColor(...C.SLATE_900);
    doc.text(company.name || '', W / 2, 10, { align: 'center' });

    if (visibility.businessDetails) {
        doc.setFont('RobotoSlab-Regular', 'normal');
        doc.setFontSize(6.5);
        doc.setTextColor(...C.SLATE_400);
        const compInfo = [company.address, company.gstin ? `GSTIN: ${company.gstin}` : ''].filter(Boolean).join('  ·  ');
        doc.text(compInfo, W / 2, 16, { align: 'center' });
    }

    // "Tax Invoice" sub-label
    doc.setFontSize(6.5);
    doc.setFont('RobotoSlab-Bold', 'bold');
    doc.setTextColor(...C.SLATE_400);
    doc.text('TAX  INVOICE', W / 2, hdrH - 3, { align: 'center' });

    // ── Two-column row: Billing | Dark Meta Panel ─────────────────────────────
    const panelW = 55;
    const panelX = W - panelW;
    const rowH = 50;
    const rowY = hdrH;

    // Left billing section
    doc.setFillColor(...C.WHITE);
    doc.rect(0, rowY, panelX, rowH, 'F');
    doc.setDrawColor(...C.SLATE_200);
    doc.setLineWidth(0.1);
    doc.line(0, rowY + rowH, W, rowY + rowH);

    let ly = rowY + 8;
    lbl(doc, 'Billing Entity', m, ly);
    ly += 5;
    doc.setFont('RobotoSlab-Bold', 'bold');
    doc.setFontSize(11);
    doc.setTextColor(...C.SLATE_900);
    doc.text(data.customer_name, m, ly);
    ly += 5;
    if (data.address) {
        doc.setFont('RobotoSlab-Regular', 'normal');
        doc.setFontSize(7.5);
        doc.setTextColor(...C.SLATE_500);
        const al = doc.splitTextToSize(data.address, panelX - m - 8);
        doc.text(al, m, ly);
        ly += al.length * 3.5;
    }
    if (data.gstin) {
        doc.setFontSize(6.5);
        doc.setFont('CONSOLA', 'normal');
        doc.setTextColor(...C.SLATE_400);
        doc.text(`GSTIN · ${data.gstin}`, m, ly);
        ly += 3.5;
    }
    if (data.customer_mobile) {
        doc.setFontSize(6.5);
        doc.setFont('CONSOLA', 'normal');
        doc.setTextColor(...C.SLATE_400);
        doc.text(`Mobile · ${data.customer_mobile}`, m, ly);
        ly += 3.5;
    }

    // Dark right panel (slate-900)
    doc.setFillColor(...C.SLATE_900);
    doc.rect(panelX, rowY, panelW, rowH, 'F');

    const px = panelX + 7;
    let py = rowY + 8;

    [
        ['Invoice No', data.invoice_number, 'CONSOLAB', 9],
        ['Date', formatDate(data.date), 'CONSOLA', 8],
        ['Due', formatDate(data.due_date), 'CONSOLA', 8],
    ].forEach(([labelText, val, fontFam, fs]) => {
        doc.setFontSize(6.5);
        doc.setFont('RobotoSlab-Bold', 'bold');
        doc.setTextColor(...C.ON_DARK_40);
        doc.text(labelText.toUpperCase(), px, py);
        py += 3.5;
        doc.setFont(fontFam, fontFam === 'CONSOLAB' ? 'bold' : 'normal');
        doc.setFontSize(fs);
        doc.setTextColor(...C.ON_DARK_FULL);
        doc.text(val, px, py);
        py += 5;
    });

    // Payable amount (bottom of panel)
    const payY = rowY + rowH - 13;
    doc.setDrawColor(50, 60, 80);
    doc.setLineWidth(0.15);
    doc.line(px, payY - 2, W - 3, payY - 2);
    doc.setFontSize(6.5);
    doc.setFont('RobotoSlab-Bold', 'bold');
    doc.setTextColor(...C.ON_DARK_40);
    doc.text('PAYABLE', px, payY + 2);
    doc.setFont('CONSOLAB', 'bold');
    doc.setFontSize(12);
    doc.setTextColor(...C.ON_DARK_FULL);
    doc.text(`₹${formatCurrency(data.grand_total)}`, px, payY + 9);

    let y = rowY + rowH + 8;

    // ── Items Table ──────────────────────────────────────────────────────────
    autoTable(doc, {
        startY: y,
        margin: { left: m, right: m },
        head: [['Description', 'HSN', 'Qty', 'Rate', 'Amount']],
        body: itemRows(data.items),
        ...itemTableStyles(),
    });

    y = doc.lastAutoTable.finalY + 6;

    // ── Totals in a slate-50 rounded box ─────────────────────────────────────
    const tboxW = 65;
    const tboxPad = 5;
    const tboxH = (visibility.taxSummary ? 3 : 2) * 5 + 13 + tboxPad * 2;
    const tboxX = W - m - tboxW;

    doc.setFillColor(...C.SLATE_50);
    doc.setDrawColor(...C.SLATE_100);
    doc.setLineWidth(0.15);
    doc.roundedRect(tboxX, y, tboxW, tboxH, 2, 2, 'FD');

    drawTotals(doc, data, visibility, tboxX + tboxPad, tboxX + tboxW - tboxPad, y + tboxPad + 2);
    y += tboxH + 5;

    if (visibility.taxSummary) {
        y = drawHsnTable(doc, data, m, y, W);
        y += 8;
    }
    y = drawAmountInWords(doc, data, m, y, cw);
    y += 10;

    // ── Footer: 3 cols ───────────────────────────────────────────────────────
    const colW3 = cw / 3;
    const footerY = Math.max(y + 4, H - 68);

    doc.setDrawColor(...C.SLATE_200);
    doc.setLineWidth(0.1);
    doc.line(m, footerY, W - m, footerY);

    let by = footerY + 8;
    if (visibility.bankDetails !== false) {
        const bank = company.bank_details || {};
        lbl(doc, 'Bank Details', m, by);
        by += 5;
        [
            ['Holder', bank.account_holder || '—', false],
            ['Bank', bank.bank_name || '—', false], 
            ['A/C', bank.account_number || '—', true], 
            ['IFSC', bank.ifsc || '—', true]
        ].forEach(([l, v, mono]) => {
            doc.setFontSize(7);
            doc.setFont('RobotoSlab-Regular', 'normal');
            doc.setTextColor(...C.SLATE_400);
            doc.text(l, m, by);
            doc.setFont(mono ? 'CONSOLA' : 'RobotoSlab-Regular', 'normal');
            doc.setTextColor(...C.SLATE_700);
            doc.text(v, m + 12, by);
            by += 4;
        });
    }

    if (visibility.terms && data.terms) {
        const tx = m + colW3 + 4;
        let ty = footerY + 8;
        lbl(doc, 'Declaration', tx, ty);
        ty += 5;
        doc.setFont('helvetica', 'italic');
        doc.setFontSize(7);
        doc.setTextColor(...C.SLATE_500);
        const tl = doc.splitTextToSize(data.terms, colW3 + 4);
        doc.text(tl, tx, ty);
    }

    if (visibility.signature !== false) {
        const sx = m + colW3 * 2 + 4;
        let sy = footerY + 18;
        doc.setDrawColor(...C.SLATE_300);
        doc.setLineWidth(0.15);
        doc.line(sx, sy, W - m, sy);
        sy += 4;
        lbl(doc, 'Authorized Signatory', (sx + W - m) / 2, sy, { align: 'center' });
        sy += 3.5;
        doc.setFont('RobotoSlab-Regular', 'normal');
        doc.setFontSize(7);
        doc.setTextColor(...C.SLATE_600);
        doc.text(`For ${company.name || ''}`, (sx + W - m) / 2, sy, { align: 'center' });
    }

    doc.setFontSize(6.5);
    doc.setFont('RobotoSlab-Regular', 'normal');
    doc.setTextColor(...C.SLATE_300);
    doc.text('COMPUTER GENERATED RECORD · NO PHYSICAL SIGNATURE REQUIRED', W / 2, H - 10, { align: 'center' });
};

// ════════════════════════════════════════════════════════════════════════════
// THERMAL  —  matches React 'thermal' template
// ════════════════════════════════════════════════════════════════════════════
const drawThermal = (doc, data, company, visibility) => {
    const W = doc.internal.pageSize.getWidth();  // 80mm custom
    const m = 5;
    const cw = W - m * 2;
    let y = 8;

    // Background
    doc.setFillColor(250, 250, 250);
    doc.rect(0, 0, W, doc.internal.pageSize.getHeight(), 'F');

    // ── Header ──────────────────────────────────────────────────────────────
    if (visibility.logo) {
        logoBox(doc, company, W / 2 - 4, y, 8);
        y += 11;
    }

    doc.setFont('RobotoSlab-Bold', 'bold');
    doc.setFontSize(11);
    doc.setTextColor(...C.SLATE_900);
    doc.text(company.name || '', W / 2, y, { align: 'center' });
    y += 4.5;

    if (visibility.businessDetails) {
        doc.setFont('RobotoSlab-Regular', 'normal');
        doc.setFontSize(6.5);
        doc.setTextColor(...C.SLATE_400);
        const al = doc.splitTextToSize(company.address || '', cw - 4);
        doc.text(al, W / 2, y, { align: 'center' });
        y += al.length * 3.2;
        if (company.gstin) {
            doc.text(`GSTIN: ${company.gstin}`, W / 2, y, { align: 'center' });
            y += 3.5;
        }
    }

    doc.setFontSize(6.5);
    doc.setFont('RobotoSlab-Bold', 'bold');
    doc.setTextColor(...C.SLATE_500);
    doc.text('TAX INVOICE', W / 2, y, { align: 'center' });
    y += 4;

    // Dashed divider
    doc.setDrawColor(...C.SLATE_300);
    doc.setLineWidth(0.1);
    doc.setLineDashPattern([1, 1], 0);
    doc.line(m, y, W - m, y);
    doc.setLineDashPattern([], 0);
    y += 5;

    // ── Meta ────────────────────────────────────────────────────────────────
    [['Invoice', data.invoice_number], ['Date', formatDate(data.date)], ['Due', formatDate(data.due_date)]].forEach(([l, v]) => {
        doc.setFont('RobotoSlab-Regular', 'normal');
        doc.setFontSize(7);
        doc.setTextColor(...C.SLATE_400);
        doc.text(l, m, y);
        doc.setFont(l === 'Invoice' ? 'CONSOLAB' : 'CONSOLA', 'bold');
        doc.setTextColor(...C.SLATE_700);
        doc.text(v, W - m, y, { align: 'right' });
        y += 4;
    });

    // Dashed divider
    doc.setLineDashPattern([1, 1], 0);
    doc.line(m, y, W - m, y);
    doc.setLineDashPattern([], 0);
    y += 5;

    // ── Customer ─────────────────────────────────────────────────────────────
    doc.setFontSize(6.5);
    doc.setFont('RobotoSlab-Bold', 'bold');
    doc.setTextColor(...C.SLATE_400);
    doc.text('BILLED TO', m, y);
    y += 3.5;
    doc.setFont('RobotoSlab-Bold', 'bold');
    doc.setFontSize(8);
    doc.setTextColor(...C.SLATE_800);
    doc.text(data.customer_name, m, y);
    y += 3.5;
    if (data.address) {
        doc.setFont('RobotoSlab-Regular', 'normal');
        doc.setFontSize(6.5);
        doc.setTextColor(...C.SLATE_400);
        const al = doc.splitTextToSize(data.address, cw);
        doc.text(al, m, y);
        y += al.length * 3;
    }
    y += 2;
    doc.setLineDashPattern([1, 1], 0);
    doc.line(m, y, W - m, y);
    doc.setLineDashPattern([], 0);
    y += 5;

    // ── Items ────────────────────────────────────────────────────────────────
    // Header row
    doc.setFontSize(6.5);
    doc.setFont('RobotoSlab-Bold', 'bold');
    doc.setTextColor(...C.SLATE_400);
    doc.text('Item', m, y);
    doc.text('Qty', W / 2, y, { align: 'center' });
    doc.text('Total', W - m, y, { align: 'right' });
    y += 3;
    doc.setDrawColor(...C.SLATE_200);
    doc.setLineWidth(0.1);
    doc.line(m, y, W - m, y);
    y += 4;

    data.items.forEach(item => {
        doc.setFont('RobotoSlab-Bold', 'bold');
        doc.setFontSize(7.5);
        doc.setTextColor(...C.SLATE_800);
        // Name + HSN
        const itemName = item.hsn_code ? `${item.name} (${item.hsn_code})` : item.name;
        doc.text(itemName, m, y);
        doc.setFont('CONSOLAB', 'bold');
        doc.text(`₹${formatCurrency(item.total)}`, W - m, y, { align: 'right' });
        y += 3.5;

        doc.setFont('CONSOLA', 'normal');
        doc.setFontSize(6.5);
        doc.setTextColor(...C.SLATE_400);
        doc.text(`${formatCurrency(item.price)} × ${item.qty} ${item.unit || ''}`, m, y);
        doc.text(`GST: ${item.gst_rate}%`, W / 2, y, { align: 'center' });
        
        y += 4.5;
        doc.setLineDashPattern([0.5, 0.8], 0);
        doc.setDrawColor(...C.SLATE_200);
        doc.line(m, y, W - m, y);
        doc.setLineDashPattern([], 0);
        y += 3.5;
    });

    // ── Totals ────────────────────────────────────────────────────────────────
    y += 2;
    const totals = [
        ['Subtotal', data.subtotal],
    ];
    if (visibility.taxSummary) {
        if (data.total_igst > 0) totals.push(['IGST', data.total_igst]);
        else {
            if (data.total_cgst > 0) totals.push(['CGST', data.total_cgst]);
            if (data.total_sgst > 0) totals.push(['SGST', data.total_sgst]);
        }
        if (data.tax_amount > 0 && totals.length === 1) totals.push(['Tax', data.tax_amount]);
    }

    totals.forEach(([l, v]) => {
        doc.setFont('RobotoSlab-Regular', 'normal');
        doc.setFontSize(7);
        doc.setTextColor(...C.SLATE_400);
        doc.text(l, m, y);
        doc.setFont('CONSOLA', 'normal');
        doc.setTextColor(...C.SLATE_700);
        doc.text(`₹${formatCurrency(v)}`, W - m, y, { align: 'right' });
        y += 4;
    });

    // Grand total row
    doc.setFont('RobotoSlab-Bold', 'bold');
    doc.setFontSize(9);
    doc.setTextColor(...C.SLATE_900);
    doc.setDrawColor(...C.SLATE_300);
    doc.line(m, y - 1, W - m, y - 1);
    y += 3;
    doc.text('TOTAL DUE', m, y);
    doc.setFont('CONSOLAB', 'bold');
    doc.text(`₹${formatCurrency(data.grand_total)}`, W - m, y, { align: 'right' });
    y += 6;

    // Amount in words (compact)
    if (data.amount_in_words) {
        doc.setFont('RobotoSlab-Regular', 'normal');
        doc.setFontSize(6.5);
        doc.setTextColor(...C.SLATE_500);
        const words = doc.splitTextToSize(`Amount in words: ${data.amount_in_words}`, cw);
        doc.text(words, W / 2, y, { align: 'center' });
        y += words.length * 3 + 4;
    }


    // ── Bank ──────────────────────────────────────────────────────────────────
    if (visibility.bankDetails !== false) {
        doc.setLineDashPattern([1, 1], 0);
        doc.line(m, y, W - m, y);
        doc.setLineDashPattern([], 0);
        y += 4;
        const bank = company.bank_details || {};
        doc.setFontSize(6.5);
        doc.setFont('RobotoSlab-Bold', 'bold');
        doc.setTextColor(...C.SLATE_400);
        doc.text('PAYMENT DETAILS', m, y);
        y += 4;
        [['Bank', bank.bank_name || '—'], ['A/C', bank.account_number || '—'], ['IFSC', bank.ifsc || '—']].forEach(([l, v]) => {
            doc.setFont('RobotoSlab-Regular', 'normal');
            doc.setTextColor(...C.SLATE_400);
            doc.text(l, m, y);
            doc.setFont('CONSOLA', 'normal');
            doc.setTextColor(...C.SLATE_700);
            doc.text(v, W - m, y, { align: 'right' });
            y += 3.8;
        });
        y += 2;
    }

    // ── Terms ─────────────────────────────────────────────────────────────────
    if (visibility.terms && data.terms) {
        doc.setLineDashPattern([1, 1], 0);
        doc.line(m, y, W - m, y);
        doc.setLineDashPattern([], 0);
        y += 4;
        doc.setFont('RobotoSlab-Regular', 'normal');
        doc.setFontSize(6.5);
        doc.setTextColor(...C.SLATE_400);
        const tl = doc.splitTextToSize(data.terms, cw);
        doc.text(tl, W / 2, y, { align: 'center' });
        y += tl.length * 3 + 3;
    }

    // ── Footer ────────────────────────────────────────────────────────────────
    doc.setLineDashPattern([1, 1], 0);
    doc.line(m, y, W - m, y);
    doc.setLineDashPattern([], 0);
    y += 6;

    doc.setFont('RobotoSlab-Bold', 'bold');
    doc.setFontSize(8);
    doc.setTextColor(...C.SLATE_700);
    doc.text('Thank You', W / 2, y, { align: 'center' });
    y += 4;
    doc.setFont('RobotoSlab-Regular', 'normal');
    doc.setFontSize(7);
    doc.setTextColor(...C.SLATE_400);
    doc.text('Visit Again', W / 2, y, { align: 'center' });
    y += 4;
    doc.setFontSize(6);
    doc.setTextColor(...C.SLATE_300);
    doc.text('SYSTEM GENERATED', W / 2, y, { align: 'center' });
};

// ════════════════════════════════════════════════════════════════════════════
// DATA NORMALIZATION
// ════════════════════════════════════════════════════════════════════════════
const normalizeInvoiceData = (invoiceData) => {
    const rawItems = invoiceData.items || invoiceData.products || [];
    return {
        ...invoiceData,
        customer_name: invoiceData.customer_name || invoiceData.customerName || invoiceData.customer || 'N/A',
        customer_mobile: invoiceData.customer_mobile || invoiceData.customerMobile || invoiceData.mobile || '',
        invoice_number: invoiceData.invoice_number || invoiceData.invoiceNumber || 'Draft',
        invoice_date: invoiceData.invoice_date || invoiceData.invoiceDate || invoiceData.date || new Date().toISOString(),
        grand_total: parseFloat(invoiceData.grand_total || invoiceData.grandTotal || invoiceData.amount || 0),
        tax_amount: parseFloat(invoiceData.tax_amount || invoiceData.totalGST || invoiceData.taxAmt || 0),
        subtotal: parseFloat(invoiceData.subtotal || invoiceData.totalTaxable || 0),
        total_cgst: parseFloat(invoiceData.total_cgst || invoiceData.totalCGST || 0),
        total_sgst: parseFloat(invoiceData.total_sgst || invoiceData.totalSGST || 0),
        total_igst: parseFloat(invoiceData.total_igst || invoiceData.totalIGST || 0),
        amount_in_words: invoiceData.amount_in_words || invoiceData.amountInWords || '',
        place_of_supply: invoiceData.place_of_supply || invoiceData.placeOfSupply || '',
        due_date: invoiceData.due_date || invoiceData.dueDate || '',
        account_holder: (invoiceData.bank_details && (invoiceData.bank_details.account_holder || invoiceData.bank_details.accountHolder)) || 
                        (invoiceData.account_holder || invoiceData.accountHolder || ''),
        items: rawItems.map(item => ({
            ...item,
            name: item.name || item.product_name || 'Item',
            hsn_code: item.hsn_code || item.hsnCode || item.hsn || '',
            qty: parseFloat(item.qty || item.quantity || 0),
            price: parseFloat(item.price || item.rate || 0),
            total: parseFloat(item.total || item.amount || 0),
            gst_rate: parseFloat(item.gst_rate || item.gst || 0),
            cgst: parseFloat(item.cgst || 0),
            sgst: parseFloat(item.sgst || 0),
            igst: parseFloat(item.igst || 0),
            taxable_amount: parseFloat(item.taxable_amount || item.taxableAmount || 0),
            unit: item.unit || 'NOS',
        })),
    };
};

// ════════════════════════════════════════════════════════════════════════════
// MAIN EXPORT
// ════════════════════════════════════════════════════════════════════════════
export const generateInvoicePDF = async (invoiceData, companyData, templateId = 'modern', visibility = {}) => {
    try {
        const doc = templateId === 'thermal'
            ? new jsPDF({ unit: 'mm', format: [80, 220] })
            : new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });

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

        // Normalize data (handles both camelCase and snake_case inputs)
        const data = normalizeInvoiceData(invoiceData);

        const company = companyData || {};

        switch (templateId) {
            case 'professional': drawProfessional(doc, data, company, cfg); break;
            case 'classic': drawClassic(doc, data, company, cfg); break;
            case 'tally': drawTally(doc, data, company, cfg); break;
            case 'thermal': drawThermal(doc, data, company, cfg); break;
            case 'modern':
            default: drawModern(doc, data, company, cfg); break;
        }

        doc.save(`Invoice_${data.invoice_number}.pdf`);
        return true;
    } catch (error) {
        console.error('PDF generation failed:', error);
        throw error;
    }
};

/**
 * Same as generateInvoicePDF but returns a Blob instead of triggering a download.
 * Used for uploading to Supabase Storage (e.g., for WhatsApp sharing).
 */
export const generateInvoicePDFBlob = async (invoiceData, companyData, templateId = 'modern', visibility = {}) => {
    const doc = templateId === 'thermal'
        ? new jsPDF({ unit: 'mm', format: [80, 220] })
        : new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });

    const defaultVisibility = {
        logo: true, businessDetails: true, taxSummary: true,
        upiQr: false, terms: true, notes: true, bankDetails: true, signature: true,
    };
    const cfg = { ...defaultVisibility, ...visibility };

    const data = normalizeInvoiceData(invoiceData);

    const company = companyData || {};

    switch (templateId) {
        case 'professional': drawProfessional(doc, data, company, cfg); break;
        case 'classic': drawClassic(doc, data, company, cfg); break;
        case 'tally': drawTally(doc, data, company, cfg); break;
        case 'thermal': drawThermal(doc, data, company, cfg); break;
        case 'modern':
        default: drawModern(doc, data, company, cfg); break;
    }

    return doc.output('blob');
};

export default generateInvoicePDF;