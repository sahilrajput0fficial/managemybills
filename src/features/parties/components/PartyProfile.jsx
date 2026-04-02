import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import Modal from "../../../components/ui/Modal";
import { ledgerService } from '../../../features/parties/services/ledgerService';
import { invoiceService } from '../../../features/invoices/services/invoiceService';
import { paymentService } from '../../../features/payments/services/paymentService';
import { customerService } from '../../../features/customers/services/customerService';
import { useSelector } from 'react-redux';
import { selectActiveCompany } from '../../../store/slices/companySlice';

// Redesigned Modular Components
import ProfileHeader from '../components/profile/ProfileHeader';
import ProfileTabs from '../components/profile/ProfileTabs';
import OverviewTab from '../components/profile/OverviewTab';
import TransactionsTab from '../components/profile/TransactionsTab';
import LedgerTab from '../components/profile/LedgerTab';
import FinanceTab from '../components/profile/FinanceTab';

const PartyProfile = ({ isOpen, onClose, party }) => {
  const navigate = useNavigate();
  const activeCompany = useSelector(selectActiveCompany);
  const companyId = activeCompany?._id || activeCompany?.id;

  const [activeTab, setActiveTab] = useState('Overview');
  const [loading, setLoading] = useState(false);
  const [fullParty, setFullParty] = useState(party || {});
  const [data, setData] = useState({
    ledger: [],
    invoices: [],
    payments: [],
    summary: {
      totalSales: 0,
      totalPaid: 0,
      outstanding: 0,
      invoiceCount: 0
    }
  });

  useEffect(() => {
    if (party) {
      setFullParty(prev => ({ ...prev, ...party }));
    }
  }, [party]);

  useEffect(() => {
    if (isOpen && party && companyId) {
      fetchPartyData();
    }
  }, [isOpen, party, companyId]);

  const fetchPartyData = async () => {
    setLoading(true);
    try {
      const partyId = party.id || party._id;
      
      const [partyRes, ledgerRes, invoiceRes, paymentRes] = await Promise.all([
        customerService.getCustomerById(partyId),
        ledgerService.getLedger({ partyId, companyId }),
        invoiceService.getInvoices(1, 50, '', partyId),
        paymentService.getPayments({ partyId, companyId, limit: 50 })
      ]);

      const updatedParty = partyRes?.data || party;
      setFullParty(updatedParty);

      const invoices = invoiceRes?.items || invoiceRes?.data || [];
      const payments = paymentRes?.items || paymentRes || [];
      const ledger = Array.isArray(ledgerRes) ? ledgerRes : (ledgerRes?.data || []);

      const totalSales = invoices.reduce((sum, inv) => sum + parseFloat(inv.grand_total || 0), 0);
      const totalPaid = payments.reduce((sum, p) => sum + parseFloat(p.amount || 0), 0);
      const openingBalance = parseFloat(updatedParty.opening_balance || 0);
      const balanceType = updatedParty.balance_type || 'Dr';
      
      const outstanding = (balanceType === 'Dr' ? openingBalance : -openingBalance) + totalSales - totalPaid;

      setData({
        ledger,
        invoices,
        payments,
        summary: {
          totalSales,
          totalPaid,
          outstanding,
          invoiceCount: invoices.length
        }
      });
    } catch (error) {
      console.error('Error fetching party profile data:', error);
    } finally {
      setLoading(false);
    }
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 2
    }).format(amount || 0);
  };

  if (!party) return null;

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      maxWidth="max-w-6xl"
      className="!p-0 overflow-hidden" 
    >
      <div className="flex flex-col h-[85vh] bg-white dark:bg-slate-950">
        {/* Header Section */}
        <div className="px-8 pt-8 bg-white dark:bg-slate-950">
          <ProfileHeader 
            party={fullParty} 
            onEdit={() => console.log('Edit Party')} 
          />
          <ProfileTabs activeTab={activeTab} onTabChange={setActiveTab} />
        </div>

        {/* Content Section */}
        <div className="flex-1 overflow-y-auto custom-scrollbar px-8 pb-8">
          <AnimatePresence mode="wait">
            {loading ? (
              <motion.div 
                key="loading"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="flex flex-col items-center justify-center h-full py-20"
              >
                <div className="size-10 border-2 border-primary/20 border-t-primary rounded-full animate-spin mb-4" />
                <p className="text-xs font-semibold text-slate-400 animate-pulse">Syncing account data...</p>
              </motion.div>
            ) : (
              <motion.div
                key={activeTab}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.2 }}
                className="py-4"
              >
                {activeTab === 'Overview' && (
                  <OverviewTab 
                    party={fullParty} 
                    summary={data.summary} 
                    formatCurrency={formatCurrency} 
                  />
                )}
                {activeTab === 'Transactions' && (
                  <TransactionsTab 
                    invoices={data.invoices} 
                    payments={data.payments} 
                    formatCurrency={formatCurrency} 
                  />
                )}
                {activeTab === 'Ledger' && (
                  <LedgerTab 
                    ledger={data.ledger} 
                    formatCurrency={formatCurrency} 
                  />
                )}
                {activeTab === 'Finance' && (
                  <FinanceTab 
                    party={fullParty} 
                    formatCurrency={formatCurrency} 
                  />
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Footer */}
        <div className="px-8 py-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between bg-slate-50/50 dark:bg-slate-900/20">
          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest flex items-center gap-2">
            <span className="size-1.5 rounded-full bg-emerald-500 animate-pulse" />
            Live Sync: {new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
          </p>
          <button 
            onClick={onClose}
            className="text-xs font-bold text-slate-500 hover:text-slate-900 dark:hover:text-white transition-colors"
          >
            Close Profile
          </button>
        </div>
      </div>
    </Modal>
  );
};

export default PartyProfile;



