import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Modal from '../ui/Modal';
import Button from '../ui/Button';
import Badge from '../ui/Badge';
import Card from '../ui/Card';
import { Table, THead, TBody, TR, TH, TD } from '../ui/Table';
import { ledgerService } from '../../api/ledgerService';
import { invoiceService } from '../../api/invoiceService';
import { paymentService } from '../../api/paymentService';
import { customerService } from '../../api/customerService';
import { useSelector } from 'react-redux';
import { selectActiveCompany } from '../../store/slices/companySlice';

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

      // Calculate summary using correct database fields
      const totalSales = invoices.reduce((sum, inv) => sum + parseFloat(inv.grand_total || 0), 0);
      const totalPaid = payments.reduce((sum, p) => sum + parseFloat(p.amount || 0), 0);
      const openingBalance = parseFloat(updatedParty.opening_balance || 0);
      const balanceType = updatedParty.balance_type || 'Dr';
      
      // Outstanding = (Opening + Sales) - Payments
      // If Dr, it adds to outstanding. If Cr, it subtracts.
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

  if (!party) return null;

  const tabs = [
    { name: 'Overview', icon: 'person' },
    { name: 'Transactions', icon: 'swap_horiz' },
    { name: 'Ledger', icon: 'menu_book' },
    { name: 'Finance & Bank', icon: 'account_balance_wallet' },
  ];

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 2
    }).format(amount || 0);
  };

  const SectionHeader = ({ icon, title }) => (
    <div className="flex items-center gap-3 mb-6">
      <span className="material-symbols-outlined text-primary text-[24px] font-bold">{icon}</span>
      <h2 className="text-xl font-black tracking-tight text-slate-800 dark:text-white uppercase">{title}</h2>
    </div>
  );

  const DetailItem = ({ label, value }) => (
    <div className="space-y-1">
      <p className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">{label}</p>
      <p className="text-sm font-bold text-slate-900 dark:text-white">
        {value || <span className="text-slate-300 dark:text-slate-700 italic">Not available</span>}
      </p>
    </div>
  );

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      maxWidth="max-w-6xl"
      title={
        <div className="flex items-center justify-between w-full pr-10 animate-in fade-in slide-in-from-top-2 duration-500">
          <div className="flex items-center gap-5">
            <div className="size-16 rounded-2xl bg-primary/10 flex items-center justify-center text-primary border-2 border-primary/20 shadow-xl shadow-primary/5 group transition-all hover:bg-primary hover:text-white active:scale-95">
              <span className="material-symbols-outlined text-[36px] font-bold transition-transform group-hover:scale-110">person</span>
            </div>
            <div>
              <div className="flex items-center gap-3 mb-1">
                <h2 className="text-3xl font-black tracking-tighter text-slate-900 dark:text-white uppercase leading-none">
                  {fullParty?.name || 'Unknown Party'}
                </h2>
                <Badge variant={fullParty?.status === 'Active' ? 'success' : 'danger'} className="px-4 py-1.5 text-[10px] uppercase font-black">
                  {fullParty?.status || 'Active'}
                </Badge>
              </div>
              <div className="flex items-center gap-4 text-xs font-bold text-slate-400">
                <span className="flex items-center gap-1">
                   <span className="material-symbols-outlined text-sm font-bold">fingerprint</span>
                   {fullParty?.id || fullParty?._id || 'CUST-ID'}
                </span>
                <span className="w-1.5 h-1.5 rounded-full bg-slate-200 dark:bg-slate-700"></span>
                <span className="flex items-center gap-1 uppercase tracking-widest text-[10px]">
                   <span className="material-symbols-outlined text-sm font-bold text-primary">groups</span>
                   {fullParty?.type || 'Customer'}
                </span>
              </div>
            </div>
          </div>
        </div>
      }
      footer={
        <div className="flex items-center justify-between w-full p-4 bg-slate-50 dark:bg-slate-900/50 border-t border-slate-100 dark:border-slate-800 rounded-b-3xl">
           <Button variant="outline" onClick={onClose} className="px-10 h-12 text-[11px] font-black uppercase tracking-widest border-2 hover:bg-white transition-all shadow-sm">
            Close Panel
          </Button>
          <div className="flex gap-4">
            <Button variant="secondary" className="px-10 h-12 text-[11px] font-black uppercase tracking-widest border-2 border-slate-200 shadow-sm active:scale-95">
               <span className="material-symbols-outlined text-lg mr-2 font-bold">edit_square</span>
               Modify Party
            </Button>
            <Button 
              onClick={() => {
                const partyId = fullParty.id || fullParty._id;
                navigate(`/parties/statements?partyId=${partyId}`);
                onClose();
              }}
              className="px-12 h-12 text-[11px] font-black uppercase tracking-[0.2em] shadow-xl shadow-primary/25 bg-primary hover:bg-primary/90 active:scale-95"
            >
              <span className="material-symbols-outlined text-lg mr-2 font-bold">receipt_long</span>
              View Statements
            </Button>
          </div>
        </div>
      }
    >
      <div className="flex flex-col h-[75vh] -m-6 p-10 bg-[#f8fafc] dark:bg-slate-950/20">
        {/* TABS NAVIGATION */}
        <div className="flex items-center gap-1 p-1 bg-slate-200/50 dark:bg-slate-900/50 rounded-2xl border border-slate-300/30 dark:border-slate-800/50 mb-10 w-fit backdrop-blur-xl">
          {tabs.map((tab) => (
            <button
              key={tab.name}
              onClick={() => setActiveTab(tab.name)}
              className={`flex items-center gap-3 py-3 px-8 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all duration-300
                ${activeTab === tab.name 
                  ? 'bg-white dark:bg-slate-800 text-primary shadow-lg shadow-slate-200/50 dark:shadow-none ring-1 ring-slate-100 dark:ring-primary/20 scale-[1.02]' 
                  : 'text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-white/40 dark:hover:bg-slate-800/40'
                }`}
            >
              <span className={`material-symbols-outlined text-[18px] transition-transform ${activeTab === tab.name ? 'font-black scale-110' : ''}`}>
                {tab.icon}
              </span>
              <span className="tracking-[0.1em]">{tab.name}</span>
            </button>
          ))}
        </div>

        {/* CONTENT AREA */}
        <div className="flex-1 overflow-y-auto custom-scrollbar pr-4 pb-16">
          <div className="animate-in fade-in slide-in-from-bottom-4 duration-500 ease-out">
            {loading ? (
              <div className="flex flex-col items-center justify-center h-[50vh]">
                <div className="size-14 border-[3px] border-primary/20 border-t-primary rounded-full animate-spin mb-6"></div>
                <p className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-400 animate-pulse">Syncing Business Intelligence</p>
              </div>
            ) : (
              <div className="space-y-16">
                {activeTab === 'Overview' && (
                  <>
                    {/* KPI Section */}
                    <section id="kpi-intelligence">
                      <SectionHeader icon="analytics" title="Financial Performance" />
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
                        <Card 
                          title="Outstanding Balance" 
                          value={formatCurrency(data.summary.outstanding)} 
                          icon="account_balance_wallet" 
                          iconColor="rose" 
                          trend={data.summary.outstanding > 0 ? "up" : "down"}
                        />
                        <Card 
                          title="Total Revenue Generated" 
                          value={formatCurrency(data.summary.totalSales)} 
                          icon="trending_up" 
                          iconColor="emerald" 
                        />
                        <Card 
                          title="Active Invoices" 
                          value={data.summary.invoiceCount} 
                          icon="receipt_long" 
                          iconColor="primary" 
                        />
                      </div>
                    </section>

                    {/* Basic Info Section */}
                    <section id="identity-contact">
                      <SectionHeader icon="info" title="Identity & Logistics" />
                      <div className="p-10 bg-white dark:bg-slate-900 rounded-3xl border border-slate-100 dark:border-slate-800 shadow-sm grid grid-cols-1 md:grid-cols-3 gap-y-10 gap-x-12">
                        <DetailItem label="Full Legal Name" value={fullParty?.name} />
                        <DetailItem label="Primary Contact" value={fullParty?.mobile} />
                        <DetailItem label="Email Communication" value={fullParty?.email} />
                        <DetailItem label="GST Registration Type" value={fullParty?.reg_type || fullParty?.gstType} />
                        <DetailItem label="GSTIN Identifier" value={fullParty?.gstin} />
                        <DetailItem label="PAN Number" value={fullParty?.pan} />
                        <div className="col-span-full h-px bg-slate-50 dark:bg-slate-800 my-2"></div>
                        <div className="col-span-full md:col-span-1">
                          <DetailItem label="Standard Billing Address" value={fullParty?.billing_address || fullParty?.billingAddress} />
                        </div>
                        <div className="col-span-full md:col-span-2">
                           <DetailItem label="Primary Shipping Logistics" value={fullParty?.shipping_address || fullParty?.shippingAddress} />
                        </div>
                      </div>
                    </section>
                  </>
                )}

                {activeTab === 'Transactions' && (
                  <section id="transactional-history">
                    <SectionHeader icon="history" title="Transactional Record History" />
                    <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-100 dark:border-slate-800 shadow-sm overflow-hidden">
                      <Table>
                        <THead>
                          <TR className="bg-slate-50 dark:bg-slate-800/40 border-b border-slate-100 dark:border-slate-800">
                            <TH className="px-8 py-5 text-[10px] uppercase font-black tracking-widest text-slate-500">Processing Date</TH>
                            <TH className="px-8 py-5 text-[10px] uppercase font-black tracking-widest text-slate-500 text-center w-32">Document Type</TH>
                            <TH className="px-8 py-5 text-[10px] uppercase font-black tracking-widest text-slate-500">Voucher Reference</TH>
                            <TH className="px-8 py-5 text-[10px] uppercase font-black tracking-widest text-slate-500 text-right">Net Amount</TH>
                          </TR>
                        </THead>
                        <TBody>
                          {[...data.invoices, ...data.payments]
                            .sort((a, b) => new Date(b.date || b.created_at) - new Date(a.date || a.created_at))
                            .map((item, idx) => (
                              <TR key={idx} className="transition-all hover:bg-slate-50/50 dark:hover:bg-slate-800/20 group">
                                <TD className="px-8 py-5 text-xs font-bold text-slate-500 uppercase tracking-tight">
                                  {new Date(item.date || item.created_at).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}
                                </TD>
                                <TD className="px-8 py-5 text-center">
                                  <Badge variant={item.invoice_number ? 'draft' : 'confirmed'} className="px-3 py-1 text-[9px] uppercase font-black tracking-widest min-w-[80px]">
                                    {item.invoice_number ? 'Invoice' : 'Payment'}
                                  </Badge>
                                </TD>
                                <TD className="px-8 py-5 text-xs font-black text-slate-900 dark:text-white uppercase tracking-[0.05em] group-hover:text-primary transition-colors">
                                  {item.invoice_number || item.reference_number || 'N/A'}
                                </TD>
                                <TD className={`px-8 py-5 text-sm font-black text-right tabular-nums ${item.invoice_number ? 'text-slate-900 dark:text-white' : 'text-emerald-500'}`}>
                                  {formatCurrency(item.grand_total || item.amount)}
                                </TD>
                              </TR>
                            ))}
                          {data.invoices.length === 0 && data.payments.length === 0 && (
                            <TR>
                              <TD colSpan="4" className="px-8 py-24 text-center">
                                <div className="flex flex-col items-center gap-4 opacity-40">
                                  <span className="material-symbols-outlined text-5xl">folder_off</span>
                                  <span className="text-xs font-black uppercase tracking-widest">No Document Context Found</span>
                                </div>
                              </TD>
                            </TR>
                          )}
                        </TBody>
                      </Table>
                    </div>
                  </section>
                )}

                {activeTab === 'Ledger' && (
                  <section id="accounting-ledger">
                    <SectionHeader icon="account_balance" title="Standard Accounting Ledger" />
                    <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-100 dark:border-slate-800 shadow-sm overflow-hidden">
                      <Table>
                        <THead>
                          <TR className="bg-slate-50 dark:bg-slate-800/40 border-b border-slate-100 dark:border-slate-800">
                            <TH className="px-8 py-5 text-[10px] uppercase font-black tracking-widest text-slate-500">Entry Date</TH>
                            <TH className="px-8 py-5 text-[10px] uppercase font-black tracking-widest text-slate-500">Record Context</TH>
                            <TH className="px-8 py-5 text-[10px] uppercase font-black tracking-widest text-slate-500 text-right">Debit (Dr)</TH>
                            <TH className="px-8 py-5 text-[10px] uppercase font-black tracking-widest text-slate-500 text-right">Credit (Cr)</TH>
                          </TR>
                        </THead>
                        <TBody>
                          {data.ledger.map((entry, idx) => (
                            <TR key={idx} className="transition-all hover:bg-slate-50/50 dark:hover:bg-slate-800/20 group">
                              <TD className="px-8 py-5 text-xs font-bold text-slate-400 uppercase">
                                {new Date(entry.date).toLocaleDateString('en-IN', { day: '2-digit', month: '2-digit', year: 'numeric' })}
                              </TD>
                              <TD className="px-8 py-5">
                                <div className="flex flex-col">
                                  <span className="text-[9px] font-black uppercase text-primary/70 leading-none mb-1.5 tracking-widest">{entry.voucher_type}</span>
                                  <span className="text-xs font-black text-slate-900 dark:text-white tracking-[0.05em] uppercase">{entry.voucher_number}</span>
                                </div>
                              </TD>
                              <TD className="px-8 py-5 text-sm font-black text-right text-rose-500 tabular-nums">
                               {parseFloat(entry.debit) > 0 ? formatCurrency(entry.debit) : '-'}
                              </TD>
                              <TD className="px-8 py-5 text-sm font-black text-right text-emerald-500 tabular-nums">
                                {parseFloat(entry.credit) > 0 ? formatCurrency(entry.credit) : '-'}
                              </TD>
                            </TR>
                          ))}
                          {data.ledger.length === 0 && (
                            <TR>
                              <TD colSpan="4" className="px-8 py-24 text-center">
                                <div className="flex flex-col items-center gap-4 opacity-40">
                                  <span className="material-symbols-outlined text-5xl">menu_book</span>
                                  <span className="text-xs font-black uppercase tracking-widest">No Ledger Activity Recorded</span>
                                </div>
                              </TD>
                            </TR>
                          )}
                        </TBody>
                      </Table>
                    </div>
                  </section>
                )}

                {activeTab === 'Finance & Bank' && (
                  <div className="space-y-16">
                    <section id="financial-terms">
                      <SectionHeader icon="account_balance_wallet" title="Financial Configuration" />
                      <div className="p-10 bg-white dark:bg-slate-900 rounded-3xl border border-slate-100 dark:border-slate-800 shadow-sm grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-12 gap-y-10">
                        <DetailItem label="Historical Opening Balance" value={formatCurrency(fullParty?.opening_balance || fullParty?.openingBalance)} />
                        <DetailItem label="Account Balance Type" value={fullParty?.balance_type || fullParty?.balanceType || 'Debit (Dr)'} />
                        <DetailItem label="Authorized Credit Limit" value={fullParty?.credit_limit || fullParty?.creditLimit ? formatCurrency(fullParty?.credit_limit || fullParty?.creditLimit) : 'Unlimited Credit Access'} />
                        <DetailItem label="Standard Payment Terms" value={fullParty?.payment_terms || fullParty?.paymentTerms} />
                        <DetailItem label="Preferred Remittance Mode" value={fullParty?.payment_mode || fullParty?.paymentMode} />
                      </div>
                    </section>

                    <section id="banking-infrastructure">
                      <SectionHeader icon="corporate_fare" title="Banking Infrastructure" />
                      <div className="p-10 bg-white dark:bg-slate-900 rounded-3xl border border-slate-100 dark:border-slate-800 shadow-sm grid grid-cols-1 md:grid-cols-3 gap-12">
                        <DetailItem label="Official Bank Institution" value={fullParty?.bank_name || fullParty?.bankName} />
                        <DetailItem label="Confidential Account Number" value={fullParty?.account_no || fullParty?.accountNo} />
                        <DetailItem label="SWIFT / IFSC Routing Code" value={fullParty?.ifsc_code || fullParty?.ifscCode} />
                      </div>
                    </section>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </Modal>
  );
};

export default PartyProfile;
