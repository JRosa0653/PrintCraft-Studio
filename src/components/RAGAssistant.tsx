/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { MessageSquare, Send, X, Sparkles, AlertCircle, Bot, CornerDownLeft, PhoneCall } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface RAGAssistantProps {
  showToast: (msg: string) => void;
}

interface Message {
  role: 'user' | 'assistant';
  content: string;
}

export default function RAGAssistant({ showToast }: RAGAssistantProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [inputMsg, setInputMsg] = useState('');
  const [messages, setMessages] = useState<Message[]>([
    { role: 'assistant', content: "Hello! I am **PrintCraft AI**, your apparel specialist. Ask me anything about our Premium fine t-shirts ($24.99), oversized heavy tees ($29.99), printing methods (DTG, Screen Print, DTF, Embroidery), shipping policies, or custom size charts! How can I help you design today?" }
  ]);
  const [loading, setLoading] = useState(false);
  const [hasNewMessageAlert, setHasNewMessageAlert] = useState(true);

  const endOfMessagesRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (endOfMessagesRef.current) {
      endOfMessagesRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, loading]);

  const quickQuestions = [
    "What printing method is best?",
    "What are your bulk discounts?",
    "Do you ship worldwide?"
  ];

  const handleSendMessage = async (textToSend?: string) => {
    const text = textToSend || inputMsg;
    if (!text.trim()) return;

    const userMessage: Message = { role: 'user', content: text };
    setMessages(prev => [...prev, userMessage]);
    setInputMsg('');
    setLoading(true);

    try {
      const res = await fetch('/api/gemini/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: text,
          history: messages
        })
      });
      const data = await res.json();
      const assistantMessage: Message = { role: 'assistant', content: data.text };
      setMessages(prev => [...prev, assistantMessage]);
    } catch (err) {
      console.error(err);
      setMessages(prev => [
        ...prev,
        { role: 'assistant', content: "I am having trouble reaching our design database right now, but PrintCraft Studio offers Premium T-Shirts ($24.99) and Pullover Hoodies ($49.99) with full-color custom printing! Sizing is true-to-fit." }
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleToggle = () => {
    setIsOpen(!isOpen);
    setHasNewMessageAlert(false);
  };

  return (
    <div id="rag-assistant-wrapper" className="fixed bottom-6 right-6 z-45 font-sans flex flex-col items-end gap-3">
      
      {/* Floating Welcome Prompt Badges */}
      <AnimatePresence>
        {!isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 10, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.95 }}
            className="bg-white px-4 py-2 rounded-full shadow-lg border border-gray-100 text-xs font-medium flex items-center gap-2 select-none"
          >
            <span className="flex h-2 w-2 rounded-full bg-green-500 animate-pulse"></span>
            <span>Hi, I'm <span className="font-bold text-[#111111]">PrintCraft AI</span>. Need help?</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Floating Toggle Bubble */}
      <div className="relative">
        {hasNewMessageAlert && !isOpen && (
          <span className="absolute -top-1 -right-1 flex h-3.5 w-3.5 z-10">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-3.5 w-3.5 bg-[#2563EB] text-white text-[8px] font-mono font-bold items-center justify-center">1</span>
          </span>
        )}
        <button
          onClick={handleToggle}
          className="w-16 h-16 bg-[#2563EB] text-white rounded-2xl shadow-2xl flex items-center justify-center hover:bg-[#111111] transition-all duration-300 active:scale-95 cursor-pointer"
        >
          {isOpen ? <X className="w-7 h-7 text-white" /> : <MessageSquare className="w-7 h-7 text-white" />}
        </button>
      </div>

      {/* Floating Chat Drawer Box */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 30 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 30 }}
            className="absolute bottom-20 right-0 w-[350px] sm:w-[400px] h-[520px] bg-white border border-gray-100 rounded-3xl shadow-[0_32px_64px_-16px_rgba(0,0,0,0.12)] flex flex-col justify-between overflow-hidden z-50"
          >
            {/* Header */}
            <div className="bg-[#111111] p-4 text-white flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-[#2563EB] flex items-center justify-center">
                  <Bot className="w-4.5 h-4.5 text-white" />
                </div>
                <div>
                  <h4 className="text-xs font-bold font-sans">PrintCraft AI</h4>
                  <span className="text-[9px] font-mono text-green-400 font-bold uppercase flex items-center gap-1">
                    <span className="w-1.5 h-1.5 bg-green-400 rounded-full animate-ping"></span>
                    Sales & Support Specialist
                  </span>
                </div>
              </div>
              
              <button
                onClick={() => setIsOpen(false)}
                className="p-1 text-gray-400 hover:text-white rounded-lg cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Messages Body */}
            <div className="flex-grow p-4 overflow-y-auto space-y-4 bg-gray-50/50">
              
              {messages.map((m, idx) => (
                <div key={idx} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                  <div
                    className={`max-w-[85%] rounded-2xl p-3 text-xs leading-relaxed ${
                      m.role === 'user'
                        ? 'bg-[#2563EB] text-white rounded-tr-none shadow-sm'
                        : 'bg-white border border-gray-100 text-[#111111] rounded-tl-none shadow-sm'
                    }`}
                  >
                    {/* Basic Markdown Parser simulation */}
                    <div className="space-y-1.5">
                      {m.content.split('\n').map((line, lIdx) => {
                        let textLine = line;
                        // Bold tags
                        if (textLine.includes('**')) {
                          const parts = textLine.split('**');
                          return (
                            <p key={lIdx}>
                              {parts.map((p, pIdx) => pIdx % 2 === 1 ? <strong key={pIdx} className="font-bold">{p}</strong> : p)}
                            </p>
                          );
                        }
                        return <p key={lIdx}>{textLine}</p>;
                      })}
                    </div>
                  </div>
                </div>
              ))}

              {loading && (
                <div className="flex justify-start">
                  <div className="bg-white border border-gray-100 rounded-2xl rounded-tl-none p-3 shadow-sm flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                    <span className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                    <span className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                  </div>
                </div>
              )}

              <div ref={endOfMessagesRef} />
            </div>

            {/* Quick action buttons & Prompt input */}
            <div className="p-3 bg-white border-t border-gray-100 space-y-3">
              
              {/* Quick Suggestion buttons */}
              {messages.length < 3 && (
                <div className="flex gap-1.5 overflow-x-auto pb-1 select-none">
                  {quickQuestions.map((q, idx) => (
                    <button
                      key={idx}
                      onClick={() => handleSendMessage(q)}
                      className="text-[10px] font-sans font-medium text-gray-500 hover:text-[#111111] bg-gray-50 hover:bg-gray-100 border border-gray-200/50 px-2.5 py-1.5 rounded-xl shrink-0 cursor-pointer"
                    >
                      {q}
                    </button>
                  ))}
                </div>
              )}

              <div className="flex gap-2 items-center">
                <input
                  type="text"
                  value={inputMsg}
                  onChange={(e) => setInputMsg(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
                  placeholder="Ask about sizes, bulk discounts, print..."
                  className="flex-grow bg-gray-50 border border-gray-100 focus:border-gray-200 rounded-xl py-2 px-3 text-xs outline-none"
                />
                
                <button
                  onClick={() => handleSendMessage()}
                  className="p-2 bg-[#111111] text-white rounded-xl hover:bg-[#2563EB] transition-colors cursor-pointer shrink-0"
                >
                  <Send className="w-4 h-4 text-white" />
                </button>
              </div>

              {/* Disclaimer */}
              <div className="flex items-center justify-center gap-1 text-[9px] font-mono text-gray-400">
                <Sparkles className="w-3 h-3 text-[#2563EB]" />
                <span>Powered by Gemini 3.5-Flash RAG engine</span>
              </div>
            </div>

          </motion.div>
        )}
      </AnimatePresence>

    </div>
  );
}
