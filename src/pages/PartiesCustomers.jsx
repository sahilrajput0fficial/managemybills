import React, { useState, useMemo } from 'react';
import Button from '../components/ui/Button';
import SalesFilters from '../components/sales/SalesFilters';
import PartiesTable from '../components/parties/PartiesTable';
import CreateParty from './CreateParty';
import BulkActionBar from '../components/ui/BulkActionBar';
import Pagination from '../components/ui/Pagination';
import Badge from '../components/ui/Badge';
import Dropdown from '../components/ui/Dropdown';
import ExportOptions from '../components/ui/ExportOptions';
import { customerService } from '../api/customerService';
import { useEffect } from 'react';

const PartiesCustomers = () => {
  const [selectedItems, setSelectedItems] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const itemsPerPage = 5;

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [dateRange, setDateRange] = useState({ start: '', end: '' });

  const [customers, setCustomers] = useState([]);


  useEffect(() => {
    const fetchCustomers = async () => {
      try {
        const result = await customerService.getCustomers(currentPage);
        const mappedData = Array.isArray(result) ? result : (result.data || []);

        const uiReadyData = mappedData.map(dbCust => ({
          ...dbCust,
          contact: dbCust.mobile || 'N/A',
          gstType: dbCust.reg_type || 'Unregistered',
          creditLimit: Number(dbCust.credit_limit) || 0,
          balance: Number(dbCust.opening_balance) || 0,
          dueDate: dbCust.opening_balance_date ? new Date(dbCust.opening_balance_date).toLocaleDateString() : 'N/A',
          status: dbCust.status || 'Active'
        }));

        setCustomers(uiReadyData);
      } catch (error) {
        console.error("Failed to load customers:", error);
      }
    };
    fetchCustomers();
  }, [currentPage]);

  // const customers = [
  //   { id: 'CUST-001', name: 'Acme Corp', contact: '9876543210', gstType: 'Registered', creditLimit: 100000, balance: 45000.00, dueDate: 'Nov 12, 2023', status: 'Active' },
  //   { id: 'CUST-002', name: 'Global Industries', contact: '9876543211', gstType: 'Registered', creditLimit: 50000, balance: 12500.00, dueDate: 'Oct 15, 2023', status: 'Active' },
  //   { id: 'CUST-003', name: 'Stark Ventures', contact: '9876543212', gstType: 'Composition', creditLimit: 20000, balance: 0.00, dueDate: 'Nov 18, 2023', status: 'Inactive' },
  //   { id: 'CUST-004', name: 'Wayne Ent.', contact: '9876543213', gstType: 'Unregistered', creditLimit: 10000, balance: 8500.50, dueDate: 'Nov 20, 2023', status: 'Active' },
  //   { id: 'CUST-005', name: 'Cyberdyne Systems', contact: '9876543214', gstType: 'Registered', creditLimit: 75000, balance: -500.00, dueDate: 'Nov 05, 2023', status: 'Active' },
  // ];



  const filteredItems = useMemo(() => {
    return customers.filter(item => {
      const matchesSearch = item.name.toLowerCase().includes(search.toLowerCase()) ||
        item.contact.includes(search);
      const matchesStatus = statusFilter === 'All' || item.status.toLowerCase() === statusFilter.toLowerCase();
      return matchesSearch && matchesStatus;
    });
  }, [search, statusFilter]);

  const handleSave = (data) => {
    console.log('Saved Customer:', data);
    setIsModalOpen(false);
  };

  const paginatedItems = useMemo(() => {
    // Backend handles the pagination offset natively, so we pass through filteredItems directly.
    return filteredItems;
  }, [filteredItems, currentPage]);

  const columns = [
    { header: 'Party Name', key: 'name', bold: true },
    { header: 'Contact', key: 'contact' },
    { header: 'GST Type', key: 'gstType' },
    { header: 'Credit Limit', key: 'creditLimit', align: 'right', price: true },
    { header: 'Balance', key: 'balance', align: 'right', price: true },
    { header: 'Due Date', key: 'dueDate' },
    {
      header: 'Action',
      align: 'right',
      render: (item) => (
        <Dropdown
          trigger={<button className="material-symbols-outlined z-50 text-slate-400 hover:text-slate-600 transition-colors">more_vert</button>}
          items={[
            { label: 'View Profile', icon: 'person' },
            { label: 'Edit Customer', icon: 'edit' },
            { label: 'View Ledger', icon: 'menu_book' },
            { label: 'Delete', icon: 'delete', variant: 'danger' },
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
        <div className="flex items-center gap-4">
          <ExportOptions onExport={(type) => console.log(`Exporting Customers as ${type}`)} />
          <Button variant='primary' onClick={() => setIsModalOpen(true)}>
            <span className="material-symbols-outlined text-lg mr-2 font-bold">person_add</span>
            Add Customer
          </Button>
        </div>
      </div>

      <SalesFilters
        search={search}
        onSearchChange={setSearch}
        status={statusFilter}
        onStatusChange={setStatusFilter}
        onReset={() => { setSearch(''); setStatusFilter('All'); }}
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
          selectedItems={selectedItems}
          onSelectionChange={(id) => setSelectedItems(prev => prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id])}
          onToggleAll={() => setSelectedItems(selectedItems.length === paginatedItems.length ? [] : paginatedItems.map(i => i.id))}
          emptyStateTitle="No Customers Found"
          emptyStateDescription="Click the button to add your first customer."
          onAddClick={() => setIsModalOpen(true)}
        />
        <Pagination
          currentPage={currentPage}
          totalItems={filteredItems.length}
          itemsPerPage={itemsPerPage}
          onPageChange={setCurrentPage}
        />
      </div>

      <CreateParty
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSave={handleSave}
        type="Customer"
      />
    </div>
  );
};

export default PartiesCustomers;
