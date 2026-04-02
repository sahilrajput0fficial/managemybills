import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Card from '../../../components/ui/Card';
import Button from '../../../components/ui/Button';
import Input from '../../../components/ui/Input';
import Select from '../../../components/ui/Select';
import Badge from '../../../components/ui/Badge';
import { Table, THead, TBody, TR, TH, TD } from '../../../components/ui/Table';
import Modal from '../../../components/ui/Modal';
import Pagination from '../../../components/ui/Pagination';

const SystemLogs = () => {
    const navigate = useNavigate();
    const [searchQuery, setSearchQuery] = useState('');
    const [filterLevel, setFilterLevel] = useState('all');
    const [selectedLog, setSelectedLog] = useState(null);
    const [currentPage, setCurrentPage] = useState(1);
    const itemsPerPage = 8;

    const logs = [
        {
            id: 'LOG-001',
            timestamp: '15 Mar 2026, 02:22 PM',
            level: 'info',
            user: 'Sahil Rajput',
            action: 'LOGIN_SUCCESS',
            module: 'AUTH',
            message: 'User successfully logged in from IP 192.168.1.1',
            details: {
                userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36...',
                location: 'New Delhi, India',
                sessionId: 'sess_9283kdn293'
            }
        },
        {
            id: 'LOG-002',
            timestamp: '15 Mar 2026, 02:25 PM',
            level: 'info',
            user: 'Sahil Rajput',
            action: 'INVOICE_CREATED',
            module: 'SALES',
            message: 'New invoice INV-2024-001 created for customer John Doe',
            details: {
                invoiceId: 'INV-2024-001',
                amount: 3000,
                partyId: 'CUST-882'
            }
        },
        {
            id: 'LOG-003',
            timestamp: '15 Mar 2026, 02:30 PM',
            level: 'warning',
            user: 'System',
            action: 'BACKUP_SKIPPED',
            module: 'SYSTEM',
            message: 'Automated backup skipped due to high server load',
            details: {
                loadAverage: '4.52',
                nextRetry: '15 Mar 2026, 03:30 PM'
            }
        },
        {
            id: 'LOG-004',
            timestamp: '15 Mar 2026, 02:45 PM',
            level: 'error',
            user: 'Admin',
            action: 'GST_API_FAILURE',
            module: 'COMPLIANCE',
            message: 'GSTR-1 verification failed: API Timeout',
            details: {
                errorCode: 'ETIMEDOUT',
                apiUrl: 'https://gst.gov.in/api/v1/verify',
                attempts: 3
            }
        },
        {
            id: 'LOG-005',
            timestamp: '15 Mar 2026, 03:05 PM',
            level: 'critical',
            user: 'System',
            action: 'SECURITY_ALERT',
            module: 'SECURITY',
            message: 'Multiple failed login attempts detected for user "root"',
            details: {
                attempts: 15,
                sourceIp: '45.12.33.102',
                actionTaken: 'IP_BLOCKED'
            }
        },
        {
            id: 'LOG-006',
            timestamp: '15 Mar 2026, 03:10 PM',
            level: 'info',
            user: 'Sahil Rajput',
            action: 'GST_SETTING_UPDATED',
            module: 'SETTINGS',
            message: 'GST registration details updated for active company',
            details: { field: 'GSTIN', oldValue: 'Unregistered', newValue: '07AAAAA0000A1Z5' }
        },
        {
            id: 'LOG-007',
            timestamp: '15 Mar 2026, 03:15 PM',
            level: 'info',
            user: 'Sahil Rajput',
            action: 'BULK_IMPORT',
            module: 'UTILITIES',
            message: 'Bulk import of 150 items completed successfully',
            details: { successCount: 150, failureCount: 0, fileSource: 'items_v2.csv' }
        },
        {
            id: 'LOG-008',
            timestamp: '15 Mar 2026, 03:20 PM',
            level: 'warning',
            user: 'Admin',
            action: 'LOW_STOCK_ALERT',
            module: 'INVENTORY',
            message: 'Item "Syrotech ONT" reached reorder level (5 units left)',
            details: { itemId: 'ITEM-902', currentStock: 5, minLevel: 10 }
        }
    ];

    const filteredLogs = logs.filter(log => {
        const matchesSearch = log.message.toLowerCase().includes(searchQuery.toLowerCase()) || 
                             log.user.toLowerCase().includes(searchQuery.toLowerCase()) ||
                             log.action.toLowerCase().includes(searchQuery.toLowerCase());
        const matchesLevel = filterLevel === 'all' || log.level === filterLevel;
        return matchesSearch && matchesLevel;
    });

    const paginatedLogs = filteredLogs.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

    const handleAction = (log) => {
        setSelectedLog(log);
    };

    return (
        <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-500 pb-10 text-left">
            {/* Breadcrumb */}
            <nav className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-widest text-slate-400">
                <span>Settings</span>
                <span className="material-symbols-outlined text-xs">chevron_right</span>
                <span className="text-slate-900 dark:text-white">Audit Logs</span>
            </nav>

            {/* Header & Actions */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">Audit Logs</h1>
                    <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Track and monitor every critical action within your workspace.</p>
                </div>
                <div className="flex items-center gap-4">
                    <Button variant="outline" className="shadow-sm bg-white dark:bg-slate-800">
                        <span className="material-symbols-outlined text-lg text-slate-400 mr-2">upload</span>
                        Export Logs
                    </Button>
                    <Button variant='danger' className='shrink-0'>
                        <span className="material-symbols-outlined text-lg mr-2 font-bold">delete_sweep</span>
                        Clear All
                    </Button>
                </div>
            </div>

            {/* Stats Summary - KPI Cards inside standardized container if needed, but Sales uses them at top */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <Card title="Total Activities" value={logs.length} icon="history" iconColor="blue" />
                <Card title="Critical Events" value="1" icon="security" iconColor="rose" trend="down" trendValue="10%" />
                <Card title="Active Sessions" value="4" icon="group" iconColor="emerald" />
                <Card title="Failed Tasks" value="1" icon="error_outline" iconColor="amber" />
            </div>

            {/* Filters Row - Following SalesFilters pattern */}
            <div className="p-4 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl shadow-sm flex flex-col md:flex-row items-center gap-4 transition-all duration-300">
                <div className="flex-1 w-full">
                    <Input 
                        placeholder="Search logs by message, user or action..." 
                        icon="search"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="h-10"
                    />
                </div>
                <div className="flex items-center gap-3 w-full md:w-auto">
                    <Select 
                        value={filterLevel}
                        onChange={(e) => setFilterLevel(e.target.value)}
                        options={[
                            { label: 'All Levels', value: 'all' },
                            { label: 'Information', value: 'info' },
                            { label: 'Warning', value: 'warning' },
                            { label: 'Error', value: 'error' },
                            { label: 'Critical', value: 'critical' }
                        ]}
                        className="w-full md:w-48"
                    />
                    <Button variant="outline" className="h-10 px-4 gap-2 bg-white hover:bg-slate-50 border-slate-200 shadow-sm">
                        <span className="material-symbols-outlined text-sm">filter_alt</span>
                        Filters
                    </Button>
                </div>
            </div>

            {/* Table Container - Standardized Wrapper */}
            <div className="flex flex-col bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm overflow-hidden transition-colors duration-300">
                <div className="overflow-x-auto">
                    <Table className="border-none rounded-none w-full">
                        <THead>
                            <TR className="bg-slate-50 dark:bg-slate-900/50 border-b border-slate-200 dark:border-slate-700">
                                <TH className="px-6 py-4 text-left whitespace-nowrap">Timestamp</TH>
                                <TH className="px-6 py-4 text-left whitespace-nowrap">Level</TH>
                                <TH className="px-6 py-4 text-left whitespace-nowrap">User</TH>
                                <TH className="px-6 py-4 text-left whitespace-nowrap">Action</TH>
                                <TH className="px-6 py-4 text-left whitespace-nowrap">Message</TH>
                                <TH className="px-6 py-4 text-right whitespace-nowrap">Action</TH>
                            </TR>
                        </THead>
                        <TBody>
                            {paginatedLogs.map((log) => (
                                <TR key={log.id} className="transition-colors border-b border-slate-100 dark:border-slate-800 last:border-0 hover:bg-slate-50/50 dark:hover:bg-slate-900/50">
                                    <TD className="px-6 py-4 text-[11px] font-mono text-slate-500 whitespace-nowrap">{log.timestamp}</TD>
                                    <TD className="px-6 py-4">
                                        <Badge variant={
                                            log.level === 'info' ? 'confirmed' : 
                                            log.level === 'warning' ? 'pending' : 
                                            log.level === 'error' ? 'overdue' : 
                                            log.level === 'critical' ? 'cancelled' : 'draft'
                                        }>
                                            {log.level.toUpperCase()}
                                        </Badge>
                                    </TD>
                                    <TD className="px-6 py-4 text-xs font-bold text-slate-700 dark:text-slate-300">
                                        <div className="flex items-center gap-2">
                                            <div className="size-6 rounded-full bg-primary/10 flex items-center justify-center text-[10px] font-black text-primary">
                                                {log.user.split(' ').map(n => n[0]).join('')}
                                            </div>
                                            {log.user}
                                        </div>
                                    </TD>
                                    <TD className="px-6 py-4">
                                        <span className="text-[10px] font-black uppercase text-slate-900 dark:text-white bg-slate-100 dark:bg-slate-800 px-2.5 py-1 rounded-md border border-slate-200 dark:border-slate-700 tracking-tighter">
                                            {log.action}
                                        </span>
                                    </TD>
                                    <TD className="px-6 py-4 text-xs text-slate-600 dark:text-slate-400 font-medium min-w-[300px]">
                                        {log.message}
                                    </TD>
                                    <TD className="px-6 py-4 text-right">
                                        <button 
                                            onClick={() => handleAction(log)}
                                            className="material-symbols-outlined text-slate-400 hover:text-primary transition-colors cursor-pointer"
                                        >
                                            visibility
                                        </button>
                                    </TD>
                                </TR>
                            ))}
                        </TBody>
                    </Table>
                </div>

                {/* Pagination Footer - Standardized */}
                <Pagination 
                    currentPage={currentPage}
                    totalItems={filteredLogs.length}
                    itemsPerPage={itemsPerPage}
                    onPageChange={setCurrentPage}
                />
            </div>

            {/* Detail Modal */}
            <Modal
                isOpen={!!selectedLog}
                onClose={() => setSelectedLog(null)}
                title="Audit Event Technical Details"
                footer={<Button onClick={() => setSelectedLog(null)}>Close Trace</Button>}
            >
                {selectedLog && (
                    <div className="space-y-6">
                        <div className="flex items-center justify-between p-4 bg-slate-50 dark:bg-slate-900/50 rounded-2xl border border-slate-100 dark:border-slate-800">
                            <div className="space-y-1">
                                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest leading-none">Entry ID</p>
                                <p className="text-sm font-black text-slate-900 dark:text-white">{selectedLog.id}</p>
                            </div>
                            <div className="text-right space-y-1">
                                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest leading-none">Module</p>
                                <p className="text-sm font-black text-slate-900 dark:text-white">{selectedLog.module}</p>
                            </div>
                        </div>

                        <div className="space-y-3">
                             <div className="flex items-center gap-2">
                                 <span className="material-symbols-outlined text-primary text-base">code</span>
                                 <p className="text-[10px] font-black text-slate-900 dark:text-white uppercase tracking-widest">Metadata JSON Payload</p>
                             </div>
                             <div className="bg-slate-900 p-6 rounded-2xl border border-slate-800 shadow-inner">
                                <pre className="text-[11px] font-mono text-emerald-400 leading-relaxed overflow-x-auto">
                                    {JSON.stringify(selectedLog.details, null, 4)}
                                </pre>
                             </div>
                        </div>

                        <div className="p-4 bg-primary/5 rounded-2xl border border-primary/10 flex items-start gap-4">
                            <div className="size-10 rounded-xl bg-white dark:bg-slate-900 shadow-sm flex items-center justify-center shrink-0">
                                <span className="material-symbols-outlined text-primary">verified_user</span>
                            </div>
                            <div className="space-y-1 font-bold">
                                <p className="text-xs text-slate-900 dark:text-white">Tamper-Proof Verification</p>
                                <p className="text-[10px] text-slate-500 font-medium leading-relaxed">
                                    This audit trail is immutable. The entry was cryptographically locked at {selectedLog.timestamp} and verified by the host kernel.
                                </p>
                            </div>
                        </div>
                    </div>
                )}
            </Modal>
        </div>
    );
};

export default SystemLogs;



