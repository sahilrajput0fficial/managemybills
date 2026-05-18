import React, { useState, useMemo, useEffect, useRef } from 'react';
import Button from '../../../components/ui/Button';
import SalesFilters from '../../../components/sales/SalesFilters';
import PartiesTable from '../../parties/components/PartiesTable';
import CreateParty from '../../parties/components/CreateParty';
import BulkActionBar from '../../../components/ui/BulkActionBar';
import Pagination from '../../../components/ui/Pagination';
import Badge from '../../../components/ui/Badge';
import Dropdown from '../../../components/ui/Dropdown';
import ExportOptions from '../../../components/ui/ExportOptions';
import { useDispatch, useSelector } from 'react-redux';
import { selectActiveCompany } from '../../../store/slices/companySlice';
import { fetchCustomers, setCurrentPage, resetCustomerState, deleteCustomer } from '../../../store/slices/customerSlice';
import PartyProfile from '../../parties/components/PartyProfile';
import FeatureGate from '../../../components/FeatureGate';
import { PLAN_LEVELS, FEATURE_KEYS } from '../../../constants/plans';

const PartiesCustomers = () => {
  const dispatch = useDispatch();
  const {
    items: customers,
    totalItems,
    currentPage,
    loading
  } = useSelector(state => state.customer);

  console.log(customers,totalItems);

  const [selectedItems, setSelectedItems] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const itemsPerPage = 10;

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [dateRange, setDateRange] = useState({ start: '', end: '' });

  const activeCompany = useSelector(selectActiveCompany);

  const activeCompanyId = activeCompany?._id || activeCompany?.id;
  const lastCompanyId = useRef(null);

  useEffect(() => {
    if (!activeCompanyId || activeCompanyId === 'default') return;

    // Detect company change
    if (lastCompanyId.current && lastCompanyId.current !== activeCompanyId) {
      lastCompanyId.current = activeCompanyId;
      dispatch(resetCustomerState());

      // If we're already on page 1, reset won't change the page dependency, 
      // so we must trigger the fetch for the new company manually here.
      if (currentPage === 1) {
        dispatch(fetchCustomers({
          page: 1,
          limit: itemsPerPage,
          companyId: activeCompanyId
        }));
      }
      return;
    }

    lastCompanyId.current = activeCompanyId;

    dispatch(fetchCustomers({
      page: currentPage,
      limit: itemsPerPage,
      companyId: activeCompanyId
    }));
  }, [activeCompanyId, currentPage, dispatch]);

  // const customers = [
  //   { id: 'CUST-001', name: 'Acme Corp', contact: '9876543210', gstType: 'Registered', creditLimit: 100000, balance: 45000.00, dueDate: 'Nov 12, 2023', status: 'Active' },
  //   { id: 'CUST-002', name: 'Global Industries', contact: '9876543211', gstType: 'Registered', creditLimit: 50000, balance: 12500.00, dueDate: 'Oct 15, 2023', status: 'Active' },
  //   { id: 'CUST-003', name: 'Stark Ventures', contact: '9876543212', gstType: 'Composition', creditLimit: 20000, balance: 0.00, dueDate: 'Nov 18, 2023', status: 'Inactive' },
  //   { id: 'CUST-004', name: 'Wayne Ent.', contact: '9876543213', gstType: 'Unregistered', creditLimit: 10000, balance: 8500.50, dueDate: 'Nov 20, 2023', status: 'Active' },
  //   { id: 'CUST-005', name: 'Cyberdyne Systems', contact: '9876543214', gstType: 'Registered', creditLimit: 75000, balance: -500.00, dueDate: 'Nov 05, 2023', status: 'Active' },
  // ];





  const filteredCustomers = useMemo(() => {
    return customers.filter(item => {
      const matchesSearch = (item.name || '').toLowerCase().includes(search.toLowerCase()) ||
        (item.contact || '').includes(search);
      const matchesStatus = statusFilter === 'All' || (item.status || '').toLowerCase() === statusFilter.toLowerCase();
      return matchesSearch && matchesStatus;
    });
  }, [search, statusFilter, customers]);

  const paginatedItems = useMemo(() => {
    return filteredCustomers;
  }, [filteredCustomers]);

  const columns = [
    { header: 'Party Name', key: 'name', bold: true },
    { header: 'Contact', key: 'contact' },
    { header: 'GST Type', key: 'gstType' },
    { header: 'Credit Limit', key: 'creditLimit', align: 'right', price: true },
    { header: 'Balance', key: 'balance', align: 'right', price: true },
    { header: 'Due Date', key: 'dueDate' },
    {
      header: 'Status', key: 'status', render: (item) => {
        if (item.status === 'Active') {
          return <span className='text-[10px] font-black px-2 py-0.5 rounded uppercase tracking-wider bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400'>{item.status}</span>
        }
        else if (item.status === 'Inactive') {
          return <span className='text-[10px] font-black px-2 py-0.5 rounded uppercase tracking-wider bg-rose-100 text-rose-700 dark:bg-rose-900/30 dark:text-rose-400'>{item.status}</span>
        }
        else {
          return <span className='text-[10px] font-black px-2 py-0.5 rounded uppercase tracking-wider bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400'>{item.status}</span>
        }
      }
    },
    {
      header: 'Action',
      align: 'right',
      render: (item) => (
        <Dropdown
          trigger={<button className="material-symbols-outlined z-50 text-slate-400 hover:text-slate-600 transition-colors">more_vert</button>}
          items={[
            {
              label: 'View Profile',
              icon: 'person',
              onClick: () => {
                setSelectedCustomer(item);
                setIsProfileOpen(true);
              }
            },
            { label: 'Edit Customer', icon: 'edit' },
            { label: 'View Ledger', icon: 'menu_book' },
            { 
              label: 'Delete', 
              icon: 'delete', 
              variant: 'danger',
              onClick: async () => {
                if (confirm(`Are you sure you want to delete "${item.name}"? It will be moved to the Recycle Bin.`)) {
                  try {
                    await dispatch(deleteCustomer(item.id)).unwrap();
                    alert('Customer moved to Recycle Bin');
                  } catch (err) {
                    alert(err || 'Failed to delete customer');
                  }
                }
              }
            },
          ]}
        />
      )
    },
  ];

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-500 pb-10">
      <nav className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-widest text-slate-400">
        <span>Parties</span>
        <span className="material-symbols-outlined text-xs">chevron_right</span>
        <span className="text-slate-900 dark:text-white">Customers</span>
      </nav>

      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">Customers</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Manage your customer list and outstanding balances.</p>
        </div>
        <div className="flex items-center gap-2 w-full md:w-auto justify-between md:justify-start">
          <div className="flex-1 md:flex-none">
            <FeatureGate feature={FEATURE_KEYS.DATA_EXPORT_IMPORT} mode="lock">
              <ExportOptions onExport={(type) => console.log(`Exporting Customers as ${type}`)} />
            </FeatureGate>
          </div>
          <Button variant='primary' onClick={() => setIsModalOpen(true)} className="flex-1 md:flex-none justify-center">
            <span className="material-symbols-outlined text-lg mr-2 font-bold">person_add</span>
            Add Customer
          </Button>
        </div>
      </div>
      <SalesFilters
        search={search}
        onSearchChange={setSearch}
        status={statusFilter}
        statuses={['All', 'Active', 'Inactive']}
        onStatusChange={setStatusFilter}
        dateRange={dateRange}
        onDateRangeChange={setDateRange}
        onReset={() => { setSearch(''); setStatusFilter('All'); setDateRange({ start: '', end: '' }); }}
        placeholder="Search customers by name, mobile or GSTIN..."
      />



      <BulkActionBar
        selectedCount={selectedItems.length}
        onClear={() => setSelectedItems([])}
        actions={[{ label: 'Delete Selected', icon: 'delete', variant: 'danger' }]}
      />

      <div className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm overflow-hidden">
        <PartiesTable
          columns={columns}
          data={paginatedItems}
          loading={loading}
          selectedItems={selectedItems}
          onSelectionChange={(id) => setSelectedItems(prev => prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id])}
          onToggleAll={() => setSelectedItems(selectedItems.length === paginatedItems.length ? [] : paginatedItems.map(i => i.id))}
          emptyStateTitle="No Customers Found"
          emptyStateDescription="Click the button to add your first customer."
          onAddClick={() => setIsModalOpen(true)}
        />
        {!loading && (
          <Pagination
            currentPage={currentPage}
            totalItems={totalItems}
            itemsPerPage={itemsPerPage}
            onPageChange={(page) => dispatch(setCurrentPage(page))}
          />
        )}
      </div>

      <CreateParty
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSave={() => {
          if (activeCompanyId !== 'default') {
            dispatch(fetchCustomers({
              page: currentPage,
              limit: itemsPerPage,
              companyId: activeCompanyId
            }));
            
            // In the consolidated effect, loadCustomers is handled by dependencies, 
            // but if we had a manual trigger, we'd guard it.
            // Actually, after a save, we might want to manually refresh.
            // But my effect depends on currentPage...
          }
        }}
        type="Customer"
      />

      <PartyProfile
        isOpen={isProfileOpen}
        onClose={() => setIsProfileOpen(false)}
        party={selectedCustomer}
      />
    </div>
  );
};

export default PartiesCustomers;



