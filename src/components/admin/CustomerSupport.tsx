/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { 
  Inbox, Search, AlertCircle, MessageSquare, CheckCircle, 
  Trash2, Send, Clock, User, Tag, ShieldCheck
} from 'lucide-react';
import { SupportTicket } from './adminTypes';
import { MOCK_TICKETS } from './mockData';

interface CustomerSupportProps {
  showToast: (msg: string) => void;
}

export default function CustomerSupport({ showToast }: CustomerSupportProps) {
  const [tickets, setTickets] = useState<SupportTicket[]>(() => [...MOCK_TICKETS]);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  
  // Selected conversation active chat
  const [activeTicket, setActiveTicket] = useState<SupportTicket | null>(null);
  const [replyText, setReplyText] = useState('');

  const handleSendReply = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeTicket || !replyText.trim()) return;

    // Simulate appending response
    const updatedMessages = [
      ...(activeTicket.messages || []),
      {
        id: `msg-${Date.now()}`,
        sender: 'operator',
        content: replyText,
        timestamp: 'Just now'
      }
    ];

    setTickets(prev => prev.map(t => t.id === activeTicket.id ? { 
      ...t, 
      status: 'pending', 
      messages: updatedMessages 
    } : t));

    setActiveTicket(prev => prev ? { 
      ...prev, 
      status: 'pending', 
      messages: updatedMessages 
    } : null);

    setReplyText('');
    showToast(`✉️ Support message sent to client: "${activeTicket.customerName}"`);
  };

  const handleResolveTicket = (id: string) => {
    setTickets(prev => prev.map(t => t.id === id ? { ...t, status: 'resolved' } : t));
    if (activeTicket && activeTicket.id === id) {
      setActiveTicket(prev => prev ? { ...prev, status: 'resolved' } : null);
    }
    showToast(`✅ Support Ticket #${id} marked as RESOLVED.`);
  };

  const handleDeleteTicket = (id: string) => {
    setTickets(prev => prev.filter(t => t.id !== id));
    if (activeTicket && activeTicket.id === id) {
      setActiveTicket(null);
    }
    showToast('🗑️ Support Ticket deleted from archive inbox.');
  };

  // Filter core
  const filteredTickets = tickets.filter(t => {
    const matchesSearch = t.customerName.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          t.subject.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === 'All' || t.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  return (
    <div className="space-y-6">
      
      {/* Search and filters header */}
      <div className="bg-white border border-slate-100 p-6 rounded-3xl shadow-sm flex flex-col md:flex-row justify-between gap-4">
        
        {/* Left search */}
        <div className="relative flex-grow max-w-md">
          <Search className="absolute top-1/2 left-4 -translate-y-1/2 text-slate-400 w-4 h-4" />
          <input 
            type="text" 
            placeholder="Search support inbox by client name, inquiry subject..." 
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-slate-50 border border-slate-100 py-2.5 pl-11 pr-4 rounded-xl text-xs outline-none focus:bg-white"
          />
        </div>

        {/* Status select filter */}
        <div className="flex gap-3">
          <select 
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="bg-slate-50 border border-slate-100 rounded-xl px-4 py-2.5 text-xs font-mono font-bold text-slate-700 outline-none"
          >
            <option value="All">All Inquiries</option>
            <option value="open">Open / Unassigned</option>
            <option value="pending">Waiting Client Reply</option>
            <option value="resolved">Resolved Inquiries</option>
          </select>
        </div>

      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

        {/* Column 1: Ticket list pane */}
        <div className="bg-white border border-slate-100 rounded-3xl p-5 shadow-sm space-y-4">
          <span className="text-xs font-mono font-bold text-slate-800 flex items-center gap-1.5 border-b border-slate-50 pb-2">
            <Inbox className="w-4 h-4 text-indigo-500" />
            <span>Support Ticket Inbox ({filteredTickets.length})</span>
          </span>

          <div className="space-y-3 max-h-[500px] overflow-y-auto">
            {filteredTickets.map((t) => (
              <div 
                key={t.id} 
                onClick={() => setActiveTicket(t)}
                className={`p-4 border rounded-2xl cursor-pointer transition-all space-y-2.5 ${
                  activeTicket?.id === t.id 
                    ? 'border-indigo-600 bg-indigo-50/10 shadow-sm' 
                    : 'border-slate-100 hover:bg-slate-50'
                }`}
              >
                <div className="flex justify-between items-center text-[10px] font-mono font-bold">
                  <span className="text-indigo-600">ID: #{t.id}</span>
                  
                  <span className={`uppercase py-0.5 px-2 rounded-md ${
                    t.priority === 'high' ? 'bg-red-50 text-red-600' :
                    t.priority === 'medium' ? 'bg-amber-50 text-amber-600' : 'bg-slate-50 text-slate-500'
                  }`}>
                    {t.priority} priority
                  </span>
                </div>

                <div className="space-y-1">
                  <h4 className="font-bold text-slate-900 text-xs truncate">{t.subject}</h4>
                  <p className="text-[10px] text-slate-500 font-medium truncate">Client: {t.customerName}</p>
                </div>

                <div className="flex justify-between items-center text-[9px] font-mono text-slate-400">
                  <span className="uppercase">{t.status}</span>
                  <span>{t.date}</span>
                </div>
              </div>
            ))}
            {filteredTickets.length === 0 && (
              <div className="text-center py-12 space-y-2 text-slate-400 text-xs">
                <CheckCircle className="w-8 h-8 mx-auto text-emerald-400" />
                <p>Support queues cleared. Perfect client feedback rating reported!</p>
              </div>
            )}
          </div>
        </div>

        {/* Column 2: Conversational active chat zone */}
        <div className="bg-white border border-slate-100 rounded-3xl p-6 shadow-sm lg:col-span-2 space-y-6 flex flex-col justify-between min-h-[400px]">
          
          {activeTicket ? (
            <div className="space-y-6 flex-grow flex flex-col justify-between">
              
              {/* Header metrics */}
              <div className="flex justify-between items-start border-b border-slate-50 pb-4">
                <div>
                  <span className="text-[10px] text-indigo-600 font-mono font-bold">ACTIVE INQUIRY FOR #{activeTicket.customerName}</span>
                  <h3 className="font-sans font-black text-slate-950 text-sm mt-0.5">{activeTicket.subject}</h3>
                  <p className="text-[10px] text-slate-400 font-mono">Channel Ingress: {activeTicket.email} | Status: {activeTicket.status.toUpperCase()}</p>
                </div>

                <div className="flex gap-2">
                  {activeTicket.status !== 'resolved' && (
                    <button 
                      onClick={() => handleResolveTicket(activeTicket.id)}
                      className="flex items-center gap-1.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 font-bold font-mono text-[9px] uppercase py-1.5 px-3 rounded-xl border border-emerald-200 transition-all cursor-pointer"
                    >
                      <ShieldCheck className="w-3.5 h-3.5" />
                      <span>Resolve Ticket</span>
                    </button>
                  )}
                  <button 
                    onClick={() => handleDeleteTicket(activeTicket.id)}
                    className="p-1.5 border border-slate-100 hover:bg-slate-50 text-slate-400 hover:text-red-500 rounded-xl"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Chat messages */}
              <div className="space-y-4 max-h-72 overflow-y-auto pr-2 flex-grow">
                {activeTicket.messages?.map((msg, idx) => {
                  const isOp = msg.sender === 'operator';
                  return (
                    <div key={idx} className={`flex ${isOp ? 'justify-end' : 'justify-start'}`}>
                      <div className={`p-4 rounded-2xl max-w-[80%] space-y-1 text-xs ${
                        isOp 
                          ? 'bg-slate-900 text-white rounded-tr-none' 
                          : 'bg-slate-50 text-slate-800 border border-slate-100 rounded-tl-none'
                      }`}>
                        <div className="flex justify-between gap-6 items-center text-[9px] font-mono opacity-50">
                          <span className="font-bold">{isOp ? 'OPERATOR SUPPORT' : activeTicket.customerName}</span>
                          <span>{msg.timestamp}</span>
                        </div>
                        <p className="leading-relaxed">{msg.content}</p>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Responder form */}
              <form onSubmit={handleSendReply} className="border-t border-slate-50 pt-4 flex gap-3 text-xs">
                <input 
                  type="text" 
                  value={replyText}
                  onChange={(e) => setReplyText(e.target.value)}
                  placeholder="Write dispatch message or diagnostic inquiry details..."
                  className="w-full bg-slate-50 border border-slate-100 rounded-xl px-4 py-3 outline-none focus:bg-white focus:border-indigo-500 transition-all text-slate-900 font-medium"
                />
                <button 
                  type="submit"
                  className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-3 px-6 rounded-xl flex items-center gap-1.5 cursor-pointer shadow-md shadow-indigo-150 transition-all shrink-0"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>Send</span>
                </button>
              </form>

            </div>
          ) : (
            <div className="text-center py-20 space-y-3 flex-grow flex flex-col items-center justify-center">
              <MessageSquare className="w-12 h-12 text-slate-300" />
              <h4 className="font-bold text-slate-900 text-sm">No Active Conversation Selected</h4>
              <p className="text-xs text-slate-400 max-w-xs mx-auto leading-relaxed">
                Highlight an unresolved client support request in the inbox roster to coordinate client solutions.
              </p>
            </div>
          )}

        </div>

      </div>

    </div>
  );
}
