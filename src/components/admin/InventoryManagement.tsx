/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { 
  Package, AlertTriangle, RefreshCcw, Landmark, Sliders, ChevronDown, Plus, HelpCircle
} from 'lucide-react';
import { Product } from '../../types';
import { PRODUCTS } from '../../data';

interface InventoryManagementProps {
  showToast: (msg: string) => void;
}

interface InventoryItem {
  id: string;
  name: string;
  sku: string;
  category: string;
  stockLevel: number;
  threshold: number;
  warehouseLocation: string;
  sizeStock: Record<string, number>;
  colorStock: Record<string, number>;
}

export default function InventoryManagement({ showToast }: InventoryManagementProps) {
  // Configurable alert threshold
  const [alertThreshold, setAlertThreshold] = useState(20);
  const [isRestocking, setIsRestocking] = useState(false);

  // Generate dynamic inventory items mapped to the default apparel products
  const [inventoryList, setInventoryList] = useState<InventoryItem[]>(() => {
    return PRODUCTS.map((p, idx) => {
      const isLow = idx === 0 || idx === 3;
      return {
        id: p.id,
        name: p.name,
        sku: `SKU-PC-${p.id.toUpperCase().slice(-5)}`,
        category: p.category,
        stockLevel: isLow ? 12 : 142 + (idx * 15),
        threshold: alertThreshold,
        warehouseLocation: `AISLE-${4 + idx}-${String.fromCharCode(65 + idx)}`,
        sizeStock: { 'S': isLow ? 2 : 24, 'M': isLow ? 4 : 45, 'L': isLow ? 3 : 38, 'XL': isLow ? 2 : 25, '2XL': isLow ? 1 : 10 },
        colorStock: { 'White': isLow ? 6 : 50, 'Black': isLow ? 4 : 52, 'Navy': isLow ? 2 : 40 }
      };
    });
  });

  // Calculate total inventory stats
  const totalStockQuantity = inventoryList.reduce((acc, item) => acc + item.stockLevel, 0);
  const lowStockCount = inventoryList.filter(item => item.stockLevel <= alertThreshold).length;
  const outOfStockCount = inventoryList.filter(item => item.stockLevel === 0).length;
  const totalEstValue = inventoryList.reduce((acc, item) => {
    const productPrice = PRODUCTS.find(p => p.id === item.id)?.price || 24.99;
    return acc + (item.stockLevel * productPrice);
  }, 0);

  // Quick replenish
  const handleRestock = (itemId: string, qty: number) => {
    setInventoryList(prev => prev.map(item => {
      if (item.id === itemId) {
        const nextStock = item.stockLevel + qty;
        showToast(`🚚 Restocked ${qty} units of ${item.name}. New total stock level: ${nextStock}`);
        return {
          ...item,
          stockLevel: nextStock
        };
      }
      return item;
    }));
  };

  const handleUpdateThreshold = (e: React.FormEvent) => {
    e.preventDefault();
    setInventoryList(prev => prev.map(item => ({ ...item, threshold: alertThreshold })));
    showToast(`⚙️ Global automatic restocking warning threshold configured to ${alertThreshold} units.`);
  };

  return (
    <div className="space-y-6">
      
      {/* 1. Statistics Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        
        {/* Total Stock Volume */}
        <div className="bg-white border border-slate-100 p-6 rounded-3xl shadow-sm space-y-2">
          <div className="flex justify-between items-center text-slate-400">
            <span className="text-xs font-mono font-bold uppercase">Total Warehouse Units</span>
            <Package className="w-5 h-5 text-indigo-500" />
          </div>
          <div>
            <span className="text-2xl font-black text-slate-900 font-sans">{totalStockQuantity} units</span>
            <span className="block text-[10px] text-slate-400 font-mono mt-1.5">Across combed & organic ring-spun apparel</span>
          </div>
        </div>

        {/* Low Stock count */}
        <div className="bg-white border border-slate-100 p-6 rounded-3xl shadow-sm space-y-2">
          <div className="flex justify-between items-center text-slate-400">
            <span className="text-xs font-mono font-bold uppercase">Low Stock Warnings</span>
            <AlertTriangle className="w-5 h-5 text-amber-500" />
          </div>
          <div>
            <span className="text-2xl font-black text-slate-900 font-sans">{lowStockCount} SKUs</span>
            <span className="block text-[10px] text-amber-600 font-mono font-bold mt-1.5">Requires immediate replenishment</span>
          </div>
        </div>

        {/* Out of Stock count */}
        <div className="bg-white border border-slate-100 p-6 rounded-3xl shadow-sm space-y-2">
          <div className="flex justify-between items-center text-slate-400">
            <span className="text-xs font-mono font-bold uppercase">Out of Stock SKU</span>
            <AlertTriangle className="w-5 h-5 text-red-500 animate-pulse" />
          </div>
          <div>
            <span className="text-2xl font-black text-slate-900 font-sans">{outOfStockCount} items</span>
            <span className="block text-[10px] text-slate-400 font-mono mt-1.5">Fulfillment lines suspended</span>
          </div>
        </div>

        {/* Inventory Value */}
        <div className="bg-white border border-slate-100 p-6 rounded-3xl shadow-sm space-y-2">
          <div className="flex justify-between items-center text-slate-400">
            <span className="text-xs font-mono font-bold uppercase">Estimated Assets Value</span>
            <Landmark className="w-5 h-5 text-emerald-500" />
          </div>
          <div>
            <span className="text-2xl font-black text-slate-900 font-sans">${totalEstValue.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
            <span className="block text-[10px] text-slate-400 font-mono mt-1.5">Asset liquidation valuation index</span>
          </div>
        </div>

      </div>

      {/* 2. Interactive Threshold Rules Configuring */}
      <div className="bg-white border border-slate-100 p-6 rounded-3xl shadow-sm">
        <form onSubmit={handleUpdateThreshold} className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <h4 className="font-sans font-bold text-slate-900 text-sm">Automatic Ingress restocking alerts settings</h4>
            <p className="text-xs text-slate-400 font-mono">Warn fulfillment specialists when raw apparel blanks drop below a specific limit</p>
          </div>
          
          <div className="flex items-center gap-3 w-full sm:w-auto">
            <input 
              type="number" 
              value={alertThreshold}
              onChange={(e) => setAlertThreshold(parseInt(e.target.value) || 0)}
              className="bg-slate-50 border border-slate-100 rounded-xl py-2 px-3 text-xs font-mono font-bold w-24 text-center text-slate-900"
            />
            <button 
              type="submit"
              className="bg-slate-900 hover:bg-slate-800 text-white font-bold py-2 px-5 rounded-xl text-xs cursor-pointer transition-all shrink-0"
            >
              Update Trigger Limit
            </button>
          </div>
        </form>
      </div>

      {/* 3. Inventory Table Spreadsheet */}
      <div className="bg-white border border-slate-100 rounded-3xl shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-100 text-slate-400 font-mono font-bold uppercase py-4">
                <th className="py-4 pl-6">Apparel Template SKU</th>
                <th className="py-4">Warehouse bay</th>
                <th className="py-4 text-center">Remaining blanks</th>
                <th className="py-4">Size Volume Grid</th>
                <th className="py-4">Color Volume Grid</th>
                <th className="py-4 text-right pr-6">Operator restock action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-medium">
              {inventoryList.map((item) => {
                const isLow = item.stockLevel <= alertThreshold;
                return (
                  <tr key={item.id} className="hover:bg-slate-50/50 transition-colors text-slate-700">
                    
                    {/* Title Name & SKU */}
                    <td className="py-4 pl-6">
                      <span className="font-bold text-slate-950 block leading-tight">{item.name}</span>
                      <span className="text-[10px] text-indigo-600 font-mono font-bold block mt-0.5">{item.sku}</span>
                    </td>

                    {/* Bay Location */}
                    <td className="py-4">
                      <span className="font-mono bg-slate-100 text-slate-700 font-bold py-1 px-2 rounded-md">{item.warehouseLocation}</span>
                    </td>

                    {/* Stock level count */}
                    <td className="py-4 text-center">
                      <div className="space-y-1">
                        <span className={`text-sm font-black ${isLow ? 'text-red-600' : 'text-slate-900'}`}>{item.stockLevel}</span>
                        {isLow && (
                          <span className="block text-[8px] font-mono font-bold text-red-600 bg-red-50 border border-red-200 uppercase py-0.5 px-1 rounded max-w-[80px] mx-auto">Critical Low</span>
                        )}
                      </div>
                    </td>

                    {/* Sizes mapping breakdown */}
                    <td className="py-4 text-[10px] font-mono text-slate-400">
                      <div className="flex gap-2">
                        {Object.entries(item.sizeStock).map(([sz, qty]) => (
                          <span key={sz} className="border border-slate-100 py-0.5 px-1.5 rounded bg-slate-50">
                            <span className="font-bold text-slate-600">{sz}:</span> {qty}
                          </span>
                        ))}
                      </div>
                    </td>

                    {/* Colors mapping breakdown */}
                    <td className="py-4 text-[10px] font-mono text-slate-400">
                      <div className="flex gap-2">
                        {Object.entries(item.colorStock).map(([col, qty]) => (
                          <span key={col} className="border border-slate-100 py-0.5 px-1.5 rounded bg-slate-50">
                            <span className="font-bold text-slate-600">{col}:</span> {qty}
                          </span>
                        ))}
                      </div>
                    </td>

                    {/* Restocking buttons */}
                    <td className="py-4 text-right pr-6">
                      <div className="flex items-center justify-end gap-1.5">
                        <button 
                          onClick={() => handleRestock(item.id, 50)}
                          className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-[10px] font-mono py-1 px-3 rounded-lg cursor-pointer transition-all"
                        >
                          +50 blanks
                        </button>
                        <button 
                          onClick={() => handleRestock(item.id, 100)}
                          className="bg-slate-900 hover:bg-slate-800 text-white font-bold text-[10px] font-mono py-1 px-3 rounded-lg cursor-pointer transition-all"
                        >
                          +100 blanks
                        </button>
                      </div>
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
