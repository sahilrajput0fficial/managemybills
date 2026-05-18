import React from 'react';
import { motion } from 'framer-motion';
import Button from '../../../../components/ui/Button';
import Badge from '../../../../components/ui/Badge';
import { Table, THead, TBody, TR, TH, TD } from '../../../../components/ui/Table';
import { Mail, Phone, MapPin, Edit3, Share2, MoreVertical } from 'lucide-react';

const ProfileHeader = ({ party, onEdit }) => {
  if (!party) return null;

  return (
    <div className="relative mb-8">
      <div className="flex flex-col md:flex-row md:items-end gap-6">
        {/* Lighter Avatar */}
        <div className="relative shrink-0">
          <div className="size-24 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-700 flex items-center justify-center text-3xl font-bold text-primary shadow-sm">
            {party.name?.charAt(0).toUpperCase()}
          </div>
          <div className="absolute -bottom-1 -right-1 size-5 rounded-full bg-emerald-500 border-2 border-white dark:border-slate-900 shadow-sm" />
        </div>

        {/* Identity & Contact */}
        <div className="flex-1 space-y-3">
          <div className="flex items-center gap-3 flex-wrap">
            <h1 className="text-2xl font-bold text-slate-900 dark:text-white tracking-tight">
              {party.name}
            </h1>
            <span className="px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 text-[11px] font-medium border border-slate-200/50 dark:border-slate-700/50">
              ID: {party.partyId || 'N/A'}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-5 text-sm text-slate-500 dark:text-slate-400">
            {party.mobile && (
              <div className="flex items-center gap-1.5 hover:text-primary transition-colors cursor-pointer group">
                <Phone className="size-3.5" />
                <span>{party.mobile}</span>
              </div>
            )}
            {party.email && (
              <div className="flex items-center gap-1.5 hover:text-primary transition-colors cursor-pointer group">
                <Mail className="size-3.5" />
                <span>{party.email}</span>
              </div>
            )}
            {party.address && (
              <div className="flex items-center gap-1.5 max-w-xs truncate">
                <MapPin className="size-3.5 text-slate-400" />
                <span>{party.address}</span>
              </div>
            )}
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-2 w-full md:w-auto justify-between md:justify-start">
          <button onClick={onEdit} className="flex flex-1 md:flex-none items-center justify-center gap-2 px-4 py-2 h-10 rounded-xl bg-primary text-white text-xs font-semibold hover:bg-primary/90 transition-all shadow-sm shadow-primary/20">
            <Edit3 className="size-3.5" />
            Edit Profile
          </button>
          <button className="p-2.5 rounded-xl border border-slate-200 dark:border-slate-800 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-all shrink-0">
            <Share2 className="size-4" />
          </button>
          <button className="p-2.5 rounded-xl border border-slate-200 dark:border-slate-800 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-all shrink-0">
            <MoreVertical className="size-4" />
          </button>
        </div>
      </div>
    </div>
  );
};

export default ProfileHeader;



