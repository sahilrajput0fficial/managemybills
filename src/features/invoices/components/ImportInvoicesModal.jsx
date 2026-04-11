import React, { useState, useRef } from 'react';
import Papa from 'papaparse';
import ExcelJS from 'exceljs';
import Modal from '../../../components/ui/Modal';
import Button from '../../../components/ui/Button';
import { toast } from '@/lib/toast';
import { useDispatch } from 'react-redux';
import { bulkAddInvoices, fetchInvoices } from '../../../store/slices/invoiceSlice';

const ImportInvoicesModal = ({ isOpen, onClose, companyId }) => {
    const dispatch = useDispatch();
    const fileInputRef = useRef(null);
    const [file, setFile] = useState(null);
    const [isProcessing, setIsProcessing] = useState(false);
    const [summary, setSummary] = useState(null);

    const handleFileChange = (e) => {
        const selectedFile = e.target.files[0];
        if (selectedFile) {
            setFile(selectedFile);
            setSummary(null);
        }
    };

    const processCSV = (file) => {
        return new Promise((resolve, reject) => {
            Papa.parse(file, {
                header: true,
                skipEmptyLines: true,
                complete: (results) => {
                    const invoicesMap = {};
                    results.data.forEach(row => {
                        const invNo = row.invoice_number;
                        if (!invNo) return;

                        if (!invoicesMap[invNo]) {
                            invoicesMap[invNo] = {
                                invoice_number: invNo,
                                date: row.date,
                                due_date: row.due_date,
                                customer_name: row.customer_name,
                                mobile: row.mobile,
                                gst_type: row.gst_type || 'EXC',
                                payment_mode: row.payment_mode || 'Cash',
                                amount_paid: parseFloat(row.amount_paid) || 0,
                                remark: row.remark,
                                terms: row.terms,
                                items: []
                            };
                        }

                        invoicesMap[invNo].items.push({
                            name: row.item_name,
                            hsn: row.item_hsn,
                            qty: parseFloat(row.item_qty) || 0,
                            unit: row.item_unit,
                            price: parseFloat(row.item_price) || 0,
                            discount: parseFloat(row.item_discount) || 0,
                            gst: parseFloat(row.item_gst) || 0,
                            taxable_amount: parseFloat(row.item_taxable) || 0,
                            total_amount: parseFloat(row.item_total) || 0
                        });
                    });
                    resolve(Object.values(invoicesMap));
                },
                error: (error) => reject(error)
            });
        });
    };

    const processJSON = (file) => {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = (e) => {
                try {
                    const data = JSON.parse(e.target.result);
                    resolve(Array.isArray(data) ? data : [data]);
                } catch (err) {
                    reject(err);
                }
            };
            reader.onerror = reject;
            reader.readAsText(file);
        });
    };

    const processXLSX = (file) => {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = async (e) => {
                try {
                    const workbook = new ExcelJS.Workbook();
                    await workbook.xlsx.load(e.target.result);
                    const worksheet = workbook.worksheets[0];
                    const data = [];

                    // Get headers from first row
                    const headers = [];
                    worksheet.getRow(1).eachCell((cell, colNumber) => {
                        headers[colNumber] = cell.value?.toString();
                    });

                    // Iterate over rows starting from second row
                    worksheet.eachRow((row, rowNumber) => {
                        if (rowNumber === 1) return; // Skip headers
                        const rowData = {};
                        row.eachCell((cell, colNumber) => {
                            const header = headers[colNumber];
                            if (header) {
                                rowData[header] = cell.value;
                            }
                        });
                        data.push(rowData);
                    });

                    // Same grouping logic as CSV
                    const invoicesMap = {};
                    data.forEach(row => {
                        const invNo = row.invoice_number;
                        if (!invNo) return;

                        if (!invoicesMap[invNo]) {
                            invoicesMap[invNo] = {
                                invoice_number: invNo,
                                date: row.date,
                                due_date: row.due_date,
                                customer_name: row.customer_name,
                                mobile: row.mobile,
                                gst_type: row.gst_type || 'EXC',
                                payment_mode: row.payment_mode || 'Cash',
                                amount_paid: parseFloat(row.amount_paid) || 0,
                                remark: row.remark,
                                terms: row.terms,
                                items: []
                            };
                        }

                        invoicesMap[invNo].items.push({
                            name: row.item_name,
                            hsn: row.item_hsn,
                            qty: parseFloat(row.item_qty) || 0,
                            unit: row.item_unit,
                            price: parseFloat(row.item_price) || 0,
                            discount: parseFloat(row.item_discount) || 0,
                            gst: parseFloat(row.item_gst) || 0,
                            taxable_amount: parseFloat(row.item_taxable) || 0,
                            total_amount: parseFloat(row.item_total) || 0
                        });
                    });
                    resolve(Object.values(invoicesMap));
                } catch (err) {
                    reject(err);
                }
            };
            reader.onerror = reject;
            reader.readAsArrayBuffer(file);
        });
    };

    const handleImport = async () => {
        if (!file) return;

        setIsProcessing(true);
        try {
            let invoices = [];
            const extension = file.name.split('.').pop().toLowerCase();

            if (extension === 'csv') {
                invoices = await processCSV(file);
            } else if (extension === 'json') {
                invoices = await processJSON(file);
            } else if (extension === 'xlsx' || extension === 'xls') {
                invoices = await processXLSX(file);
            } else {
                throw new Error('Unsupported file format');
            }

            if (invoices.length === 0) {
                throw new Error('No valid invoice data found in file');
            }

            const response = await dispatch(bulkAddInvoices(invoices)).unwrap();
            setSummary(response);
            toast.success(`Processed ${response.success.length} invoices!`);
            dispatch(fetchInvoices({ companyId })); // Refresh list
        } catch (err) {
            console.error(err);
            toast.error(err.message || 'Import failed');
        } finally {
            setIsProcessing(false);
        }
    };

    return (
        <Modal isOpen={isOpen} onClose={onClose} title="Import Invoices" size="lg">
            <div className="space-y-6">
                {!summary ? (
                    <>
                        <div className="p-8 border-2 border-dashed border-slate-200 dark:border-slate-700 rounded-3xl text-center bg-slate-50/50 dark:bg-slate-900/50">
                            <input
                                type="file"
                                ref={fileInputRef}
                                onChange={handleFileChange}
                                accept=".csv,.json,.xlsx,.xls"
                                className="hidden"
                            />
                            <div className="flex flex-col items-center gap-4">
                                <div className="size-16 rounded-2xl bg-primary/10 text-primary flex items-center justify-center">
                                    <span className="material-symbols-outlined text-3xl">upload_file</span>
                                </div>
                                <div>
                                    <p className="text-lg font-black text-slate-900 dark:text-white">
                                        {file ? file.name : "Choose a file to upload"}
                                    </p>
                                    <p className="text-sm text-slate-500 mt-1">
                                        Max size: 5MB • Formats: CSV, JSON, XLSX
                                    </p>
                                </div>
                                <Button
                                    variant="outline"
                                    onClick={() => fileInputRef.current.click()}
                                    className="mt-2"
                                >
                                    Select File
                                </Button>
                            </div>
                        </div>

                        <div className="bg-amber-50 dark:bg-amber-900/10 p-4 rounded-2xl border border-amber-200/50 dark:border-amber-900/30">
                            <h5 className="flex items-center gap-2 text-amber-700 dark:text-amber-400 font-black text-xs uppercase tracking-widest mb-2">
                                <span className="material-symbols-outlined text-sm">info</span>
                                Pro Tip
                            </h5>
                            <ul className="text-[10px] text-amber-700/80 dark:text-amber-400/70 font-bold space-y-1 list-disc pl-4 leading-relaxed">
                                <li>Ensure invoice numbers match exactly to overwrite existing data.</li>
                                <li>Repeated invoice numbers in CSV will be grouped as multiple items.</li>
                                <li>Double check column headers before importing.</li>
                            </ul>
                        </div>

                        <div className="flex justify-end gap-3 mt-4">
                            <Button variant="ghost" onClick={onClose}>Cancel</Button>
                            <Button
                                variant="primary"
                                onClick={handleImport}
                                disabled={!file || isProcessing}
                                loading={isProcessing}
                            >
                                Start Import
                            </Button>
                        </div>
                    </>
                ) : (
                    <div className="space-y-6">
                        <div className="grid grid-cols-2 gap-4">
                            <div className="p-4 bg-emerald-50 dark:bg-emerald-900/10 border border-emerald-100 dark:border-emerald-900/20 rounded-2xl">
                                <p className="text-[10px] font-black uppercase text-emerald-600 tracking-widest">Success</p>
                                <p className="text-3xl font-black text-emerald-700 dark:text-emerald-400 mt-1">{summary.success.length}</p>
                            </div>
                            <div className="p-4 bg-rose-50 dark:bg-rose-900/10 border border-rose-100 dark:border-rose-900/20 rounded-2xl">
                                <p className="text-[10px] font-black uppercase text-rose-600 tracking-widest">Failed</p>
                                <p className="text-3xl font-black text-rose-700 dark:text-rose-400 mt-1">{summary.errors.length}</p>
                            </div>
                        </div>

                        {summary.errors.length > 0 && (
                            <div className="max-h-48 overflow-y-auto space-y-2 pr-2">
                                <h6 className="text-[10px] font-black uppercase text-slate-400 tracking-widest px-1">Error Log</h6>
                                {summary.errors.map((error, idx) => (
                                    <div key={idx} className="p-3 bg-rose-50/50 dark:bg-rose-900/5 border border-rose-100/50 dark:border-rose-900/10 rounded-xl text-[10px] flex justify-between gap-4">
                                        <span className="font-black text-rose-700 dark:text-rose-400">{error.invoice_number}</span>
                                        <span className="text-slate-500 font-bold">{error.message}</span>
                                    </div>
                                ))}
                            </div>
                        )}

                        <div className="flex justify-end gap-3 mt-4">
                            <Button variant="primary" onClick={onClose}>Finish</Button>
                        </div>
                    </div>
                )}
            </div>
        </Modal>
    );
};

export default ImportInvoicesModal;
