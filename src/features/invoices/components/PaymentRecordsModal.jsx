import React, { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { motion, AnimatePresence } from 'framer-motion';
import Modal from '../../../components/ui/Modal';
import Button from '../../../components/ui/Button';
import Badge from '../../../components/ui/Badge';
import { paymentService } from "@/features/payments/services/paymentService";
import { selectActiveCompany } from '../../../store/slices/companySlice';
import { toast } from '@/lib/toast';
import formatCurrency from "../../../utils/formatCurrency"
const PaymentRecordsModal = ({ isOpen, onClose, invoice, onAddPayment }) => {
  const activeCompany = useSelector(selectActiveCompany);
  const companyId = activeCompany?._id || activeCompany?.id;
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (isOpen && invoice && companyId) {
      fetchPayments();
    }
  }, [isOpen, invoice, companyId]);

  const fetchPayments = async () => {
    setLoading(true);
    try {
      // Fetching payments linked to this invoiceId
      const response = await paymentService.getPayments({ 
        companyId, 
        invoiceId: invoice.id,
        limit: 100 
      });
      setPayments(response.items || []);
    } catch (error) {
      console.error('Error fetching payments:', error);
      toast.error('Failed to load payment records');
    } finally {
      setLoading(false);
    }
  };
  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric'
    });
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={
        <div className="flex items-center gap-3">
          <div className="size-10 rounded-xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-600 dark:text-slate-400">
            <span className="material-symbols-outlined text-[24px] font-bold">history</span>
          </div>
          <div>
            <h2 className="text-xl font-black tracking-tight text-slate-900 dark:text-white uppercase">Payment Records</h2>
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest leading-none mt-1">Invoice: {invoice?.invoice_number}</p>
          </div>
        </div>
      }
      maxWidth="max-w-3xl"
    >
      <div className="space-y-6 py-2">
        {/* Summary Card */}
        <div className="grid grid-cols-3 gap-4 p-4 bg-slate-50 dark:bg-slate-900/50 rounded-2xl border border-slate-200 dark:border-slate-800">
          <div className="text-center border-r border-slate-200 dark:border-slate-800">
            <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-1">Total Amount</p>
            <p className="text-lg font-black text-slate-900 dark:text-white">{formatCurrency(invoice?.grand_total)}</p>
          </div>
          <div className="text-center border-r border-slate-200 dark:border-slate-800">
            <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-1">Total Paid</p>
            <p className="text-lg font-black text-emerald-600 italic">
              {formatCurrency(parseFloat(invoice?.grand_total) - parseFloat(invoice?.balance_due))}
            </p>
          </div>
          <div className="text-center">
            <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-1">Balance Due</p>
            <p className="text-lg font-black text-rose-600 animate-pulse">{formatCurrency(invoice?.balance_due)}</p>
          </div>
        </div>

        {/* Payments Table/List */}
        <div className="min-h-[200px]">
          {loading ? (
            <div className="flex flex-col items-center justify-center py-10">
              <div className="size-8 border-2 border-primary/20 border-t-primary rounded-full animate-spin mb-4" />
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest italic animate-pulse">Fetching history...</p>
            </div>
          ) : payments.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-slate-400">
              <span className="material-symbols-outlined text-4xl mb-2 opacity-20">payments</span>
              <p className="text-sm font-medium italic">No payment records found for this invoice.</p>
            </div>
          ) : (
            <div className="overflow-hidden rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/20">
              <table className="w-full text-left text-sm border-collapse">
                <thead>
                  <tr className="bg-slate-50 dark:bg-slate-800/50 border-b border-slate-200 dark:border-slate-800">
                    <th className="px-4 py-3 text-[10px] font-black uppercase tracking-widest text-slate-500">Date</th>
                    <th className="px-4 py-3 text-[10px] font-black uppercase tracking-widest text-slate-500">Ref No</th>
                    <th className="px-4 py-3 text-[10px] font-black uppercase tracking-widest text-slate-500">Method</th>
                    <th className="px-4 py-3 text-[10px] font-black uppercase tracking-widest text-slate-500 text-right">Amount</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {payments.map((payment, idx) => (
                    <motion.tr 
                      key={payment.id}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: idx * 0.05 }}
                      className="hover:bg-slate-50 dark:hover:bg-slate-800/30 transition-colors"
                    >
                      <td className="px-4 py-3 font-semibold text-slate-600 dark:text-slate-400">{formatDate(payment.date)}</td>
                      <td className="px-4 py-3">
                        <span className="px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-[10px] font-black text-slate-500">{payment.reference_number}</span>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-1.5 font-bold text-slate-700 dark:text-slate-300">
                          <span className="material-symbols-outlined text-xs">payments</span>
                          {payment.payment_method}
                        </div>
                      </td>
                      <td className="px-4 py-3 text-right font-black text-emerald-600">{formatCurrency(payment.amount)}</td>
                    </motion.tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div className="flex items-center justify-between pt-4 border-t border-slate-100 dark:border-slate-800">
            <button 
                onClick={onClose}
                className="text-xs font-bold text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 transition-colors uppercase tracking-widest"
            >
                Close History
            </button>
            {parseFloat(invoice?.balance_due) > 0 && (
                <Button 
                    variant="primary" 
                    size="sm" 
                    className="rounded-full shadow-lg shadow-primary/20"
                    onClick={() => {
                        onClose();
                        onAddPayment(invoice);
                    }}
                >
                    <span className="material-symbols-outlined text-sm mr-1.5 font-bold">add</span>
                    Record New Payment
                </Button>
            )}
        </div>
      </div>
    </Modal>
  );
};

export default PaymentRecordsModal;
