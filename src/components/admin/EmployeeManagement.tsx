/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { 
  Users, Shield, Plus, Trash2, Lock, Unlock, Mail, ShieldCheck, CheckSquare, Square
} from 'lucide-react';
import { TeamMember } from './adminTypes';
import { MOCK_TEAM } from './mockData';

interface EmployeeManagementProps {
  showToast: (msg: string) => void;
}

export default function EmployeeManagement({ showToast }: EmployeeManagementProps) {
  const [team, setTeam] = useState<TeamMember[]>(() => [...MOCK_TEAM]);
  const [selectedMember, setSelectedMember] = useState<TeamMember | null>(null);

  // New teammate form state
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [role, setRole] = useState<'Owner' | 'Administrator' | 'Operator' | 'Support'>('Operator');

  const handleAddMember = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !email) {
      showToast('⚠️ Name and Email are required.');
      return;
    }

    const created: TeamMember = {
      id: `team-${Date.now()}`,
      name,
      email,
      role,
      permissions: role === 'Owner' 
        ? ['all', 'read_orders', 'write_orders', 'read_inventory', 'write_inventory', 'read_support', 'write_support', 'read_ai', 'write_ai']
        : role === 'Administrator'
        ? ['read_orders', 'write_orders', 'read_inventory', 'write_inventory', 'read_support', 'write_support', 'read_ai']
        : role === 'Operator'
        ? ['read_orders', 'read_inventory', 'write_inventory']
        : ['read_support', 'write_support'],
      lastActive: 'Never active'
    };

    setTeam(prev => [...prev, created]);
    setName('');
    setEmail('');
    showToast(`👥 Successfully onboarded team member "${created.name}" with "${created.role}" specifications.`);
  };

  const handleDeleteMember = (id: string) => {
    setTeam(prev => prev.filter(m => m.id !== id));
    if (selectedMember?.id === id) {
      setSelectedMember(null);
    }
    showToast('🗑️ Teammate credentials revoked.');
  };

  const handleTogglePermission = (memberId: string, permission: string) => {
    setTeam(prev => prev.map(m => {
      if (m.id === memberId) {
        const hasPerm = m.permissions.includes(permission);
        const updatedPerms = hasPerm 
          ? m.permissions.filter(p => p !== permission) 
          : [...m.permissions, permission];
        
        const updatedMember = { ...m, permissions: updatedPerms };
        if (selectedMember?.id === memberId) {
          setSelectedMember(updatedMember);
        }
        showToast(`⚙️ Modified credentials for ${m.name}`);
        return updatedMember;
      }
      return m;
    }));
  };

  return (
    <div className="space-y-6">
      
      {/* Header bar */}
      <div className="bg-white border border-slate-100 p-6 rounded-3xl shadow-sm">
        <div>
          <h3 className="font-sans font-black text-slate-900 text-base">Employee & Access Role Matrices</h3>
          <p className="text-xs text-slate-400 font-mono mt-0.5">Control administrative access layers and team credentials</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

        {/* Column 1: Team listing roster */}
        <div className="bg-white border border-slate-100 rounded-3xl p-5 shadow-sm space-y-4">
          <span className="text-xs font-mono font-bold text-slate-800 flex items-center gap-1.5 border-b border-slate-50 pb-2">
            <Users className="w-4 h-4 text-indigo-500" />
            <span>Onboarded Staff ({team.length})</span>
          </span>

          <div className="space-y-3">
            {team.map((member) => (
              <div 
                key={member.id} 
                onClick={() => setSelectedMember(member)}
                className={`p-4 border rounded-2xl cursor-pointer transition-all flex justify-between items-center ${
                  selectedMember?.id === member.id 
                    ? 'border-indigo-600 bg-indigo-50/10 shadow-sm' 
                    : 'border-slate-100 hover:bg-slate-50'
                }`}
              >
                <div>
                  <h4 className="font-bold text-slate-950 text-xs">{member.name}</h4>
                  <span className="text-[9px] text-slate-400 font-mono block mt-0.5">{member.email}</span>
                </div>

                <div className="text-right space-y-1">
                  <span className="text-[9px] font-mono font-bold uppercase py-0.5 px-2 bg-indigo-50 text-indigo-700 border border-indigo-100 rounded-lg block max-w-max ml-auto">
                    {member.role}
                  </span>
                  <span className="text-[8px] text-slate-400 font-mono block">Active: {member.lastActive}</span>
                </div>
              </div>
            ))}
          </div>

          {/* Form adding team members */}
          <form onSubmit={handleAddMember} className="border-t border-slate-100 pt-4 space-y-3 text-xs">
            <span className="font-bold text-slate-900 block">Onboard new administrative partner</span>
            
            <div className="space-y-3">
              <input 
                type="text" 
                placeholder="Staff Full Name"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full bg-slate-50 border border-slate-100 py-2.5 px-3 rounded-xl outline-none"
              />
              <input 
                type="email" 
                placeholder="Teammate Email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-slate-50 border border-slate-100 py-2.5 px-3 rounded-xl outline-none"
              />
              <select 
                value={role}
                onChange={(e: any) => setRole(e.target.value)}
                className="w-full bg-slate-50 border border-slate-100 py-2.5 px-3 rounded-xl outline-none font-bold text-slate-700"
              >
                <option value="Administrator">Administrator (Global Admin)</option>
                <option value="Operator">Operator (Print beds control)</option>
                <option value="Support">Support specialist (Support inbox)</option>
              </select>
            </div>

            <button 
              type="submit"
              className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-2.5 rounded-xl text-xs flex items-center justify-center gap-2 cursor-pointer shadow-md"
            >
              <Plus className="w-4 h-4" />
              <span>Create Credentials</span>
            </button>
          </form>
        </div>

        {/* Column 2: Interactive Role matrix permission switches */}
        <div className="bg-white border border-slate-100 rounded-3xl p-6 shadow-sm lg:col-span-2 space-y-6 flex flex-col justify-between min-h-[400px]">
          
          {selectedMember ? (
            <div className="space-y-6">
              
              <div className="flex justify-between items-start border-b border-slate-50 pb-4">
                <div>
                  <span className="text-[10px] text-indigo-600 font-mono font-bold uppercase">System Access Settings for</span>
                  <h3 className="font-sans font-black text-slate-950 text-sm mt-0.5">{selectedMember.name}</h3>
                  <p className="text-[10px] text-slate-400 font-mono">Role class: {selectedMember.role} | Activity log: {selectedMember.lastActive}</p>
                </div>

                <button 
                  onClick={() => handleDeleteMember(selectedMember.id)}
                  className="flex items-center gap-1.5 bg-red-50 hover:bg-red-100 text-red-700 font-bold font-mono text-[9px] uppercase py-1.5 px-3 rounded-xl border border-red-200 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Revoke Staff Credentials</span>
                </button>
              </div>

              {/* Checkboxes List permissions */}
              <div className="space-y-3.5">
                <span className="text-xs font-mono font-bold text-slate-800 flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-indigo-600" />
                  <span>Interactive Permission Matrix</span>
                </span>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {[
                    { key: 'read_orders', label: 'View Fulfillment Orders' },
                    { key: 'write_orders', label: 'Modify Invoices / Statuses' },
                    { key: 'read_inventory', label: 'Read Warehouse Stock level' },
                    { key: 'write_inventory', label: 'Restock Raw Blanks' },
                    { key: 'read_support', label: 'View Customer Support Tickets' },
                    { key: 'write_support', label: 'Reply to support requests' },
                    { key: 'read_ai', label: 'Access AI Prompts Grounding' }
                  ].map((perm) => {
                    const isGranted = selectedMember.permissions.includes(perm.key) || selectedMember.permissions.includes('all');
                    return (
                      <button 
                        key={perm.key}
                        type="button"
                        disabled={selectedMember.role === 'Owner'}
                        onClick={() => handleTogglePermission(selectedMember.id, perm.key)}
                        className={`p-4 rounded-2xl border text-left flex justify-between items-center transition-all ${
                          isGranted 
                            ? 'border-emerald-100 bg-emerald-50/10 text-slate-900' 
                            : 'border-slate-100 bg-slate-50/20 text-slate-400'
                        }`}
                      >
                        <span className="text-xs font-bold font-sans">{perm.label}</span>
                        {isGranted ? (
                          <CheckSquare className="w-4 h-4 text-emerald-600 shrink-0" />
                        ) : (
                          <Square className="w-4 h-4 text-slate-300 shrink-0" />
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>

            </div>
          ) : (
            <div className="text-center py-20 space-y-3 flex-grow flex flex-col items-center justify-center">
              <Shield className="w-12 h-12 text-slate-300" />
              <h4 className="font-bold text-slate-900 text-sm">No Teammate Selected</h4>
              <p className="text-xs text-slate-400 max-w-xs mx-auto leading-relaxed">
                Choose a staff member from the employee list directory roster to inspect or customize active API permission access logs.
              </p>
            </div>
          )}

        </div>

      </div>

    </div>
  );
}
