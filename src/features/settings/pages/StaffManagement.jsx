import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Card from '../../../components/ui/Card';
import Button from '../../../components/ui/Button';
import Badge from '../../../components/ui/Badge';
import { Table, THead, TBody, TR, TH, TD } from '../../../components/ui/Table';

const StaffManagement = () => {
    const navigate = useNavigate();
    const [staff, setStaff] = useState([
        { id: 1, name: 'Sahil Rajput', email: 'sahil@example.com', role: 'Owner', status: 'Active' },
        { id: 2, name: 'Alex Smith', email: 'alex@example.com', role: 'Admin', status: 'Active' },
        { id: 3, name: 'Jane Doe', email: 'jane@example.com', role: 'Staff', status: 'Active' },
        { id: 4, name: 'Michael Ross', email: 'michael@example.com', role: 'Staff', status: 'Inactive' },
    ]);

    return (
        <div className="max-w-6xl mx-auto space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-500 pb-20 text-left">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 shrink-0">
                <div className="flex items-start gap-4">
                    <Button 
                        variant="outline" 
                        size="sm" 
                        onClick={() => navigate('/settings')}
                        className="mt-1 h-10 w-10 p-0 rounded-xl"
                    >
                        <span className="material-symbols-outlined font-bold">arrow_back</span>
                    </Button>
                    <div className="space-y-1">
                        <h2 className="text-xl font-bold text-slate-900 dark:text-white">Staff Management</h2>
                        <p className="text-xs text-slate-500 mt-0.5">Manage team members, roles, and access control for your workspace.</p>
                    </div>
                </div>
                <Button className="px-6 flex items-center gap-2">
                    <span className="material-symbols-outlined text-lg">person_add</span>
                    Add Team Member
                </Button>
            </div>

            <div className="grid grid-cols-1 gap-6">
                {/* Statistics */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    <Card title="Total Staff" value={staff.length} icon="groups" iconColor="blue" />
                    <Card title="Admins" value="2" icon="admin_panel_settings" iconColor="emerald" />
                    <Card title="Active Now" value="3" icon="online_prediction" iconColor="amber" />
                    <Card title="Open Invites" value="0" icon="mail" iconColor="primary" />
                </div>

                {/* Staff Table */}
                <Card className="p-0 border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden bg-white dark:bg-slate-800">
                    <Table>
                        <THead className="bg-slate-50 dark:bg-slate-900/50">
                            <TR>
                                <TH className="w-16">Avatar</TH>
                                <TH>Member Name</TH>
                                <TH>Email Address</TH>
                                <TH>Role</TH>
                                <TH>Status</TH>
                                <TH className="text-right">Actions</TH>
                            </TR>
                        </THead>
                        <TBody>
                            {staff.map((member) => (
                                <TR key={member.id} className="group hover:bg-slate-50/50 dark:hover:bg-slate-900/30 transition-colors">
                                    <TD>
                                        <div className="size-9 rounded-full bg-slate-100 dark:bg-slate-900 flex items-center justify-center text-slate-500 font-bold text-[10px]">
                                            {member.name.split(' ').map(n => n[0]).join('')}
                                        </div>
                                    </TD>
                                    <TD>
                                        <p className="text-sm font-bold text-slate-900 dark:text-white">{member.name}</p>
                                    </TD>
                                    <TD className="text-sm text-slate-500 font-medium">{member.email}</TD>
                                    <TD>
                                        <Badge variant="subtle" className={`border-none font-bold text-[10px] ${
                                            member.role === 'Owner' ? 'bg-indigo-100 text-indigo-600 dark:bg-indigo-900/20' :
                                            member.role === 'Admin' ? 'bg-emerald-100 text-emerald-600 dark:bg-emerald-900/20' :
                                            'bg-slate-100 text-slate-500 dark:bg-slate-800'
                                        }`}>
                                            {member.role}
                                        </Badge>
                                    </TD>
                                    <TD>
                                        <div className="flex items-center gap-2">
                                            <div className={`size-1.5 rounded-full ${member.status === 'Active' ? 'bg-emerald-500' : 'bg-slate-400'}`}></div>
                                            <span className={`text-[10px] font-bold uppercase tracking-wider ${member.status === 'Active' ? 'text-emerald-500' : 'text-slate-500'}`}>
                                                {member.status}
                                            </span>
                                        </div>
                                    </TD>
                                    <TD className="text-right">
                                        <div className="flex justify-end gap-2">
                                            <Button variant="ghost" size="sm" className="size-8 p-0 rounded-lg">
                                                <span className="material-symbols-outlined text-lg">edit</span>
                                            </Button>
                                            <Button variant="ghost" size="sm" className="size-8 p-0 rounded-lg text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-900/20">
                                                <span className="material-symbols-outlined text-lg">delete</span>
                                            </Button>
                                        </div>
                                    </TD>
                                </TR>
                            ))}
                        </TBody>
                    </Table>
                </Card>
            </div>
        </div>
    );
};

export default StaffManagement;



