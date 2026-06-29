/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { 
  Search, Download, User, ShoppingBag, FolderHeart, Heart, 
  MapPin, HelpCircle, FileText, ArrowUpRight, Ban, CheckCircle, Save
} from 'lucide-react';
import { Order } from '../../types';

interface CustomerManagementProps {
  orders: Order[];
  showToast: (msg: string) => void;
}

interface CustomerProfile {
  id: string;
  name: string;
  email: string;
  phone: string;
  avatar: string;
  lifetimeValue: number;
  totalOrders: number;
  accountStatus: 'Active' | 'VIP' | 'Flagged';
  shippingAddress: string;
  notes: string;
  wishlistCount: number;
  savedDesignsCount: number;
}

export default function CustomerManagement({ orders, showToast }: CustomerManagementProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedStatus, setSelectedStatus] = useState('All');
  
  // Selected Profile details modal
  const [activeCustomer, setActiveCustomer] = useState<CustomerProfile | null>(null);
  const [customerNotes, setCustomerNotes] = useState('');

  // Generous mock list of customers
  const [customers, setCustomers] = useState<CustomerProfile[]>([
    {
      id: 'cust-1',
      name: 'Sarah Jenkins',
      email: 'sarah.j@gmail.com',
      phone: '+1 (415) 882-9921',
      avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150&q=80',
      lifetimeValue: 1420.50,
      totalOrders: 6,
      accountStatus: 'VIP',
      shippingAddress: '1044 Mission St, San Francisco, CA 94103',
      notes: 'Prefers high definition DTG printing. Orders oversized fits specifically. Always leaves positive feedback on soft garments.',
      wishlistCount: 5,
      savedDesignsCount: 3
    },
    {
      id: 'cust-2',
      name: 'David Miller',
      email: 'dave.miller@yahoo.com',
      phone: '+1 (510) 542-8833',
      avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&q=80',
      lifetimeValue: 485.00,
      totalOrders: 3,
      accountStatus: 'Active',
      shippingAddress: '422 Telegraph Ave, Oakland, CA 94609',
      notes: 'Requests dual-sleeve embroidery branding checks. Sizing runs on M.',
      wishlistCount: 2,
      savedDesignsCount: 1
    },
    {
      id: 'cust-3',
      name: 'Apex Design Corp',
      email: 'logistics@apexdesign.com',
      phone: '+1 (800) 555-0199',
      avatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150&q=80',
      lifetimeValue: 8420.00,
      totalOrders: 18,
      accountStatus: 'VIP',
      shippingAddress: '88 Tech Way Suite B, San Jose, CA 95110',
      notes: 'B2B Wholesale client. Requires custom packaging slips and dual chest logos. Strict deadline enforcement.',
      wishlistCount: 12,
      savedDesignsCount: 8
    },
    {
      id: 'cust-4',
      name: 'Marcus Thorne',
      email: 'marcus.t@gmail.com',
      phone: '+1 (213) 482-1100',
      avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&q=80',
      lifetimeValue: 92.00,
      totalOrders: 1,
      accountStatus: 'Flagged',
      shippingAddress: '1244 Grand Ave, Los Angeles, CA 90015',
      notes: 'Initiated sizing chargeback during trial period. Flagged for strict pre-payment clearance checking.',
      wishlistCount: 0,
      savedDesignsCount: 1
    }
  ]);

  const handleOpenProfile = (c: CustomerProfile) => {
    setActiveCustomer(c);
    setCustomerNotes(c.notes);
  };

  const handleSaveNotes = () => {
    if (!activeCustomer) return;
    setCustomers(prev => prev.map(c => c.id === activeCustomer.id ? { ...c, notes: customerNotes } : c));
    setActiveCustomer(prev => prev ? { ...prev, notes: customerNotes } : null);
    showToast(`📝 Saved operator annotations for customer profile: ${activeCustomer.name}`);
  };

  const handleExportCustomer = (c: CustomerProfile) => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(c, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute("href",     dataStr);
    downloadAnchor.setAttribute("download", `customer_${c.id}_profile_export.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
    showToast(`📥 Exported customer record for ${c.name} as JSON.`);
  };

  // Search filter core
  const filteredCustomers = customers.filter(c => {
    const matchesSearch = c.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          c.email.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = selectedStatus === 'All' || c.accountStatus === selectedStatus;
    return matchesSearch && matchesStatus;
  });

  return (
    <div className="space-y-6">
      
      {/* 1. Filter bar */}
      <div className="bg-white border border-slate-100 p-6 rounded-3xl shadow-sm flex flex-col md:flex-row justify-between gap-4">
        
        {/* Left search */}
        <div className="relative flex-grow max-w-md">
          <Search className="absolute top-1/2 left-4 -translate-y-1/2 text-slate-400 w-4 h-4" />
          <input 
            type="text" 
            placeholder="Search customers by name, email, account status..." 
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-slate-50 border border-slate-100 py-2.5 pl-11 pr-4 rounded-xl text-xs outline-none focus:bg-white focus:border-indigo-500 transition-all text-slate-900"
          />
        </div>

        {/* Right filter select */}
        <div className="flex gap-3">
          <select 
            value={selectedStatus}
            onChange={(e) => setSelectedStatus(e.target.value)}
            className="bg-slate-50 border border-slate-100 rounded-xl px-4 py-2.5 text-xs font-mono font-bold text-slate-700 outline-none"
          >
            <option value="All">All Customer Statuses</option>
            <option value="VIP">VIP Tier</option>
            <option value="Active">Standard Active</option>
            <option value="Flagged">Flagged / Suspended</option>
          </select>
        </div>

      </div>

      {/* 2. Directory list table */}
      <div className="bg-white border border-slate-100 rounded-3xl shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-100 text-slate-400 font-mono font-bold uppercase py-4">
                <th className="py-4 pl-6">Client Identity</th>
                <th className="py-4">Status</th>
                <th className="py-4 font-mono">Total Orders</th>
                <th className="py-4 font-mono">Estimated Lifetime Value</th>
                <th className="py-4">Wishlist & Designs</th>
                <th className="py-4 text-right pr-6">Quick Profile Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-medium">
              {filteredCustomers.map((c) => (
                <tr key={c.id} className="hover:bg-slate-50/50 transition-colors text-slate-700">
                  
                  {/* Basic user info */}
                  <td className="py-4 pl-6 flex items-center gap-3">
                    <img 
                      src={c.avatar} 
                      alt={c.name} 
                      className="w-9 h-9 rounded-full object-cover border border-slate-100 shrink-0"
                      referrerPolicy="no-referrer"
                    />
                    <div>
                      <span className="font-bold text-slate-950 block leading-tight">{c.name}</span>
                      <span className="text-[10px] text-slate-400 font-mono block mt-0.5">{c.email}</span>
                    </div>
                  </td>

                  {/* Status */}
                  <td className="py-4">
                    <span className={`text-[9px] font-mono font-bold uppercase py-1 px-2.5 rounded-lg border ${
                      c.accountStatus === 'VIP' ? 'bg-amber-50 text-amber-700 border-amber-100' :
                      c.accountStatus === 'Flagged' ? 'bg-red-50 text-red-700 border-red-100' : 'bg-slate-50 text-slate-700 border-slate-100'
                    }`}>
                      {c.accountStatus}
                    </span>
                  </td>

                  {/* Total orders */}
                  <td className="py-4 font-mono text-slate-900 font-bold">{c.totalOrders} checkouts</td>

                  {/* LTV */}
                  <td className="py-4 text-emerald-600 font-bold text-sm">${c.lifetimeValue.toFixed(2)}</td>

                  {/* Wishlist and Saved Designs */}
                  <td className="py-4 space-y-0.5 text-[10px] text-slate-400 font-mono">
                    <p className="flex items-center gap-1"><Heart className="w-3 h-3 text-rose-400 shrink-0" /> <span>{c.wishlistCount} favorites</span></p>
                    <p className="flex items-center gap-1"><FolderHeart className="w-3 h-3 text-indigo-400 shrink-0" /> <span>{c.savedDesignsCount} vector designs</span></p>
                  </td>

                  {/* Actions */}
                  <td className="py-4 text-right pr-6">
                    <div className="flex justify-end gap-2">
                      <button 
                        onClick={() => handleOpenProfile(c)}
                        className="bg-slate-900 hover:bg-slate-800 text-white font-bold text-[10px] font-mono py-1.5 px-3.5 rounded-xl transition-all cursor-pointer"
                      >
                        Inspect Profile
                      </button>
                    </div>
                  </td>

                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 3. Customer Profile Sheet Drawer */}
      {activeCustomer && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/40 backdrop-blur-sm">
          <div className="w-full max-w-2xl bg-white border border-slate-100 rounded-3xl p-7 shadow-2xl space-y-6 relative max-h-[90vh] overflow-y-auto">
            <button 
              onClick={() => setActiveCustomer(null)}
              className="absolute top-4 right-4 p-1.5 hover:bg-slate-50 rounded-xl text-slate-400 cursor-pointer"
            >
              <Save className="w-5 h-5 opacity-0 pointer-events-none" /> {/* Spacer */}
              <span className="font-bold text-xs uppercase text-slate-400 hover:text-slate-900">Close</span>
            </button>

            {/* Header info */}
            <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4 pb-4 border-b border-slate-100">
              <div className="flex items-center gap-4">
                <img 
                  src={activeCustomer.avatar} 
                  alt={activeCustomer.name} 
                  className="w-14 h-14 rounded-full object-cover border-2 border-indigo-100"
                  referrerPolicy="no-referrer"
                />
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-lg font-black text-slate-950">{activeCustomer.name}</h3>
                    <span className="text-[9px] font-mono font-bold py-0.5 px-2 bg-indigo-50 text-indigo-700 rounded-full border border-indigo-100">{activeCustomer.accountStatus}</span>
                  </div>
                  <p className="text-[10px] text-slate-400 font-mono">ID Reference: {activeCustomer.id} | Phone: {activeCustomer.phone}</p>
                </div>
              </div>

              <button 
                onClick={() => handleExportCustomer(activeCustomer)}
                className="flex items-center gap-1.5 bg-slate-50 hover:bg-slate-100 border border-slate-100 py-1.5 px-3.5 rounded-xl text-xs font-mono font-bold text-slate-700 transition-all cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Export JSON Record</span>
              </button>
            </div>

            {/* Profile KPI blocks */}
            <div className="grid grid-cols-3 gap-4 text-center">
              <div className="bg-slate-50 p-3 rounded-2xl border border-slate-100">
                <span className="text-[9px] text-slate-400 font-mono font-bold uppercase block">LTV Spent</span>
                <span className="text-base font-black text-slate-950">${activeCustomer.lifetimeValue.toFixed(2)}</span>
              </div>
              <div className="bg-slate-50 p-3 rounded-2xl border border-slate-100">
                <span className="text-[9px] text-slate-400 font-mono font-bold uppercase block">Fulfillments</span>
                <span className="text-base font-black text-slate-950">{activeCustomer.totalOrders} checkouts</span>
              </div>
              <div className="bg-slate-50 p-3 rounded-2xl border border-slate-100">
                <span className="text-[9px] text-slate-400 font-mono font-bold uppercase block">Vector Assets</span>
                <span className="text-base font-black text-slate-950">{activeCustomer.savedDesignsCount} uploads</span>
              </div>
            </div>

            {/* Grid for details */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 text-xs text-slate-600">
              
              {/* Shipping & Contact details */}
              <div className="space-y-4">
                <div className="space-y-1.5">
                  <span className="text-[10px] text-slate-400 font-mono font-bold uppercase flex items-center gap-1.5"><MapPin className="w-3.5 h-3.5 text-slate-400" /> Shipping Destination Address</span>
                  <p className="bg-slate-50 p-3.5 rounded-2xl border border-slate-100 font-medium leading-relaxed">{activeCustomer.shippingAddress}</p>
                </div>

                <div className="space-y-1.5">
                  <span className="text-[10px] text-slate-400 font-mono font-bold uppercase flex items-center gap-1.5"><ShoppingBag className="w-3.5 h-3.5 text-slate-400" /> Recent Purchase Activity</span>
                  <div className="border border-slate-100 rounded-2xl divide-y divide-slate-50 overflow-hidden bg-slate-50/50">
                    {orders.filter(o => o.customerName === activeCustomer.name).map((o, idx) => (
                      <div key={idx} className="p-3 flex justify-between items-center">
                        <div>
                          <span className="font-mono font-bold text-slate-800">Order #{o.id}</span>
                          <span className="text-[9px] text-slate-400 font-mono block mt-0.5">{o.date} • {o.status}</span>
                        </div>
                        <span className="font-black text-slate-950">${o.total.toFixed(2)}</span>
                      </div>
                    ))}
                    {orders.filter(o => o.customerName === activeCustomer.name).length === 0 && (
                      <p className="p-3 text-[10px] text-slate-400 font-mono">No active session orders simulated yet.</p>
                    )}
                  </div>
                </div>
              </div>

              {/* Operator interactive notes annotation block */}
              <div className="space-y-3 flex flex-col justify-between">
                <div className="space-y-1.5">
                  <span className="text-[10px] text-slate-400 font-mono font-bold uppercase flex items-center gap-1.5"><FileText className="w-3.5 h-3.5 text-slate-400" /> Internal Operator Annotations</span>
                  <textarea 
                    value={customerNotes}
                    onChange={(e) => setCustomerNotes(e.target.value)}
                    rows={5}
                    placeholder="Write custom customer constraints, special fulfillment notes, or instructions here..."
                    className="w-full bg-slate-50 border border-slate-100 p-3 rounded-2xl outline-none focus:bg-white text-xs leading-relaxed"
                  />
                </div>

                <button 
                  type="button"
                  onClick={handleSaveNotes}
                  className="w-full bg-slate-900 hover:bg-slate-800 text-white font-bold py-2.5 rounded-xl text-xs flex items-center justify-center gap-2 cursor-pointer shadow-md"
                >
                  <Save className="w-4 h-4" />
                  <span>Update Notes Manifest</span>
                </button>
              </div>

            </div>

          </div>
        </div>
      )}

    </div>
  );
}
