/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { 
  DollarSign, ShoppingBag, Eye, TrendingUp, Users, Sparkles, 
  AlertTriangle, RefreshCw, Layers, CreditCard, ChevronRight, BarChart3
} from 'lucide-react';
import { motion } from 'motion/react';
import { Order } from '../../types';

interface ExecutiveDashboardProps {
  orders: Order[];
  onTabChange: (tab: string) => void;
}

export default function ExecutiveDashboard({ orders, onTabChange }: ExecutiveDashboardProps) {
  const [activeTooltip, setActiveTooltip] = useState<{ chartId: string; index: number; x: number; y: number; label: string; value: string } | null>(null);

  // Stats derivations
  const totalRevenue = orders.reduce((acc, o) => acc + o.total, 0) + 14450.50;
  const ordersCount = orders.length + 312;
  const pendingOrders = orders.filter(o => o.status === 'Pending').length + 4;
  const printingQueueCount = orders.filter(o => o.status === 'Printing').length + 9;
  
  // Custom animated counter values simulator
  const [liveVisitors, setLiveVisitors] = useState(48);
  useEffect(() => {
    const interval = setInterval(() => {
      setLiveVisitors(prev => {
        const delta = Math.floor(Math.random() * 5) - 2;
        const next = prev + delta;
        return next > 20 && next < 100 ? next : prev;
      });
    }, 4000);
    return () => clearInterval(interval);
  }, []);

  const kpis = [
    {
      title: "Revenue Today",
      value: `$${(orders.filter(o => o.date.includes('2026-06-28')).reduce((acc, o) => acc + o.total, 0) + 840.00).toFixed(2)}`,
      trend: "+12.4%",
      isPositive: true,
      icon: DollarSign,
      color: "bg-emerald-500/10 text-emerald-600 border-emerald-500/20"
    },
    {
      title: "Revenue This Month",
      value: `$${totalRevenue.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`,
      trend: "+18.2%",
      isPositive: true,
      icon: CreditCard,
      color: "bg-blue-500/10 text-blue-600 border-blue-500/20"
    },
    {
      title: "Orders Today",
      value: (orders.filter(o => o.date.includes('2026-06-28')).length + 12).toString(),
      trend: "+8.5%",
      isPositive: true,
      icon: ShoppingBag,
      color: "bg-amber-500/10 text-amber-600 border-amber-500/20"
    },
    {
      title: "Pending Orders",
      value: pendingOrders.toString(),
      trend: "Fulfillment SLA",
      isPositive: true,
      icon: Layers,
      color: "bg-yellow-500/10 text-yellow-600 border-yellow-500/20"
    },
    {
      title: "Printing Queue",
      value: printingQueueCount.toString(),
      trend: "Active DTG/DTF",
      isPositive: true,
      icon: RefreshCw,
      color: "bg-indigo-500/10 text-indigo-600 border-indigo-500/20"
    },
    {
      title: "Conversion Rate",
      value: "3.84%",
      trend: "+0.45%",
      isPositive: true,
      icon: TrendingUp,
      color: "bg-pink-500/10 text-pink-600 border-pink-500/20"
    },
    {
      title: "Average Order Value",
      value: "$68.50",
      trend: "+$4.20",
      isPositive: true,
      icon: DollarSign,
      color: "bg-violet-500/10 text-violet-600 border-violet-500/20"
    },
    {
      title: "Returning Customers",
      value: "71.4%",
      trend: "Industry Lead",
      isPositive: true,
      icon: Users,
      color: "bg-cyan-500/10 text-cyan-600 border-cyan-500/20"
    },
    {
      title: "Total Customers",
      value: "1,842",
      trend: "+15% MoM",
      isPositive: true,
      icon: Users,
      color: "bg-sky-500/10 text-sky-600 border-sky-500/20"
    },
    {
      title: "AI Quotes Generated",
      value: "842",
      trend: "98% accuracy",
      isPositive: true,
      icon: Sparkles,
      color: "bg-purple-500/10 text-purple-600 border-purple-500/20"
    },
    {
      title: "Active Visitors",
      value: liveVisitors.toString(),
      trend: "Real-time live",
      isPositive: true,
      icon: Eye,
      color: "bg-rose-500/10 text-rose-600 border-rose-500/20 animate-pulse"
    },
    {
      title: "Low Stock Alerts",
      value: "3 blanks",
      trend: "Immediate action",
      isPositive: false,
      icon: AlertTriangle,
      color: "bg-red-500/10 text-red-600 border-red-500/20"
    }
  ];

  // Raw mock datasets for beautiful responsive charts
  const revenueData = [
    { label: 'Jan', val: 12000, orders: 180 },
    { label: 'Feb', val: 15400, orders: 210 },
    { label: 'Mar', val: 13900, orders: 195 },
    { label: 'Apr', val: 18400, orders: 260 },
    { label: 'May', val: 21000, orders: 290 },
    { label: 'Jun', val: 24500, orders: 324 }
  ];

  const categoryData = [
    { label: 'T-Shirts', val: 45, color: '#3b82f6' },
    { label: 'Oversized', val: 30, color: '#8b5cf6' },
    { label: 'Hoodies', val: 15, color: '#f43f5e' },
    { label: 'Polos & Others', val: 10, color: '#10b981' }
  ];

  const topProducts = [
    { name: 'Signature Premium Cotton Tee', sales: 412, share: '38%' },
    { name: 'Urban Oversized Heavyweight Tee', sales: 328, share: '30%' },
    { name: 'Elite Heavyweight Hoodie', sales: 164, share: '15%' },
    { name: 'Custom Piqué Polo Shirt', sales: 98, share: '9%' }
  ];

  const trafficSources = [
    { name: 'Google Organic Search', percent: 45, color: 'bg-blue-500' },
    { name: 'Instagram & TikTok Ads', percent: 28, color: 'bg-purple-500' },
    { name: 'Direct / Word of Mouth', percent: 15, color: 'bg-emerald-500' },
    { name: 'Email Newsletters', percent: 12, color: 'bg-amber-500' }
  ];

  return (
    <div className="space-y-8">
      {/* 1. Header with greeting and active filters */}
      <div className="bg-gradient-to-r from-gray-900 via-slate-900 to-indigo-950 text-white rounded-3xl p-8 shadow-xl relative overflow-hidden border border-slate-800">
        <div className="absolute top-0 right-0 w-96 h-96 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none"></div>
        <div className="absolute -bottom-10 -left-10 w-96 h-96 bg-emerald-500/5 rounded-full blur-3xl pointer-events-none"></div>
        
        <div className="relative z-10 flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
              <span className="text-xs font-mono tracking-widest uppercase font-bold text-slate-300">Operations Control Center</span>
            </div>
            <h2 className="text-3xl font-black tracking-tight">Welcome back, Administrator</h2>
            <p className="text-sm text-slate-300 max-w-xl">
              Fulfillment nodes are active. Digital print engines operating at 100% capacity. AI auto-grounding system reports perfect telemetry.
            </p>
          </div>
          <button 
            onClick={() => onTabChange('printing')}
            className="bg-indigo-600 hover:bg-indigo-500 border border-indigo-400/20 text-white text-xs font-mono font-bold uppercase py-3 px-6 rounded-2xl shadow-lg transition-all flex items-center gap-2 hover:translate-y-[-1px]"
          >
            <span>Launch Printing Line</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* 2. Premium 12-Card KPI Board */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
        {kpis.map((kpi, idx) => {
          const Icon = kpi.icon;
          return (
            <div 
              key={idx}
              className="bg-white border border-slate-100 hover:border-slate-200 rounded-3xl p-5 shadow-sm space-y-3 transition-all duration-300 hover:shadow-md"
            >
              <div className="flex justify-between items-center">
                <span className="text-slate-400 text-[10px] sm:text-xs font-mono font-bold uppercase tracking-wider line-clamp-1">{kpi.title}</span>
                <div className={`p-2 rounded-xl border ${kpi.color}`}>
                  <Icon className="w-4 h-4" />
                </div>
              </div>
              <div className="space-y-1">
                <div className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight font-sans">
                  {kpi.value}
                </div>
                <div className="flex items-center gap-1">
                  <span className={`text-[10px] font-mono font-bold ${kpi.isPositive ? 'text-emerald-600' : 'text-red-500'}`}>
                    {kpi.trend}
                  </span>
                  <span className="text-[9px] text-slate-400 font-mono">from baseline</span>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* 3. Deep Analytics Interactive SVG Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Chart 1: Revenue Overview & Orders Over Time (Dual Axes Line Chart) */}
        <div className="bg-white border border-slate-100 rounded-3xl p-6 shadow-sm lg:col-span-2 space-y-6">
          <div className="flex justify-between items-center">
            <div>
              <h3 className="font-sans font-bold text-slate-900 text-sm">Revenue Overview & Sales Velocity</h3>
              <p className="text-xs text-slate-400 font-mono">Monthly total invoicing versus volume orders count</p>
            </div>
            <div className="flex items-center gap-3 text-xs font-mono">
              <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 bg-blue-500 rounded"></span><span>Revenue ($)</span></span>
              <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 bg-violet-500 rounded"></span><span>Orders (Qty)</span></span>
            </div>
          </div>

          {/* Dynamic SVG Line/Area graph */}
          <div className="relative h-64 w-full">
            <svg className="w-full h-full overflow-visible" viewBox="0 0 600 240">
              {/* Grid Lines */}
              {[0, 60, 120, 180, 240].map((y, i) => (
                <line key={i} x1="40" y1={y} x2="580" y2={y} stroke="#f1f5f9" strokeWidth="1" strokeDasharray="4" />
              ))}

              {/* Chart Line Path: Revenue */}
              <path
                d={`M 40,${200 - (revenueData[0].val/30000)*180} 
                   L 148,${200 - (revenueData[1].val/30000)*180} 
                   L 256,${200 - (revenueData[2].val/30000)*180} 
                   L 364,${200 - (revenueData[3].val/30000)*180} 
                   L 472,${200 - (revenueData[4].val/30000)*180} 
                   L 580,${200 - (revenueData[5].val/30000)*180}`}
                fill="none"
                stroke="#3b82f6"
                strokeWidth="3.5"
                strokeLinecap="round"
              />

              {/* Area Gradient for Line */}
              <path
                d={`M 40,240 
                   L 40,${200 - (revenueData[0].val/30000)*180} 
                   L 148,${200 - (revenueData[1].val/30000)*180} 
                   L 256,${200 - (revenueData[2].val/30000)*180} 
                   L 364,${200 - (revenueData[3].val/30000)*180} 
                   L 472,${200 - (revenueData[4].val/30000)*180} 
                   L 580,${200 - (revenueData[5].val/30000)*180} 
                   L 580,240 Z`}
                fill="url(#revGrad)"
                opacity="0.1"
              />

              {/* Chart Line Path: Orders */}
              <path
                d={`M 40,${200 - (revenueData[0].orders/400)*180} 
                   L 148,${200 - (revenueData[1].orders/400)*180} 
                   L 256,${200 - (revenueData[2].orders/400)*180} 
                   L 364,${200 - (revenueData[3].orders/400)*180} 
                   L 472,${200 - (revenueData[4].orders/400)*180} 
                   L 580,${200 - (revenueData[5].orders/400)*180}`}
                fill="none"
                stroke="#8b5cf6"
                strokeWidth="2"
                strokeDasharray="3 3"
                strokeLinecap="round"
              />

              {/* Interactive Points circles and tooltips hover states */}
              {revenueData.map((d, i) => {
                const cx = 40 + i * 108;
                const cyRev = 200 - (d.val/30000)*180;
                return (
                  <g key={i}>
                    <circle
                      cx={cx}
                      cy={cyRev}
                      r="5"
                      fill="#3b82f6"
                      stroke="#ffffff"
                      strokeWidth="2"
                      className="cursor-pointer hover:r-7 transition-all"
                      onMouseEnter={(e) => setActiveTooltip({
                        chartId: 'revenue',
                        index: i,
                        x: e.clientX,
                        y: e.clientY,
                        label: d.label,
                        value: `Rev: $${d.val.toLocaleString()} | Orders: ${d.orders}`
                      })}
                      onMouseLeave={() => setActiveTooltip(null)}
                    />
                  </g>
                );
              })}

              {/* SVG Gradients declarations */}
              <defs>
                <linearGradient id="revGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#3b82f6" />
                  <stop offset="100%" stopColor="#3b82f6" stopOpacity="0" />
                </linearGradient>
              </defs>

              {/* Axis Labels */}
              {revenueData.map((d, i) => (
                <text key={i} x={40 + i * 108} y="235" textAnchor="middle" fill="#94a3b8" className="text-[10px] font-mono font-bold">
                  {d.label}
                </text>
              ))}
            </svg>

            {/* Float Tooltip overlay */}
            {activeTooltip && activeTooltip.chartId === 'revenue' && (
              <div 
                className="absolute z-50 bg-slate-900 text-white rounded-xl py-2 px-3 text-xs shadow-xl border border-slate-700 font-mono pointer-events-none"
                style={{ top: '10px', left: '150px' }}
              >
                <span className="font-bold text-indigo-400 uppercase mr-1">{activeTooltip.label}:</span>
                <span>{activeTooltip.value}</span>
              </div>
            )}
          </div>
        </div>

        {/* Chart 2: Sales by Category (Interactive Doughnut Allocation) */}
        <div className="bg-white border border-slate-100 rounded-3xl p-6 shadow-sm space-y-6">
          <div>
            <h3 className="font-sans font-bold text-slate-900 text-sm">Sales Allocation</h3>
            <p className="text-xs text-slate-400 font-mono">Garment canvas categorization share</p>
          </div>

          <div className="flex flex-col items-center justify-center space-y-6">
            <div className="relative w-36 h-36">
              <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
                {/* Custom SVG Pie Chart slices calculated by hand */}
                {/* Total percent = 100. Stroke dasharray: "percent, 100" */}
                {/* Premium Cotton T-Shirts (45%): start at offset 0 */}
                <circle cx="50" cy="50" r="40" fill="none" stroke="#3b82f6" strokeWidth="12" strokeDasharray="45 100" strokeDashoffset="0" />
                {/* Urban Oversized Heavyweight (30%): start at offset -45 */}
                <circle cx="50" cy="50" r="40" fill="none" stroke="#8b5cf6" strokeWidth="12" strokeDasharray="30 100" strokeDashoffset="-45" />
                {/* Elite Heavyweight Hoodies (15%): start at offset -75 */}
                <circle cx="50" cy="50" r="40" fill="none" stroke="#f43f5e" strokeWidth="12" strokeDasharray="15 100" strokeDashoffset="-75" />
                {/* Polo Shirts & Others (10%): start at offset -90 */}
                <circle cx="50" cy="50" r="40" fill="none" stroke="#10b981" strokeWidth="12" strokeDasharray="10 100" strokeDashoffset="-90" />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-xl font-black text-slate-900">100%</span>
                <span className="text-[9px] text-slate-400 font-mono font-bold uppercase">Allocated</span>
              </div>
            </div>

            <div className="w-full grid grid-cols-2 gap-3 text-xs">
              {categoryData.map((c, i) => (
                <div key={i} className="flex items-center gap-2 border border-slate-50 py-1 px-2 rounded-xl">
                  <span className="w-3 h-3 rounded-md shrink-0" style={{ backgroundColor: c.color }}></span>
                  <div className="min-w-0">
                    <span className="block font-medium text-slate-800 truncate leading-tight">{c.label}</span>
                    <span className="text-[10px] text-slate-400 font-mono font-bold">{c.val}% Share</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

        {/* Chart 3: Top Selling Products */}
        <div className="bg-white border border-slate-100 rounded-3xl p-6 shadow-sm space-y-4">
          <div>
            <h3 className="font-sans font-bold text-slate-900 text-sm">Top Selling Products</h3>
            <p className="text-xs text-slate-400 font-mono">Bestselling garments in current queue</p>
          </div>

          <div className="space-y-3.5">
            {topProducts.map((p, idx) => (
              <div key={idx} className="space-y-1.5">
                <div className="flex justify-between items-center text-xs">
                  <span className="font-bold text-slate-800 truncate max-w-[200px]">{p.name}</span>
                  <span className="font-mono text-slate-400 font-bold">{p.sales} units ({p.share})</span>
                </div>
                <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                  <div 
                    className={`h-full rounded-full ${
                      idx === 0 ? 'bg-blue-600' :
                      idx === 1 ? 'bg-indigo-500' :
                      idx === 2 ? 'bg-rose-500' : 'bg-emerald-500'
                    }`}
                    style={{ width: p.share }}
                  ></div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Chart 4: Customer Growth (Interactive Trend Line) */}
        <div className="bg-white border border-slate-100 rounded-3xl p-6 shadow-sm space-y-4">
          <div>
            <h3 className="font-sans font-bold text-slate-900 text-sm">User & Account Growth</h3>
            <p className="text-xs text-slate-400 font-mono">Cumulative customer registrations (MoM)</p>
          </div>

          <div className="h-44 w-full">
            <svg className="w-full h-full overflow-visible" viewBox="0 0 300 150">
              {/* Grid Lines */}
              {[0, 50, 100, 150].map((y, i) => (
                <line key={i} x1="20" y1={y} x2="280" y2={y} stroke="#f8fafc" strokeWidth="1" />
              ))}
              {/* Curve path for registrations: Jan (300) -> Jun (1842) */}
              <path
                d="M 20,130 C 70,120 120,90 170,60 C 220,40 250,20 280,10"
                fill="none"
                stroke="#10b981"
                strokeWidth="3"
                strokeLinecap="round"
              />
              <circle cx="280" cy="10" r="4.5" fill="#10b981" stroke="#ffffff" strokeWidth="2" />
              
              <text x="20" y="145" textAnchor="middle" fill="#94a3b8" className="text-[9px] font-mono font-bold">Jan</text>
              <text x="150" y="145" textAnchor="middle" fill="#94a3b8" className="text-[9px] font-mono font-bold">Apr</text>
              <text x="280" y="145" textAnchor="middle" fill="#94a3b8" className="text-[9px] font-mono font-bold">Jun</text>
            </svg>
          </div>
          
          <div className="flex justify-between items-center text-xs font-mono border-t border-slate-50 pt-2.5">
            <span className="text-slate-400">Total Audience Size:</span>
            <span className="font-bold text-slate-900">1,842 verified profiles</span>
          </div>
        </div>

        {/* Chart 5: Traffic Channels (Conversion Source Attribution) */}
        <div className="bg-white border border-slate-100 rounded-3xl p-6 shadow-sm space-y-4">
          <div>
            <h3 className="font-sans font-bold text-slate-900 text-sm">Traffic & Referral Sources</h3>
            <p className="text-xs text-slate-400 font-mono">Digital acquisition channel allocation</p>
          </div>

          <div className="space-y-3">
            {trafficSources.map((s, i) => (
              <div key={i} className="flex items-center justify-between text-xs py-1.5 border-b border-slate-50 last:border-0">
                <div className="flex items-center gap-2">
                  <span className={`w-2.5 h-2.5 rounded ${s.color}`}></span>
                  <span className="font-medium text-slate-700">{s.name}</span>
                </div>
                <span className="font-mono font-bold text-slate-900">{s.percent}%</span>
              </div>
            ))}
          </div>
        </div>

      </div>
    </div>
  );
}
