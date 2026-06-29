/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { 
  Search, Filter, SlidersHorizontal, ArrowUpDown, Eye, Edit2, CheckCircle2, 
  XCircle, Copy, Download, Printer, User, ChevronLeft, ChevronRight, CheckSquare, Square
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Order, CartItem } from '../../types';

interface OrdersManagementProps {
  orders: Order[];
  setOrders: React.Dispatch<React.SetStateAction<Order[]>>;
  showToast: (msg: string) => void;
}

export default function OrdersManagement({ orders, setOrders, showToast }: OrdersManagementProps) {
  // Search and filters
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('All');
  const [dateRange, setDateRange] = useState<string>('All');
  const [sortField, setSortField] = useState<'date' | 'total' | 'status'>('date');
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('desc');

  // Selection states
  const [selectedOrderIds, setSelectedOrderIds] = useState<string[]>([]);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [editingOrder, setEditingOrder] = useState<Order | null>(null);
  const [viewingPackingSlip, setViewingPackingSlip] = useState<Order | null>(null);

  // Pagination states
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 8;

  // Change individual order status
  const updateStatus = (orderId: string, newStatus: Order['status']) => {
    setOrders(prev => prev.map(o => o.id === orderId ? { ...o, status: newStatus } : o));
    showToast(`🚀 Order #${orderId} status updated to ${newStatus}`);
    if (selectedOrder && selectedOrder.id === orderId) {
      setSelectedOrder(prev => prev ? { ...prev, status: newStatus } : null);
    }
  };

  // Bulk status updates
  const handleBulkStatusChange = (newStatus: Order['status']) => {
    if (selectedOrderIds.length === 0) {
      showToast('⚠️ No orders selected.');
      return;
    }
    setOrders(prev => prev.map(o => selectedOrderIds.includes(o.id) ? { ...o, status: newStatus } : o));
    showToast(`⚡ Updated ${selectedOrderIds.length} orders to ${newStatus}`);
    setSelectedOrderIds([]);
  };

  // Duplicate Order
  const handleDuplicateOrder = (order: Order) => {
    const duplicated: Order = {
      ...order,
      id: `copy-${Date.now().toString().slice(-4)}`,
      date: new Date().toISOString().split('T')[0],
      status: 'Pending',
    };
    setOrders(prev => [duplicated, ...prev]);
    showToast(`📋 Duplicated Order #${order.id} into draft Order #${duplicated.id}`);
  };

  // Save edit order
  const handleSaveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingOrder) return;
    setOrders(prev => prev.map(o => o.id === editingOrder.id ? editingOrder : o));
    showToast(`📝 Saved changes for Order #${editingOrder.id}`);
    setEditingOrder(null);
  };

  // Filter & Sort core
  const filteredOrders = orders.filter(o => {
    const matchesSearch = o.customerName.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          o.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          o.email.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesStatus = statusFilter === 'All' || o.status === statusFilter;
    
    let matchesDate = true;
    if (dateRange === 'Today') {
      matchesDate = o.date === '2026-06-28'; // use target date from local metadata
    } else if (dateRange === 'June') {
      matchesDate = o.date.includes('2026-06');
    }
    
    return matchesSearch && matchesStatus && matchesDate;
  }).sort((a, b) => {
    let comparison = 0;
    if (sortField === 'date') comparison = a.date.localeCompare(b.date);
    if (sortField === 'total') comparison = a.total - b.total;
    if (sortField === 'status') comparison = a.status.localeCompare(b.status);
    return sortDirection === 'desc' ? -comparison : comparison;
  });

  // Paginated chunk
  const totalPages = Math.ceil(filteredOrders.length / itemsPerPage) || 1;
  const paginatedOrders = filteredOrders.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

  const toggleSelectOrder = (id: string) => {
    setSelectedOrderIds(prev => prev.includes(id) ? prev.filter(item => item !== id) : [...prev, id]);
  };

  const toggleSelectAll = () => {
    if (selectedOrderIds.length === paginatedOrders.length) {
      setSelectedOrderIds([]);
    } else {
      setSelectedOrderIds(paginatedOrders.map(o => o.id));
    }
  };

  return (
    <div className="space-y-6">
      
      {/* 1. Header with Filters bar */}
      <div className="bg-white border border-slate-100 p-6 rounded-3xl shadow-sm space-y-4">
        <div className="flex flex-col lg:flex-row justify-between gap-4">
          
          {/* Left search */}
          <div className="relative flex-grow max-w-md">
            <Search className="absolute top-1/2 left-4 -translate-y-1/2 text-slate-400 w-4 h-4" />
            <input 
              type="text" 
              placeholder="Search by Order ID, Customer Name, Email..." 
              value={searchQuery}
              onChange={(e) => { setSearchQuery(e.target.value); setCurrentPage(1); }}
              className="w-full bg-slate-50 border border-slate-100 py-2.5 pl-11 pr-4 rounded-xl text-xs outline-none focus:bg-white focus:border-indigo-500 transition-all text-slate-900"
            />
          </div>

          {/* Right dropdown filters */}
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-1.5 bg-slate-50 border border-slate-100 py-1.5 px-3.5 rounded-xl text-xs">
              <Filter className="w-3.5 h-3.5 text-slate-400" />
              <select 
                value={statusFilter} 
                onChange={(e) => { setStatusFilter(e.target.value); setCurrentPage(1); }}
                className="bg-transparent outline-none font-medium text-slate-700"
              >
                <option value="All">All Statuses</option>
                <option value="Pending">Pending</option>
                <option value="Paid">Paid</option>
                <option value="Artwork Review">Artwork Review</option>
                <option value="Approved">Approved</option>
                <option value="Printing">Printing</option>
                <option value="Quality Control">Quality Check</option>
                <option value="Packed">Ready to Ship</option>
                <option value="Shipped">Shipped</option>
                <option value="Delivered">Delivered</option>
                <option value="Cancelled">Cancelled</option>
              </select>
            </div>

            <div className="flex items-center gap-1.5 bg-slate-50 border border-slate-100 py-1.5 px-3.5 rounded-xl text-xs">
              <SlidersHorizontal className="w-3.5 h-3.5 text-slate-400" />
              <select 
                value={dateRange} 
                onChange={(e) => { setDateRange(e.target.value); setCurrentPage(1); }}
                className="bg-transparent outline-none font-medium text-slate-700"
              >
                <option value="All">All Dates</option>
                <option value="Today">Today (June 28)</option>
                <option value="June">This Month (June)</option>
              </select>
            </div>

            <button 
              onClick={() => {
                setSortField(sortField === 'total' ? 'date' : 'total');
                setSortDirection(prev => prev === 'asc' ? 'desc' : 'asc');
              }}
              className="flex items-center gap-1.5 bg-slate-50 hover:bg-slate-100 border border-slate-100 py-1.5 px-3.5 rounded-xl text-xs font-mono text-slate-700 font-bold transition-all"
            >
              <ArrowUpDown className="w-3.5 h-3.5" />
              <span>Sort: {sortField === 'total' ? 'Value' : 'Date'} ({sortDirection})</span>
            </button>
          </div>

        </div>

        {/* Bulk Actions Section */}
        {selectedOrderIds.length > 0 && (
          <div className="bg-indigo-50 border border-indigo-100 py-2.5 px-4 rounded-2xl flex items-center justify-between animate-fade-in">
            <span className="text-xs font-mono font-bold text-indigo-700">{selectedOrderIds.length} orders selected</span>
            <div className="flex items-center gap-2">
              <button 
                onClick={() => handleBulkStatusChange('Printing')} 
                className="bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-1 px-3 rounded-lg text-[10px] uppercase font-mono tracking-wider cursor-pointer transition-all"
              >
                Mark Printing
              </button>
              <button 
                onClick={() => handleBulkStatusChange('Quality Control')} 
                className="bg-purple-600 hover:bg-purple-700 text-white font-semibold py-1 px-3 rounded-lg text-[10px] uppercase font-mono tracking-wider cursor-pointer transition-all"
              >
                Mark Quality Check
              </button>
              <button 
                onClick={() => handleBulkStatusChange('Shipped')} 
                className="bg-emerald-600 hover:bg-emerald-700 text-white font-semibold py-1 px-3 rounded-lg text-[10px] uppercase font-mono tracking-wider cursor-pointer transition-all"
              >
                Dispatch & Ship
              </button>
              <button 
                onClick={() => handleBulkStatusChange('Cancelled')} 
                className="text-red-600 hover:bg-red-100 font-bold py-1 px-3 rounded-lg text-[10px] uppercase font-mono tracking-wider cursor-pointer transition-all"
              >
                Cancel Selected
              </button>
            </div>
          </div>
        )}
      </div>

      {/* 2. Responsive Orders Grid / Table */}
      <div className="bg-white border border-slate-100 rounded-3xl shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-100 text-slate-400 font-mono font-bold uppercase select-none">
                <th className="py-4 pl-6 w-12">
                  <button onClick={toggleSelectAll} className="p-1 hover:bg-slate-100 rounded">
                    {selectedOrderIds.length === paginatedOrders.length ? (
                      <CheckSquare className="w-4 h-4 text-indigo-600" />
                    ) : (
                      <Square className="w-4 h-4 text-slate-300" />
                    )}
                  </button>
                </th>
                <th className="py-4 pr-3">Ref ID</th>
                <th className="py-4">Customer</th>
                <th className="py-4">Garment Item</th>
                <th className="py-4">Fulfillment / Production</th>
                <th className="py-4 text-right pr-6">Invoice</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-medium">
              {paginatedOrders.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center space-y-3">
                    <XCircle className="w-10 h-10 text-slate-300 mx-auto" />
                    <h4 className="font-bold text-slate-900 text-sm">No matching orders found</h4>
                    <p className="text-xs text-slate-500 max-w-sm mx-auto">
                      Adjust your query filters or insert a simulated custom apparel design.
                    </p>
                  </td>
                </tr>
              ) : (
                paginatedOrders.map((ord) => {
                  const firstItem = ord.items[0];
                  const artworkSrc = firstItem?.customDesign?.printAreas?.front || firstItem?.product?.images[0] || 'https://images.unsplash.com/photo-1521572267360-ee0c2909d518?w=100&q=80';
                  
                  return (
                    <tr key={ord.id} className="hover:bg-slate-50/50 transition-colors">
                      {/* Checkbox select */}
                      <td className="py-4 pl-6">
                        <button onClick={() => toggleSelectOrder(ord.id)} className="p-1 hover:bg-slate-200 rounded">
                          {selectedOrderIds.includes(ord.id) ? (
                            <CheckSquare className="w-4 h-4 text-indigo-600" />
                          ) : (
                            <Square className="w-4 h-4 text-slate-300" />
                          )}
                        </button>
                      </td>

                      {/* Order ID & Date */}
                      <td className="py-4 pr-3">
                        <span className="font-mono font-bold text-indigo-600 text-xs block">#{ord.id}</span>
                        <span className="text-[10px] text-slate-400 font-mono block mt-0.5">{ord.date}</span>
                      </td>

                      {/* Customer Info (Avatar + Details) */}
                      <td className="py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center border border-slate-200 shrink-0">
                            <User className="w-3.5 h-3.5 text-slate-500" />
                          </div>
                          <div className="min-w-0">
                            <span className="font-bold text-slate-900 block leading-tight truncate">{ord.customerName}</span>
                            <span className="text-[10px] text-slate-400 font-mono block truncate mt-0.5">{ord.email}</span>
                          </div>
                        </div>
                      </td>

                      {/* Item description */}
                      <td className="py-4">
                        <div className="flex items-center gap-3">
                          <img 
                            src={artworkSrc} 
                            alt="garment preview" 
                            className="w-8 h-8 rounded bg-slate-50 border border-slate-100 object-contain shrink-0"
                            referrerPolicy="no-referrer"
                          />
                          <div className="min-w-0 text-xs text-slate-600">
                            <span className="font-bold text-slate-900 block truncate leading-tight">
                              {firstItem?.customDesign ? firstItem.customDesign.garmentType : (firstItem?.product?.name || 'Custom Blend Shirt')}
                            </span>
                            <span className="text-[10px] text-slate-400 font-mono block mt-0.5">
                              {ord.items.length} item(s) • Size {firstItem?.size} • {firstItem?.color}
                            </span>
                          </div>
                        </div>
                      </td>

                      {/* Production Status Track */}
                      <td className="py-4">
                        <div className="flex items-center gap-2">
                          <span className={`text-[10px] font-mono font-bold uppercase py-1 px-2.5 rounded-lg border ${
                            ord.status === 'Paid' ? 'bg-indigo-50 text-indigo-700 border-indigo-100' :
                            ord.status === 'Artwork Review' ? 'bg-amber-50 text-amber-700 border-amber-100' :
                            ord.status === 'Approved' ? 'bg-emerald-50 text-emerald-700 border-emerald-100' :
                            ord.status === 'Printing' ? 'bg-blue-50 text-blue-700 border-blue-100 animate-pulse' :
                            ord.status === 'Quality Control' ? 'bg-purple-50 text-purple-700 border-purple-100' :
                            ord.status === 'Packed' ? 'bg-orange-50 text-orange-700 border-orange-100' :
                            ord.status === 'Shipped' ? 'bg-sky-50 text-sky-700 border-sky-100' :
                            ord.status === 'Delivered' ? 'bg-emerald-50 text-emerald-700 border-emerald-100' :
                            ord.status === 'Cancelled' ? 'bg-red-50 text-red-700 border-red-100' : 'bg-gray-50 text-gray-700 border-gray-100'
                          }`}>
                            {ord.status === 'Quality Control' ? 'Quality Check' : ord.status === 'Packed' ? 'Ready to Ship' : ord.status}
                          </span>
                        </div>
                      </td>

                      {/* Total paid & quick actions */}
                      <td className="py-4 text-right pr-6">
                        <div className="space-y-0.5">
                          <span className="text-sm font-black text-slate-900 block">${ord.total.toFixed(2)}</span>
                          <span className="text-[9px] text-slate-400 font-mono block uppercase tracking-wider">{ord.paymentMethod}</span>
                        </div>
                        
                        {/* Inline Actions hover trigger list */}
                        <div className="flex items-center justify-end gap-1.5 mt-1.5">
                          <button 
                            onClick={() => setSelectedOrder(ord)} 
                            className="p-1 hover:bg-slate-100 rounded text-slate-400 hover:text-indigo-600 transition-colors"
                            title="View order spec details"
                          >
                            <Eye className="w-3.5 h-3.5" />
                          </button>
                          <button 
                            onClick={() => setEditingOrder(ord)} 
                            className="p-1 hover:bg-slate-100 rounded text-slate-400 hover:text-amber-600 transition-colors"
                            title="Edit metadata invoice"
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                          </button>
                          <button 
                            onClick={() => handleDuplicateOrder(ord)} 
                            className="p-1 hover:bg-slate-100 rounded text-slate-400 hover:text-slate-700 transition-colors"
                            title="Duplicate order copy"
                          >
                            <Copy className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination navigation controls */}
        <div className="bg-slate-50 border-t border-slate-100 py-3.5 px-6 flex items-center justify-between text-xs font-mono font-bold text-slate-500">
          <span>Page {currentPage} of {totalPages} ({filteredOrders.length} records)</span>
          <div className="flex items-center gap-2">
            <button 
              disabled={currentPage === 1}
              onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
              className="p-1.5 border border-slate-200 rounded-lg hover:bg-white disabled:opacity-40"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button 
              disabled={currentPage === totalPages}
              onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
              className="p-1.5 border border-slate-200 rounded-lg hover:bg-white disabled:opacity-40"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* 3. Detail Speccing Modal */}
      <AnimatePresence>
        {selectedOrder && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/40 backdrop-blur-sm">
            <motion.div 
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="w-full max-w-2xl bg-white border border-slate-100 rounded-3xl p-7 shadow-2xl space-y-6 relative max-h-[90vh] overflow-y-auto"
            >
              <button 
                onClick={() => setSelectedOrder(null)} 
                className="absolute top-4 right-4 p-2 hover:bg-slate-50 rounded-xl text-slate-400 hover:text-slate-900 transition-all cursor-pointer"
              >
                <XCircle className="w-5 h-5" />
              </button>

              <div className="flex justify-between items-start pb-4 border-b border-slate-50">
                <div>
                  <span className="text-xs font-mono font-bold text-indigo-600 uppercase">Order Spec Sheet</span>
                  <h3 className="text-lg font-black text-slate-950">Specification for Order #{selectedOrder.id}</h3>
                  <p className="text-[10px] text-slate-400 font-mono">Date placed: {selectedOrder.date} | Payment Status: {selectedOrder.paymentMethod}</p>
                </div>
                <div className="flex items-center gap-2">
                  <button 
                    onClick={() => setViewingPackingSlip(selectedOrder)}
                    className="flex items-center gap-1.5 border border-slate-100 hover:bg-slate-50 text-xs font-mono font-bold py-1.5 px-3 rounded-xl text-slate-700 transition-all"
                  >
                    <Printer className="w-3.5 h-3.5" />
                    <span>Packing Slip</span>
                  </button>
                </div>
              </div>

              {/* Grid properties */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 text-xs text-slate-600">
                <div className="space-y-1 bg-slate-50 p-4 rounded-2xl border border-slate-100">
                  <span className="text-[10px] text-slate-400 font-mono font-bold uppercase block">Customer Information</span>
                  <p className="font-bold text-slate-900">{selectedOrder.customerName}</p>
                  <p>{selectedOrder.email}</p>
                  <p>{selectedOrder.phone}</p>
                </div>
                <div className="space-y-1 bg-slate-50 p-4 rounded-2xl border border-slate-100">
                  <span className="text-[10px] text-slate-400 font-mono font-bold uppercase block">Shipping Address</span>
                  <p>{selectedOrder.address}</p>
                  <p>{selectedOrder.city}, {selectedOrder.zipCode}</p>
                  <p>{selectedOrder.country}</p>
                </div>
              </div>

              {/* Items Table details */}
              <div className="space-y-3">
                <span className="text-[10px] text-slate-400 font-mono font-bold uppercase block">Ordered Custom Garments</span>
                <div className="border border-slate-100 rounded-2xl overflow-hidden divide-y divide-slate-100 text-xs">
                  {selectedOrder.items.map((it, idx) => (
                    <div key={idx} className="p-4 flex justify-between items-center bg-slate-50/30">
                      <div>
                        <p className="font-bold text-slate-900">
                          {it.quantity}x {it.customDesign ? it.customDesign.garmentType : (it.product?.name || "Premium Blanks")}
                        </p>
                        <p className="text-[10px] text-slate-400 font-mono mt-0.5">
                          Color: {it.color} | Size: {it.size} | Print Tech: {it.printingMethod}
                        </p>
                      </div>
                      <span className="font-mono font-bold text-slate-900">${(it.price * it.quantity).toFixed(2)}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Total calculations */}
              <div className="bg-slate-50 p-4 rounded-2xl space-y-2 text-xs font-mono font-bold border border-slate-100">
                <div className="flex justify-between text-slate-400">
                  <span>Subtotal:</span>
                  <span>${selectedOrder.subtotal.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-slate-400">
                  <span>Tax (8.5%):</span>
                  <span>${selectedOrder.tax.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-slate-400">
                  <span>Shipping Flat Rate:</span>
                  <span>${selectedOrder.shipping.toFixed(2)}</span>
                </div>
                {selectedOrder.discount > 0 && (
                  <div className="flex justify-between text-rose-500">
                    <span>Coupon Deductions:</span>
                    <span>-${selectedOrder.discount.toFixed(2)}</span>
                  </div>
                )}
                <div className="flex justify-between text-slate-900 border-t border-slate-200/60 pt-2 text-sm font-black">
                  <span className="font-sans">Total Paid:</span>
                  <span>${selectedOrder.total.toFixed(2)}</span>
                </div>
              </div>

              {/* Transition controller */}
              <div className="flex justify-between items-center pt-2 border-t border-slate-50">
                <div className="flex items-center gap-1.5">
                  <span className="text-[10px] text-slate-400 font-mono uppercase font-bold">Fulfillment:</span>
                  <div className="flex flex-wrap gap-1">
                    {(['Pending', 'Paid', 'Artwork Review', 'Approved', 'Printing', 'Quality Control', 'Packed', 'Shipped', 'Delivered', 'Cancelled'] as Order['status'][]).map((st) => (
                      <button
                        key={st}
                        onClick={() => updateStatus(selectedOrder.id, st)}
                        className={`text-[9px] font-mono py-1 px-2 rounded-md font-bold uppercase transition-all shrink-0 ${
                          selectedOrder.status === st 
                            ? 'bg-slate-900 text-white' 
                            : 'bg-slate-100 hover:bg-slate-200 text-slate-600'
                        }`}
                      >
                        {st === 'Quality Control' ? 'QC Check' : st === 'Packed' ? 'Ready' : st}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* 4. Edit Invoice Metadata Modal */}
      <AnimatePresence>
        {editingOrder && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/40 backdrop-blur-sm">
            <motion.div 
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="w-full max-w-md bg-white border border-slate-100 rounded-3xl p-6 shadow-2xl relative"
            >
              <button 
                onClick={() => setEditingOrder(null)} 
                className="absolute top-4 right-4 p-1.5 hover:bg-slate-50 rounded-xl text-slate-400"
              >
                <XCircle className="w-4 h-4" />
              </button>

              <h3 className="font-sans font-black text-slate-900 text-base mb-4 pb-2 border-b border-slate-50">Edit Order Details #{editingOrder.id}</h3>

              <form onSubmit={handleSaveEdit} className="space-y-4 text-xs text-slate-600 font-medium">
                <div className="space-y-1">
                  <label className="text-[10px] font-mono uppercase font-bold text-slate-400">Customer Name</label>
                  <input 
                    type="text" 
                    value={editingOrder.customerName}
                    onChange={(e) => setEditingOrder({ ...editingOrder, customerName: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-100 py-2 px-3 rounded-xl outline-none focus:bg-white"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-mono uppercase font-bold text-slate-400">Customer Email</label>
                  <input 
                    type="email" 
                    value={editingOrder.email}
                    onChange={(e) => setEditingOrder({ ...editingOrder, email: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-100 py-2 px-3 rounded-xl outline-none focus:bg-white"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-mono uppercase font-bold text-slate-400">Shipping Address</label>
                  <input 
                    type="text" 
                    value={editingOrder.address}
                    onChange={(e) => setEditingOrder({ ...editingOrder, address: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-100 py-2 px-3 rounded-xl outline-none"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-[10px] font-mono uppercase font-bold text-slate-400">Invoice Total ($)</label>
                    <input 
                      type="number" 
                      step="0.01"
                      value={editingOrder.total}
                      onChange={(e) => setEditingOrder({ ...editingOrder, total: parseFloat(e.target.value) || 0 })}
                      className="w-full bg-slate-50 border border-slate-100 py-2 px-3 rounded-xl outline-none"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] font-mono uppercase font-bold text-slate-400">Production status</label>
                    <select 
                      value={editingOrder.status}
                      onChange={(e) => setEditingOrder({ ...editingOrder, status: e.target.value as any })}
                      className="w-full bg-slate-50 border border-slate-100 py-2 px-3 rounded-xl outline-none"
                    >
                      <option value="Pending">Pending</option>
                      <option value="Paid">Paid</option>
                      <option value="Artwork Review">Artwork Review</option>
                      <option value="Approved">Approved</option>
                      <option value="Printing">Printing</option>
                      <option value="Quality Control">Quality Check</option>
                      <option value="Packed">Ready to Ship</option>
                      <option value="Shipped">Shipped</option>
                      <option value="Delivered">Delivered</option>
                      <option value="Cancelled">Cancelled</option>
                    </select>
                  </div>
                </div>

                <button 
                  type="submit"
                  className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-2.5 rounded-xl text-xs shadow-md"
                >
                  Save Invoice Changes
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* 5. Packing Slip Renderer overlay */}
      <AnimatePresence>
        {viewingPackingSlip && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-md">
            <motion.div 
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="w-full max-w-xl bg-white rounded-none p-8 shadow-2xl relative border-4 border-double border-slate-300 max-h-[90vh] overflow-y-auto"
            >
              <button 
                onClick={() => setViewingPackingSlip(null)} 
                className="absolute top-4 right-4 p-1.5 hover:bg-slate-50 rounded-xl text-slate-400 cursor-pointer"
              >
                <XCircle className="w-5 h-5" />
              </button>

              {/* Packing Slip Print Content */}
              <div className="space-y-6 font-mono text-slate-900" id="packing-slip-sheet">
                
                {/* Header slip */}
                <div className="text-center space-y-1.5 border-b-2 border-slate-800 pb-4">
                  <h4 className="text-lg font-black uppercase tracking-widest font-sans">*** PACKING SLIP ***</h4>
                  <p className="text-xs">PRINTCRAFT STUDIO INC. FULFILLMENT SYSTEMS</p>
                  <p className="text-[10px]">COURIER TERMINAL INGRESS / DIRECT DTG DISPATCH</p>
                </div>

                {/* Tracking bar */}
                <div className="border border-slate-900 p-3 text-center text-xs space-y-1 bg-slate-50">
                  <span className="block font-bold">BARCODE ROUTING ID</span>
                  <div className="bg-slate-300 h-8 w-2/3 mx-auto flex items-center justify-center font-serif text-lg tracking-widest text-slate-800 font-bold font-mono">
                    ||||| | ||| || |||| |||
                  </div>
                  <span className="text-[9px] font-mono">PC-ST-{viewingPackingSlip.id}-{viewingPackingSlip.zipCode}</span>
                </div>

                <div className="grid grid-cols-2 gap-4 text-[11px] leading-relaxed">
                  <div>
                    <span className="font-bold block uppercase border-b border-slate-400 pb-1">SHIP TO:</span>
                    <span className="font-bold">{viewingPackingSlip.customerName}</span>
                    <p>{viewingPackingSlip.address}</p>
                    <p>{viewingPackingSlip.city}, {viewingPackingSlip.zipCode}</p>
                    <p>{viewingPackingSlip.country}</p>
                  </div>
                  <div>
                    <span className="font-bold block uppercase border-b border-slate-400 pb-1">ORDER SPEC:</span>
                    <p>Fulfillment ID: #{viewingPackingSlip.id}</p>
                    <p>Date Placed: {viewingPackingSlip.date}</p>
                    <p>Shipping flat rate: ${viewingPackingSlip.shipping.toFixed(2)}</p>
                    <p>Carrier: DHL/FedEx Express</p>
                  </div>
                </div>

                {/* Items detail list */}
                <div>
                  <span className="font-bold block uppercase border-b border-slate-400 pb-1 text-[11px] mb-2">BOX CONTENTS:</span>
                  <table className="w-full text-left text-[11px] divide-y divide-slate-300">
                    <thead>
                      <tr className="font-bold uppercase">
                        <th className="pb-1.5">Garment specifications</th>
                        <th className="pb-1.5 text-center">QTY</th>
                        <th className="pb-1.5 text-right">SIZE</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200">
                      {viewingPackingSlip.items.map((it, idx) => (
                        <tr key={idx} className="py-2">
                          <td className="py-2">
                            <span className="font-bold">
                              {it.customDesign ? it.customDesign.garmentType : (it.product?.name || "Blanks Template")}
                            </span>
                            <span className="block text-[10px] text-slate-500 font-mono">Color: {it.color} | Custom Printing: [{it.printingMethod}]</span>
                          </td>
                          <td className="py-2 text-center font-bold">{it.quantity}</td>
                          <td className="py-2 text-right font-bold">{it.size}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* Dispatch guidelines stamp */}
                <div className="text-[10px] text-center border-t-2 border-slate-800 pt-4 text-slate-500">
                  <p>Quality check verification signature required. Ensure artwork alignments before heat curing.</p>
                  <p className="font-bold text-slate-900 mt-2">OPERATOR AUTH STAMP: ____________________</p>
                </div>

                <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
                  <button 
                    onClick={() => {
                      window.print();
                    }}
                    className="flex items-center gap-1.5 bg-slate-900 text-white font-bold text-xs font-mono py-2 px-4 rounded cursor-pointer transition-all hover:bg-slate-800"
                  >
                    <Printer className="w-3.5 h-3.5" />
                    <span>Print Packing Label</span>
                  </button>
                </div>

              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}
