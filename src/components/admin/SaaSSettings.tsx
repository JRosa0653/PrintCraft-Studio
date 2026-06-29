/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { 
  Settings, Building, Mail, CreditCard, Sparkles, Sliders, Save, RefreshCw
} from 'lucide-react';
import { SaaSAdminSettings } from './adminTypes';
import { MOCK_SETTINGS } from './mockData';

interface SaaSSettingsProps {
  showToast: (msg: string) => void;
}

export default function SaaSSettings({ showToast }: SaaSSettingsProps) {
  const [settings, setSettings] = useState<SaaSAdminSettings>(() => ({ ...MOCK_SETTINGS }));
  const [smtpPassword, setSmtpPassword] = useState('••••••••••••');

  const handleSaveSettings = (e: React.FormEvent) => {
    e.preventDefault();
    showToast('⚙️ Enterprise SaaS settings updated globally across all modules!');
  };

  return (
    <div className="space-y-6">
      
      {/* Header bar */}
      <div className="bg-white border border-slate-100 p-6 rounded-3xl shadow-sm">
        <div>
          <h3 className="font-sans font-black text-slate-900 text-base">Global Administration Control Center</h3>
          <p className="text-xs text-slate-400 font-mono mt-0.5">Calibrate branding parameters, payment engines, and system automation variables</p>
        </div>
      </div>

      <form onSubmit={handleSaveSettings} className="grid grid-cols-1 lg:grid-cols-2 gap-6">

        {/* Left side parameters: Brand & SMTP */}
        <div className="space-y-6">
          
          {/* Section A: Brand & Company Info */}
          <div className="bg-white border border-slate-100 rounded-3xl p-6 shadow-sm space-y-4">
            <span className="text-xs font-mono font-bold text-slate-800 flex items-center gap-1.5 border-b border-slate-50 pb-2">
              <Building className="w-4 h-4 text-indigo-500" />
              <span>Branding & Corporation Identity</span>
            </span>

            <div className="space-y-4 text-xs text-slate-600 font-medium">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-mono uppercase font-bold text-slate-400">Corporation Name</label>
                  <input 
                    type="text" 
                    value={settings.companyName}
                    onChange={(e) => setSettings({ ...settings, companyName: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-100 py-2.5 px-3 rounded-xl outline-none"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-mono uppercase font-bold text-slate-400">Support Desks Email</label>
                  <input 
                    type="email" 
                    value={settings.supportEmail}
                    onChange={(e) => setSettings({ ...settings, supportEmail: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-100 py-2.5 px-3 rounded-xl outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-mono uppercase font-bold text-slate-400">Active Brand Color (Hex)</label>
                  <div className="flex gap-2">
                    <input 
                      type="text" 
                      value={settings.brandColor}
                      onChange={(e) => setSettings({ ...settings, brandColor: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-100 py-2.5 px-3 rounded-xl outline-none font-mono"
                    />
                    <span 
                      className="w-10 h-10 rounded-xl border border-slate-100 shrink-0" 
                      style={{ backgroundColor: settings.brandColor }}
                    ></span>
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-mono uppercase font-bold text-slate-400">Brand Logo URL</label>
                  <input 
                    type="text" 
                    value={settings.logoUrl}
                    onChange={(e) => setSettings({ ...settings, logoUrl: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-100 py-2.5 px-3 rounded-xl outline-none"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Section B: Email & SMTP Notification controls */}
          <div className="bg-white border border-slate-100 rounded-3xl p-6 shadow-sm space-y-4">
            <span className="text-xs font-mono font-bold text-slate-800 flex items-center gap-1.5 border-b border-slate-50 pb-2">
              <Mail className="w-4 h-4 text-indigo-500" />
              <span>Email & SMTP Notification Outbox</span>
            </span>

            <div className="space-y-4 text-xs text-slate-600 font-medium">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-mono uppercase font-bold text-slate-400">SMTP Outbox Host</label>
                  <input 
                    type="text" 
                    value={settings.smtpHost}
                    onChange={(e) => setSettings({ ...settings, smtpHost: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-100 py-2.5 px-3 rounded-xl outline-none font-mono"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-mono uppercase font-bold text-slate-400">SMTP Connection Port</label>
                  <input 
                    type="number" 
                    value={settings.smtpPort}
                    onChange={(e) => setSettings({ ...settings, smtpPort: parseInt(e.target.value) || 465 })}
                    className="w-full bg-slate-50 border border-slate-100 py-2.5 px-3 rounded-xl outline-none font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-mono uppercase font-bold text-slate-400">SMTP Username</label>
                  <input 
                    type="text" 
                    value={settings.smtpUsername}
                    onChange={(e) => setSettings({ ...settings, smtpUsername: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-100 py-2.5 px-3 rounded-xl outline-none"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-mono uppercase font-bold text-slate-400">SMTP Auth Password</label>
                  <input 
                    type="password" 
                    value={smtpPassword}
                    onChange={(e) => setSmtpPassword(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-100 py-2.5 px-3 rounded-xl outline-none"
                  />
                </div>
              </div>
            </div>
          </div>

        </div>

        {/* Right side parameters: Gateways & Gemini AI settings */}
        <div className="space-y-6">
          
          {/* Section C: Payment Processors Gateways */}
          <div className="bg-white border border-slate-100 rounded-3xl p-6 shadow-sm space-y-4">
            <span className="text-xs font-mono font-bold text-slate-800 flex items-center gap-1.5 border-b border-slate-50 pb-2">
              <CreditCard className="w-4 h-4 text-indigo-500" />
              <span>Checkout Payment Gateways</span>
            </span>

            <div className="space-y-4 text-xs text-slate-600 font-medium">
              <div className="flex items-center justify-between p-3 bg-slate-50 border border-slate-100 rounded-2xl">
                <div>
                  <span className="font-bold text-slate-900 block">Stripe Card API Terminal</span>
                  <span className="text-[9px] text-slate-400 font-mono block mt-0.5">Process Visa, Mastercard, and Apple Pay instantly</span>
                </div>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input 
                    type="checkbox" 
                    checked={settings.stripeEnabled}
                    onChange={(e) => setSettings({ ...settings, stripeEnabled: e.target.checked })}
                    className="sr-only peer" 
                  />
                  <div className="w-9 h-5 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-indigo-600"></div>
                </label>
              </div>

              <div className="flex items-center justify-between p-3 bg-slate-50 border border-slate-100 rounded-2xl">
                <div>
                  <span className="font-bold text-slate-900 block">PayPal Express Checkout</span>
                  <span className="text-[9px] text-slate-400 font-mono block mt-0.5">Provide flexible smart PayPal button integrations</span>
                </div>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input 
                    type="checkbox" 
                    checked={settings.paypalEnabled}
                    onChange={(e) => setSettings({ ...settings, paypalEnabled: e.target.checked })}
                    className="sr-only peer" 
                  />
                  <div className="w-9 h-5 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-indigo-600"></div>
                </label>
              </div>
            </div>
          </div>

          {/* Section D: Gemini AI Intelligence sliders */}
          <div className="bg-white border border-slate-100 rounded-3xl p-6 shadow-sm space-y-4">
            <span className="text-xs font-mono font-bold text-slate-800 flex items-center gap-1.5 border-b border-slate-50 pb-2">
              <Sparkles className="w-4 h-4 text-indigo-500" />
              <span>Gemini AI Engine Calibration</span>
            </span>

            <div className="space-y-5 text-xs text-slate-600 font-medium">
              <div className="space-y-2">
                <div className="flex justify-between items-center font-mono">
                  <span className="font-bold text-slate-800">System Generation Temperature</span>
                  <span className="font-bold text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded-md text-[10px]">{settings.aiTemperature}</span>
                </div>
                <input 
                  type="range" 
                  min="0.0" 
                  max="1.0" 
                  step="0.05"
                  value={settings.aiTemperature}
                  onChange={(e) => setSettings({ ...settings, aiTemperature: parseFloat(e.target.value) || 0 })}
                  className="w-full accent-indigo-600 h-1.5 bg-slate-100 rounded-lg cursor-pointer"
                />
                <span className="block text-[9px] text-slate-400 font-mono mt-1">Lower temperatures result in rigid, template-aligned, and deterministic outputs.</span>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-mono uppercase font-bold text-slate-400">Gemini Active Model Name</label>
                <select 
                  value={settings.aiModelName}
                  onChange={(e) => setSettings({ ...settings, aiModelName: e.target.value })}
                  className="w-full bg-slate-50 border border-slate-100 py-2.5 px-3 rounded-xl outline-none font-bold text-slate-700"
                >
                  <option value="gemini-2.5-flash">Gemini 2.5 Flash (Ultra Fast, Default)</option>
                  <option value="gemini-2.5-pro">Gemini 2.5 Pro (Rich Intelligence)</option>
                </select>
              </div>
            </div>
          </div>

          <button 
            type="submit"
            className="w-full bg-slate-900 hover:bg-slate-800 text-white font-bold py-3.5 rounded-2xl text-xs flex items-center justify-center gap-2 cursor-pointer shadow-lg transition-all"
          >
            <Save className="w-4 h-4" />
            <span>Save System Configurations</span>
          </button>

        </div>

      </form>

    </div>
  );
}
