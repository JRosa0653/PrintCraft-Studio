/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { 
  Plus, Trash2, Ticket, Percent, Truck, DollarSign, Calendar, Users, BarChart2
} from 'lucide-react';
import { Coupon } from './adminTypes';
import { MOCK_COUPONS } from './mockData';

interface MarketingCouponsProps {
  showToast: (msg: string) => void;
}

export default function MarketingCoupons({ showToast }: MarketingCouponsProps) {
  const [coupons, setCoupons] = useState<Coupon[]>(() => [...MOCK_COUPONS]);
  
  // New coupon form state
  const [code, setCode] = useState('');
  const [discountType, setDiscountType] = useState<'percentage' | 'fixed' | 'free_shipping'>('percentage');
  const [discountValue, setDiscountValue] = useState(15);
  const [minSpend, setMinSpend] = useState(0);
  const [limit, setLimit] = useState(100);
  const [expiry, setExpiry] = useState('2026-12-31');

  const handleCreateCoupon = (e: React.FormEvent) => {
    e.preventDefault();
    if (!code) {
      showToast('⚠️ Coupon code is required.');
      return;
    }

    const created: Coupon = {
      id: `cpn-${Date.now()}`,
      code: code.toUpperCase().trim(),
      discountType,
      discountValue: discountType === 'free_shipping' ? 0 : Number(discountValue),
      minSpend: Number(minSpend),
      expiryDate: expiry,
      usageLimit: Number(limit),
      timesUsed: 0,
      isActive: true
    };

    setCoupons(prev => [created, ...prev]);
    setCode('');
    setDiscountValue(15);
    setMinSpend(0);
    showToast(`🎟️ Successfully created discount coupon code "${created.code}"`);
  };

  const handleDeleteCoupon = (id: string) => {
    setCoupons(prev => prev.filter(c => c.id !== id));
    showToast('🗑️ Coupon discount code deactivated and deleted.');
  };

  const handleBulkGenerate = () => {
    // Generates 5 unique random summer batch promo codes
    const batch: Coupon[] = Array.from({ length: 5 }).map((_, idx) => {
      const rand = Math.floor(Math.random() * 9000) + 1000;
      const genCode = `SUMMER-${rand}`;
      return {
        id: `cpn-bulk-${idx}-${Date.now()}`,
        code: genCode,
        discountType: 'percentage',
        discountValue: 10,
        minSpend: 40,
        expiryDate: '2026-08-31',
        usageLimit: 25,
        timesUsed: 0,
        isActive: true
      };
    });

    setCoupons(prev => [...batch, ...prev]);
    showToast('⚡ Bulk generated 5 unique percentage summer batch coupons (SUMMER-xxxx) with standard limits.');
  };

  return (
    <div className="space-y-6">
      
      {/* Header bar */}
      <div className="bg-white border border-slate-100 p-6 rounded-3xl shadow-sm flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h3 className="font-sans font-black text-slate-900 text-base">Discount & Coupon Campaigns</h3>
          <p className="text-xs text-slate-400 font-mono mt-0.5">Manage customer referral incentives and campaign codes</p>
        </div>
        
        <button 
          onClick={handleBulkGenerate}
          className="flex items-center gap-2 bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs font-mono py-2.5 px-4 rounded-xl shadow-md transition-all cursor-pointer"
        >
          <Percent className="w-3.5 h-3.5" />
          <span>Bulk Generate Batch</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

        {/* Column 1: Coupon builder form */}
        <div className="bg-white border border-slate-100 rounded-3xl p-6 shadow-sm space-y-4">
          <span className="text-xs font-mono font-bold text-slate-800 flex items-center gap-1.5">
            <Ticket className="w-4 h-4 text-indigo-500" />
            <span>Campaign Coupon Builder</span>
          </span>

          <form onSubmit={handleCreateCoupon} className="space-y-4 text-xs text-slate-600 font-medium">
            <div className="space-y-1">
              <label className="text-[10px] font-mono uppercase font-bold text-slate-400">Coupon Code</label>
              <input 
                type="text" 
                required
                value={code}
                onChange={(e) => setCode(e.target.value)}
                placeholder="e.g. PRINTCRAFT25"
                className="w-full bg-slate-50 border border-slate-100 py-2.5 px-3 rounded-xl outline-none uppercase font-bold text-slate-950 font-mono"
              />
            </div>

            <div className="space-y-1">
              <label className="text-[10px] font-mono uppercase font-bold text-slate-400">Incentive Type</label>
              <select 
                value={discountType}
                onChange={(e: any) => setDiscountType(e.target.value)}
                className="w-full bg-slate-50 border border-slate-100 py-2.5 px-3 rounded-xl outline-none"
              >
                <option value="percentage">Percentage Discount (%)</option>
                <option value="fixed">Fixed Deduction ($)</option>
                <option value="free_shipping">Free Flat Shipping</option>
              </select>
            </div>

            {discountType !== 'free_shipping' && (
              <div className="space-y-1">
                <label className="text-[10px] font-mono uppercase font-bold text-slate-400">Deduction Value</label>
                <input 
                  type="number" 
                  value={discountValue}
                  onChange={(e) => setDiscountValue(parseFloat(e.target.value) || 0)}
                  className="w-full bg-slate-50 border border-slate-100 py-2.5 px-3 rounded-xl outline-none font-mono font-bold text-slate-950"
                />
              </div>
            )}

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-[10px] font-mono uppercase font-bold text-slate-400">Min Spend ($)</label>
                <input 
                  type="number" 
                  value={minSpend}
                  onChange={(e) => setMinSpend(parseFloat(e.target.value) || 0)}
                  className="w-full bg-slate-50 border border-slate-100 py-2.5 px-3 rounded-xl outline-none"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-mono uppercase font-bold text-slate-400">Usage Limit</label>
                <input 
                  type="number" 
                  value={limit}
                  onChange={(e) => setLimit(parseInt(e.target.value) || 0)}
                  className="w-full bg-slate-50 border border-slate-100 py-2.5 px-3 rounded-xl outline-none"
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-[10px] font-mono uppercase font-bold text-slate-400">Expiration Date</label>
              <input 
                type="date" 
                value={expiry}
                onChange={(e) => setExpiry(e.target.value)}
                className="w-full bg-slate-50 border border-slate-100 py-2.5 px-3 rounded-xl outline-none font-mono"
              />
            </div>

            <button 
              type="submit"
              className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-2.5 rounded-xl text-xs shadow-md shadow-indigo-150 cursor-pointer"
            >
              Issue Campaign Coupon
            </button>
          </form>
        </div>

        {/* Column 2: Active campaign table */}
        <div className="bg-white border border-slate-100 rounded-3xl p-6 shadow-sm lg:col-span-2 space-y-4">
          <span className="text-xs font-mono font-bold text-slate-800 flex items-center gap-1.5">
            <Ticket className="w-4 h-4 text-indigo-500" />
            <span>Active Discount Codes</span>
          </span>

          <div className="border border-slate-100 rounded-2xl overflow-hidden divide-y divide-slate-100 text-xs">
            {coupons.map((c) => (
              <div key={c.id} className="p-4 flex flex-col sm:flex-row justify-between sm:items-center gap-4 hover:bg-slate-50/50 transition-colors">
                
                {/* Details */}
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-indigo-50 border border-indigo-100 rounded-xl text-indigo-600 shrink-0">
                    {c.discountType === 'percentage' ? <Percent className="w-4 h-4" /> : c.discountType === 'free_shipping' ? <Truck className="w-4 h-4" /> : <DollarSign className="w-4 h-4" />}
                  </div>
                  <div>
                    <span className="font-mono font-black text-slate-950 text-sm block">{c.code}</span>
                    <span className="text-[10px] text-slate-400 font-mono block mt-0.5">
                      {c.discountType === 'percentage' ? `${c.discountValue}% off` : c.discountType === 'free_shipping' ? 'Free shipping' : `$${c.discountValue} deduction`} • Expires {c.expiryDate}
                    </span>
                  </div>
                </div>

                {/* Tracking stats */}
                <div className="flex items-center justify-between sm:justify-end gap-6 text-[11px] font-mono text-slate-400">
                  <div>
                    <span className="block text-slate-500 font-bold text-right text-xs text-slate-800">{c.timesUsed} used</span>
                    <span className="text-[9px]">Limit: {c.usageLimit} checkouts</span>
                  </div>

                  <button 
                    onClick={() => handleDeleteCoupon(c.id)}
                    className="p-1.5 hover:bg-slate-100 rounded text-slate-400 hover:text-red-500 transition-colors"
                    title="Revoke campaign coupon"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>

              </div>
            ))}
          </div>
        </div>

      </div>

    </div>
  );
}
