/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { 
  FileText, Search, Download, ShieldAlert, CheckCircle, Terminal, 
  User, RefreshCw, Layers, SlidersHorizontal
} from 'lucide-react';
import { AuditLog } from './adminTypes';
import { MOCK_AUDIT_LOGS } from './mockData';

interface AuditLogCenterProps {
  showToast: (msg: string) => void;
}

export default function AuditLogCenter({ showToast }: AuditLogCenterProps) {
  const [logs] = useState<AuditLog[]>(() => [...MOCK_AUDIT_LOGS]);
  const [searchQuery, setSearchQuery] = useState('');
  const [operatorFilter, setOperatorFilter] = useState('All');

  // Filter core
  const filteredLogs = logs.filter(l => {
    const matchesSearch = l.action.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          l.metadata?.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesOperator = operatorFilter === 'All' || l.administrator === operatorFilter;
    return matchesSearch && matchesOperator;
  });

  const handleExportLogs = () => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(filteredLogs, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute("href",     dataStr);
    downloadAnchor.setAttribute("download", "printcraft_audit_system_logs.json");
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
    showToast('📥 Downloaded full active session audit trail logs as JSON.');
  };

  return (
    <div className="space-y-6">
      
      {/* Search and filters toolbar */}
      <div className="bg-white border border-slate-100 p-6 rounded-3xl shadow-sm flex flex-col md:flex-row justify-between gap-4">
        
        {/* Left search */}
        <div className="relative flex-grow max-w-md">
          <Search className="absolute top-1/2 left-4 -translate-y-1/2 text-slate-400 w-4 h-4" />
          <input 
            type="text" 
            placeholder="Search operational audits by action title or metadata details..." 
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-slate-50 border border-slate-100 py-2.5 pl-11 pr-4 rounded-xl text-xs outline-none focus:bg-white"
          />
        </div>

        {/* Filters and export buttons */}
        <div className="flex gap-3">
          <select 
            value={operatorFilter}
            onChange={(e) => setOperatorFilter(e.target.value)}
            className="bg-slate-50 border border-slate-100 rounded-xl px-4 py-2.5 text-xs font-mono font-bold text-slate-700 outline-none"
          >
            <option value="All">All Operators</option>
            <option value="Alexander Owner">Alexander Owner</option>
            <option value="Diaz Fulfillment Lead">Diaz Fulfillment Lead</option>
            <option value="Marcus Vance">Marcus Vance</option>
            <option value="Claire Dubois">Claire Dubois</option>
          </select>

          <button 
            onClick={handleExportLogs}
            className="flex items-center gap-1.5 bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs font-mono py-2.5 px-4 rounded-xl shadow-md transition-all cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export Audits</span>
          </button>
        </div>

      </div>

      {/* Audit table feed */}
      <div className="bg-white border border-slate-100 rounded-3xl shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-100 text-slate-400 font-mono font-bold uppercase py-4">
                <th className="py-4 pl-6">Execution Timestamp</th>
                <th className="py-4">Security Class</th>
                <th className="py-4">Teammate Administrator</th>
                <th className="py-4">Operational Action</th>
                <th className="py-4 pr-6">Database telemetry payload metadata</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-medium font-mono text-slate-600">
              {filteredLogs.map((log) => {
                const isWrite = log.action.toLowerCase().includes('update') || 
                                log.action.toLowerCase().includes('generate') || 
                                log.action.toLowerCase().includes('create') || 
                                log.action.toLowerCase().includes('restock');
                return (
                  <tr key={log.id} className="hover:bg-slate-50/50 transition-colors">
                    
                    {/* Timestamp */}
                    <td className="py-4 pl-6 text-slate-400">{log.timestamp}</td>

                    {/* Security Class */}
                    <td className="py-4">
                      <span className={`text-[9px] font-bold uppercase py-0.5 px-2 rounded-lg border ${
                        isWrite ? 'bg-amber-50 text-amber-700 border-amber-200' : 'bg-indigo-50 text-indigo-700 border-indigo-250'
                      }`}>
                        {isWrite ? 'MUTATION' : 'READ'}
                      </span>
                    </td>

                    {/* Operator */}
                    <td className="py-4 text-slate-900 font-sans font-bold flex items-center gap-2">
                      <div className="w-6 h-6 rounded-full bg-slate-100 flex items-center justify-center shrink-0">
                        <User className="w-3 h-3 text-slate-500" />
                      </div>
                      <span>{log.administrator}</span>
                    </td>

                    {/* Action */}
                    <td className="py-4 font-bold text-indigo-700 font-sans">{log.action}</td>

                    {/* Metadata telemetry */}
                    <td className="py-4 pr-6 text-slate-400 text-[10px] max-w-[250px] truncate" title={log.metadata}>
                      {log.metadata || 'N/A'}
                    </td>

                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
}
