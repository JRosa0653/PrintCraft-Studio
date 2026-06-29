/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { 
  Sparkles, History, Bot, BookOpen, Terminal, CheckCircle2, 
  Trash2, Plus, Play, ChevronRight, Cpu, Gauge
} from 'lucide-react';
import { PromptTemplate, SavedDesign } from './adminTypes';
import { PROMPT_TEMPLATES, MOCK_KNOWLEDGE_BASE } from './mockData';

interface AIManagerProps {
  showToast: (msg: string) => void;
}

export default function AIManager({ showToast }: AIManagerProps) {
  const [prompts, setPrompts] = useState<PromptTemplate[]>(() => [...PROMPT_TEMPLATES]);
  const [knowledgeBase, setKnowledgeBase] = useState(() => [...MOCK_KNOWLEDGE_BASE]);
  
  // New prompt input form
  const [newTitle, setNewTitle] = useState('');
  const [newPromptText, setNewPromptText] = useState('');
  
  // Knowledge Base form
  const [newKbDoc, setNewKbDoc] = useState('');

  // AI stats metrics
  const aiStats = [
    { title: "Average Latency", val: "1.24s", trend: "-12.4%", desc: "Cloud Run execution speed" },
    { title: "Token Allocation", val: "48,220", trend: "78% remaining", desc: "Weekly developer quota" },
    { title: "Accuracy Grounding", val: "99.4%", trend: "+0.15%", desc: "No halluncinations reported" },
    { title: "Calibration Temp", val: "0.22", trend: "Deterministic", desc: "Rigid JSON system format" }
  ];

  const handleAddPrompt = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle || !newPromptText) {
      showToast('⚠️ Title and Prompt contents are required.');
      return;
    }
    const created: PromptTemplate = {
      id: `prompt-${Date.now()}`,
      name: newTitle,
      systemPrompt: newPromptText,
      description: 'System-engineered design generation context',
      temperature: 0.2,
      isActive: true
    };
    setPrompts(prev => [created, ...prev]);
    setNewTitle('');
    setNewPromptText('');
    showToast(`🤖 Successfully compiled and active prompt template "${newTitle}"`);
  };

  const handleTogglePrompt = (id: string) => {
    setPrompts(prev => prev.map(p => p.id === id ? { ...p, isActive: !p.isActive } : p));
    showToast('⚙️ Prompt priority toggled.');
  };

  const handleDeletePrompt = (id: string) => {
    setPrompts(prev => prev.filter(p => p.id !== id));
    showToast('🗑️ Prompt template deleted.');
  };

  const handleAddKbDoc = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newKbDoc) return;
    const doc = {
      id: `doc-${Date.now()}`,
      title: 'Supplemental Garment Specification',
      content: newKbDoc,
      lastUpdated: new Date().toISOString().split('T')[0]
    };
    setKnowledgeBase(prev => [doc, ...prev]);
    setNewKbDoc('');
    showToast('📚 Grounded new apparel specifications into vector context dictionary.');
  };

  return (
    <div className="space-y-6">
      
      {/* 1. AI Telemetry Board */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6">
        {aiStats.map((stat, idx) => (
          <div key={idx} className="bg-white border border-slate-100 p-5 rounded-3xl shadow-sm space-y-2">
            <div className="flex justify-between items-center text-slate-400">
              <span className="text-[10px] text-slate-400 font-mono font-bold uppercase tracking-wider">{stat.title}</span>
              <Gauge className="w-4 h-4 text-indigo-500" />
            </div>
            <div>
              <span className="text-xl sm:text-2xl font-black text-slate-900 font-sans">{stat.val}</span>
              <span className="block text-[9px] text-indigo-600 font-mono font-bold mt-1.5">{stat.desc}</span>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

        {/* Column 1: System Prompt Manager */}
        <div className="bg-white border border-slate-100 rounded-3xl p-6 shadow-sm space-y-4">
          <div className="flex justify-between items-center">
            <div>
              <h3 className="font-sans font-bold text-slate-900 text-sm">System Prompt Manager</h3>
              <p className="text-xs text-slate-400 font-mono">Engineered prompt context routing templates</p>
            </div>
            <Sparkles className="w-5 h-5 text-indigo-500 animate-pulse" />
          </div>

          <div className="space-y-4">
            
            {/* List prompts */}
            <div className="space-y-3.5 max-h-72 overflow-y-auto">
              {prompts.map((p) => (
                <div key={p.id} className="p-4 bg-slate-50 border border-slate-100 rounded-2xl relative">
                  <div className="flex justify-between items-start">
                    <div>
                      <span className="text-[10px] text-indigo-600 font-mono font-bold">{p.id.toUpperCase()}</span>
                      <h4 className="font-bold text-slate-900 text-xs mt-0.5">{p.name}</h4>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <button 
                        onClick={() => handleTogglePrompt(p.id)}
                        className={`text-[9px] font-mono py-0.5 px-2 rounded font-bold uppercase cursor-pointer border ${
                          p.isActive 
                            ? 'bg-emerald-50 border-emerald-200 text-emerald-700' 
                            : 'bg-slate-100 border-slate-200 text-slate-400'
                        }`}
                      >
                        {p.isActive ? 'Active' : 'Disabled'}
                      </button>
                      <button 
                        onClick={() => handleDeletePrompt(p.id)}
                        className="p-1 hover:bg-slate-200 rounded text-slate-400 hover:text-red-500"
                        title="Delete prompt template"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  <p className="text-[10px] text-slate-500 font-mono mt-2 leading-relaxed bg-white border border-slate-100 p-2.5 rounded-lg line-clamp-2">
                    {p.systemPrompt}
                  </p>
                </div>
              ))}
            </div>

            {/* Quick add prompt */}
            <form onSubmit={handleAddPrompt} className="border-t border-slate-100 pt-4 space-y-3.5 text-xs">
              <span className="font-bold text-slate-900 block font-sans">Compile new system template</span>
              
              <div className="grid grid-cols-1 gap-3">
                <input 
                  type="text" 
                  placeholder="e.g. Vintage Apparel Descriptor"
                  required
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-100 py-2.5 px-3 rounded-xl outline-none"
                />
                
                <textarea 
                  placeholder="Write the precise system prompt constraints. Ensure perfect output layout parameters..."
                  required
                  value={newPromptText}
                  onChange={(e) => setNewPromptText(e.target.value)}
                  rows={3}
                  className="w-full bg-slate-50 border border-slate-100 p-2.5 rounded-xl outline-none font-mono text-[10px]"
                />
              </div>

              <button 
                type="submit"
                className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-2.5 rounded-xl flex items-center justify-center gap-2 cursor-pointer shadow-md"
              >
                <Plus className="w-4 h-4" />
                <span>Inject Prompt Template</span>
              </button>
            </form>

          </div>
        </div>

        {/* Column 2: Vector Grounding Knowledge Base */}
        <div className="bg-white border border-slate-100 rounded-3xl p-6 shadow-sm space-y-4">
          <div className="flex justify-between items-center">
            <div>
              <h3 className="font-sans font-bold text-slate-900 text-sm">Grounded Vector Knowledge Base</h3>
              <p className="text-xs text-slate-400 font-mono">Real-time specifications loaded into Gemini context</p>
            </div>
            <BookOpen className="w-5 h-5 text-indigo-500" />
          </div>

          <div className="space-y-4">
            
            <div className="space-y-3.5 max-h-72 overflow-y-auto">
              {knowledgeBase.map((kb) => (
                <div key={kb.id} className="p-4 bg-slate-50 border border-slate-100 rounded-2xl">
                  <div className="flex justify-between items-center mb-1.5">
                    <h4 className="font-bold text-slate-900 text-xs">{kb.title}</h4>
                    <span className="text-[9px] text-slate-400 font-mono">Updated {kb.lastUpdated}</span>
                  </div>
                  <p className="text-[10px] text-slate-500 leading-relaxed font-sans">{kb.content}</p>
                </div>
              ))}
            </div>

            <form onSubmit={handleAddKbDoc} className="border-t border-slate-100 pt-4 space-y-3.5 text-xs">
              <span className="font-bold text-slate-900 block font-sans">Ground supplemental apparel context</span>
              
              <textarea 
                placeholder="Paste technical textile sheets, color matching profiles, or shipping thresholds context..."
                required
                value={newKbDoc}
                onChange={(e) => setNewKbDoc(e.target.value)}
                rows={3}
                className="w-full bg-slate-50 border border-slate-100 p-2.5 rounded-xl outline-none"
              />

              <button 
                type="submit"
                className="w-full bg-slate-900 hover:bg-slate-800 text-white font-bold py-2.5 rounded-xl flex items-center justify-center gap-2 cursor-pointer shadow-md"
              >
                <Bot className="w-4 h-4" />
                <span>Synchronize Grounding Context</span>
              </button>
            </form>

          </div>
        </div>

      </div>

    </div>
  );
}
