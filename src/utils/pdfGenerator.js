import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';

/**
 * Generates and downloads an invoice PDF
 * @param {Object} invoiceData - The invoice details
 * @param {Object} companyData - The company details
 * @param {string} templateId - The template to use (modern, classic, tally, thermal)
 * @param {Object} visibility - Visibility settings for template elements
 */
export const generateInvoicePDF = async (invoiceData, companyData, templateId = 'modern', visibility = {}) => {
    // Create a hidden container for rendering the template
    const container = document.createElement('div');
    container.style.position = 'fixed';
    container.style.left = '-9999px';
    container.style.top = '0';
    container.style.width = '800px'; // Standard A4 width-ish in pixels
    container.style.backgroundColor = 'white';
    document.body.appendChild(container);

    try {
        // We will use a dedicated hidden element in the DOM for this 
        // OR we can dynamically import React components here.
        // For simplicity and to avoid complex mounting, we'll assume there's a 
        // global hidden element or we'll just use the one we're about to find.

        // Actually, a better approach for React is to have a hidden "PrintProvider" 
        // that renders the component and then we capture it.
        // But for a quick "Download" button, we can find the element if it's already rendered,
        // or render it to a string/DOM.

        // Let's try to find if the element is already in the DOM (e.g. in a preview)
        let element = document.getElementById('invoice-document');

        // If not found, we might need a different strategy.
        // However, for most "Download PDF" actions from a table, we don't have it rendered.

        // STRATEGY: We'll create a temporary React root if possible, 
        // but that requires more setup.

        // ALTERNATIVE: Use a hidden div in the App layout that renders the selected invoice when 'isPrinting' is true.
        // For now, let's implement the core logic assuming an element exists, 
        // and I'll add the hidden renderer to the main layout.

        if (!element) {
            throw new Error("Invoice element not found. Make sure InvoiceDocument is rendered.");
        }

        const canvas = await html2canvas(element, {
            scale: 2, // High quality
            useCORS: true,
            logging: false,
            backgroundColor: '#ffffff'
        });

        const imgData = canvas.toDataURL('image/png');
        const pdf = new jsPDF({
            orientation: 'portrait',
            unit: 'mm',
            format: 'a4'
        });

        const imgProps = pdf.getImageProperties(imgData);
        const pdfWidth = pdf.internal.pageSize.getWidth();
        const pdfHeight = (imgProps.height * pdfWidth) / imgProps.width;

        pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
        pdf.save(`Invoice_${invoiceData.invoice_number || 'draft'}.pdf`);

        return true;
    } catch (error) {
        console.error('Error generating PDF:', error);
        throw error;
    } finally {
        if (container.parentNode) {
            document.body.removeChild(container);
        }
    }
};

/**
 * Formats a number as Indian Currency (INR)
 * @param {number|string} amount - The amount to format
 * @returns {string} Formatted currency string
 */
export const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-IN', {
        style: 'currency',
        currency: 'INR',
        minimumFractionDigits: 2
    }).format(parseFloat(amount || 0));
};

