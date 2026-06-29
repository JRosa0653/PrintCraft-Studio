/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { 
  Printer, Play, CheckCircle2, XCircle, Download, UserCheck, 
  RefreshCw, Layers, ShieldAlert, Sparkles, ChevronRight
} from 'lucide-react';

interface PrintingQueueProps {
  showToast: (msg: string) => void;
}

interface ActivePrintJob {
  id: string;
  orderId: string;
  customerName: string;
  garmentName: string;
  color: string;
  size: string;
  artworkPreviewUrl: string;
  printAreas: {
    front: boolean;
    back: boolean;
    sleeves: boolean;
  };
  printSize: string; // e.g. 14x16 inches
  printMethod: 'Direct-to-Garment (DTG)' | 'Direct-to-Film (DTF)' | 'Artisan Embroidery' | 'High-Density Vinyl';
  assignedOperator: string;
  estimatedCompletion: string;
  stage: 'Artwork Review' | 'Color Calibration' | 'Ink Jet Printing' | 'Heat Press Curing' | 'Quality Check' | 'Bagged';
  progress: number; // 0 to 100
  artworkApproved: boolean | null; // null = pending, true = approved, false = rejected
}

export default function PrintingQueue({ showToast }: PrintingQueueProps) {
  // Generous production-grade jobs queue list
  const [jobs, setJobs] = useState<ActivePrintJob[]>([
    {
      id: 'job-501',
      orderId: '8928',
      customerName: 'Apex Design Corp',
      garmentName: 'Signature Premium Cotton Tee',
      color: 'Off-White',
      size: 'XL',
      artworkPreviewUrl: 'https://images.unsplash.com/photo-1579783900882-c0d3dad7b119?w=300&q=80',
      printAreas: { front: true, back: true, sleeves: false },
      printSize: '14.5 x 16.0 inches',
      printMethod: 'Direct-to-Garment (DTG)',
      assignedOperator: 'Diaz Fulfillment Lead',
      estimatedCompletion: '2026-06-28 14:15',
      stage: 'Ink Jet Printing',
      progress: 65,
      artworkApproved: true
    },
    {
      id: 'job-502',
      orderId: '8929',
      customerName: 'Sarah Jenkins',
      garmentName: 'Urban Oversized Heavyweight Tee',
      color: 'Charcoal Black',
      size: 'M',
      artworkPreviewUrl: 'https://images.unsplash.com/photo-1556905055-8f358a7a47b2?w=300&q=80',
      printAreas: { front: true, back: false, sleeves: true },
      printSize: '12.0 x 12.0 inches',
      printMethod: 'Direct-to-Film (DTF)',
      assignedOperator: 'Marcus Vance',
      estimatedCompletion: '2026-06-28 15:30',
      stage: 'Artwork Review',
      progress: 15,
      artworkApproved: null
    },
    {
      id: 'job-503',
      orderId: '8930',
      customerName: 'David Miller',
      garmentName: 'Elite Heavyweight Hoodie',
      color: 'Forest Green',
      size: 'L',
      artworkPreviewUrl: 'https://images.unsplash.com/photo-1579783900882-c0d3dad7b119?w=300&q=80',
      printAreas: { front: false, back: true, sleeves: false },
      printSize: '15.0 x 18.0 inches',
      printMethod: 'Artisan Embroidery',
      assignedOperator: 'Claire Dubois',
      estimatedCompletion: '2026-06-28 16:45',
      stage: 'Color Calibration',
      progress: 35,
      artworkApproved: true
    }
  ]);

  const handleApproveArtwork = (jobId: string) => {
    setJobs(prev => prev.map(j => j.id === jobId ? { ...j, artworkApproved: true, stage: 'Color Calibration', progress: 30 } : j));
    showToast(`✅ Artwork approved for print job #${jobId}. Advancing to Color Calibration.`);
  };

  const handleRejectArtwork = (jobId: string) => {
    setJobs(prev => prev.map(j => j.id === jobId ? { ...j, artworkApproved: false, stage: 'Artwork Review', progress: 5 } : j));
    showToast(`⚠️ Artwork rejected for print job #${jobId}. Re-evaluation requested from customer support.`);
  };

  const handleAdvanceStage = (jobId: string) => {
    setJobs(prev => prev.map(j => {
      if (j.id === jobId) {
        let nextStage: ActivePrintJob['stage'] = 'Artwork Review';
        let nextProgress = j.progress;
        
        if (j.stage === 'Artwork Review') { nextStage = 'Color Calibration'; nextProgress = 30; }
        else if (j.stage === 'Color Calibration') { nextStage = 'Ink Jet Printing'; nextProgress = 55; }
        else if (j.stage === 'Ink Jet Printing') { nextStage = 'Heat Press Curing'; nextProgress = 75; }
        else if (j.stage === 'Heat Press Curing') { nextStage = 'Quality Check'; nextProgress = 90; }
        else if (j.stage === 'Quality Check') { nextStage = 'Bagged'; nextProgress = 100; }
        else if (j.stage === 'Bagged') { nextStage = 'Bagged'; nextProgress = 100; showToast(`🎉 Job #${jobId} is fully finished and bagged.`); return j; }

        showToast(`⚙️ Job #${jobId} advanced to stage: ${nextStage}`);
        return { ...j, stage: nextStage, progress: nextProgress };
      }
      return j;
    }));
  };

  const handleDownloadArtwork = (jobId: string, format: 'PNG' | 'PDF' | 'SVG') => {
    showToast(`📥 Downloading vector artwork file for Job #${jobId} in high-resolution .${format.toLowerCase()} layout...`);
  };

  return (
    <div className="space-y-6">
      
      {/* 1. Header indicators */}
      <div className="bg-white border border-slate-100 p-6 rounded-3xl shadow-sm flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h3 className="font-sans font-black text-slate-900 text-base">Direct Digital Printing Queue</h3>
          <p className="text-xs text-slate-400 font-mono mt-0.5">Active DTG and DTF industrial print beds status</p>
        </div>
        <div className="flex gap-2 text-xs font-mono font-bold text-indigo-700 bg-indigo-50/50 py-1.5 px-3.5 rounded-xl border border-indigo-100/40">
          <RefreshCw className="w-3.5 h-3.5 animate-spin" />
          <span>Fulfillment feed synchronizing live</span>
        </div>
      </div>

      {/* 2. Active Printing Jobs list */}
      <div className="space-y-6">
        {jobs.map((job) => (
          <div 
            key={job.id} 
            className="bg-white border border-slate-100 rounded-3xl p-6 shadow-sm flex flex-col lg:flex-row gap-6 hover:border-slate-200 transition-all"
          >
            
            {/* Artwork Preview (Front/Back layout thumbnail) */}
            <div className="w-full lg:w-44 shrink-0 flex flex-col items-center justify-center bg-slate-50 border border-slate-100 p-4 rounded-2xl relative">
              <span className="text-[8px] font-mono font-bold text-slate-400 absolute top-2 uppercase tracking-widest">Artwork Preview</span>
              <img 
                src={job.artworkPreviewUrl} 
                alt="artwork template" 
                className="w-24 h-24 object-contain drop-shadow-md rounded-lg my-2"
                referrerPolicy="no-referrer"
              />
              <div className="flex gap-1.5 mt-2">
                <span className={`text-[8px] font-mono font-bold py-0.5 px-1 rounded uppercase ${job.printAreas.front ? 'bg-indigo-50 text-indigo-600 border border-indigo-200' : 'bg-slate-100 text-slate-300'}`}>Front</span>
                <span className={`text-[8px] font-mono font-bold py-0.5 px-1 rounded uppercase ${job.printAreas.back ? 'bg-indigo-50 text-indigo-600 border border-indigo-200' : 'bg-slate-100 text-slate-300'}`}>Back</span>
                <span className={`text-[8px] font-mono font-bold py-0.5 px-1 rounded uppercase ${job.printAreas.sleeves ? 'bg-indigo-50 text-indigo-600 border border-indigo-200' : 'bg-slate-100 text-slate-300'}`}>Sleeve</span>
              </div>
            </div>

            {/* Print metrics breakdown */}
            <div className="flex-grow space-y-4 min-w-0">
              
              {/* Header metrics */}
              <div className="flex flex-col sm:flex-row justify-between gap-4 pb-3 border-b border-slate-50">
                <div>
                  <span className="text-[10px] text-indigo-600 font-mono font-bold uppercase block">Job ID: #{job.id} (Order Ref #{job.orderId})</span>
                  <h4 className="font-bold text-slate-900 text-sm mt-0.5">{job.garmentName} ({job.color}, Size {job.size})</h4>
                  <p className="text-[10px] text-slate-400 font-mono">Assigned Printer Operator: {job.assignedOperator}</p>
                </div>

                <div className="text-right">
                  <span className="text-[10px] text-slate-400 font-mono uppercase block">Estimated Delivery</span>
                  <span className="font-mono font-bold text-slate-900 text-xs block mt-0.5">{job.estimatedCompletion}</span>
                  <span className="text-[9px] bg-slate-100 text-slate-600 font-mono py-0.5 px-1.5 rounded-md font-bold uppercase mt-1 inline-block">{job.printMethod}</span>
                </div>
              </div>

              {/* Progress and Production Stages Track */}
              <div className="space-y-2">
                <div className="flex justify-between items-center text-xs">
                  <div className="flex items-center gap-1.5 font-mono text-slate-700">
                    <Layers className="w-3.5 h-3.5 text-slate-400" />
                    <span>Active Stage:</span>
                    <span className="font-bold text-indigo-600 uppercase">{job.stage}</span>
                  </div>
                  <span className="font-mono font-bold text-slate-950">{job.progress}%</span>
                </div>

                {/* Progress bar */}
                <div className="w-full bg-slate-100 h-2.5 rounded-full overflow-hidden">
                  <div 
                    className="bg-indigo-600 h-full rounded-full transition-all duration-500"
                    style={{ width: `${job.progress}%` }}
                  ></div>
                </div>

                {/* Checklist indicators */}
                <div className="grid grid-cols-6 gap-2 text-[8px] sm:text-[9px] font-mono text-slate-400 text-center font-bold">
                  {['Artwork Review', 'Color Calibration', 'Ink Jet Printing', 'Heat Press Curing', 'Quality Check', 'Bagged'].map((stg) => {
                    const isPassed = job.progress >= (stg === 'Artwork Review' ? 10 : stg === 'Color Calibration' ? 30 : stg === 'Ink Jet Printing' ? 55 : stg === 'Heat Press Curing' ? 75 : stg === 'Quality Check' ? 90 : 100);
                    return (
                      <span 
                        key={stg} 
                        className={`py-1 rounded-md transition-all truncate px-1 border ${
                          isPassed 
                            ? 'bg-indigo-50 border-indigo-150 text-indigo-600' 
                            : 'bg-slate-50 border-slate-100 text-slate-300'
                        }`}
                      >
                        {stg === 'Color Calibration' ? 'Calibration' : stg === 'Ink Jet Printing' ? 'Printing' : stg === 'Heat Press Curing' ? 'Curing' : stg}
                      </span>
                    );
                  })}
                </div>
              </div>

              {/* Control Triggers */}
              <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
                
                {/* Artwork approval segment */}
                <div className="flex items-center gap-2">
                  <span className="text-[10px] text-slate-400 font-mono uppercase font-bold">Artwork Approval:</span>
                  {job.artworkApproved === null ? (
                    <div className="flex gap-1.5">
                      <button 
                        onClick={() => handleApproveArtwork(job.id)}
                        className="flex items-center gap-1 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 font-bold font-mono text-[9px] uppercase py-1 px-2 rounded-lg border border-emerald-200 transition-all cursor-pointer"
                      >
                        <CheckCircle2 className="w-3 h-3" />
                        <span>Approve</span>
                      </button>
                      <button 
                        onClick={() => handleRejectArtwork(job.id)}
                        className="flex items-center gap-1 bg-red-50 hover:bg-red-100 text-red-700 font-bold font-mono text-[9px] uppercase py-1 px-2 rounded-lg border border-red-200 transition-all cursor-pointer"
                      >
                        <XCircle className="w-3 h-3" />
                        <span>Reject</span>
                      </button>
                    </div>
                  ) : (
                    <span className={`text-[9px] font-mono font-bold uppercase py-1 px-2.5 rounded-lg ${job.artworkApproved ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 'bg-red-50 text-red-700 border border-red-200'}`}>
                      {job.artworkApproved ? 'Approved for Print' : 'Rejected'}
                    </span>
                  )}
                </div>

                {/* Print assets downloads and next phase triggers */}
                <div className="flex items-center gap-2">
                  <button 
                    onClick={() => handleAdvanceStage(job.id)}
                    className="bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-1.5 px-3.5 rounded-xl text-xs flex items-center gap-1 cursor-pointer transition-all"
                  >
                    <Play className="w-3 h-3" />
                    <span>Advance Stage</span>
                  </button>

                  <div className="h-5 w-[1px] bg-slate-200 mx-1"></div>

                  <span className="text-[9px] text-slate-400 font-mono font-bold uppercase mr-1">Download Artwork:</span>
                  <div className="flex gap-1">
                    <button 
                      onClick={() => handleDownloadArtwork(job.id, 'PNG')}
                      className="p-1.5 border border-slate-100 hover:bg-slate-50 rounded text-slate-400 hover:text-slate-800"
                      title="Download artwork high density PNG"
                    >
                      <span className="font-mono text-[10px] font-bold">PNG</span>
                    </button>
                    <button 
                      onClick={() => handleDownloadArtwork(job.id, 'SVG')}
                      className="p-1.5 border border-slate-100 hover:bg-slate-50 rounded text-slate-400 hover:text-slate-800"
                      title="Download vector SVG"
                    >
                      <span className="font-mono text-[10px] font-bold">SVG</span>
                    </button>
                    <button 
                      onClick={() => handleDownloadArtwork(job.id, 'PDF')}
                      className="p-1.5 border border-slate-100 hover:bg-slate-50 rounded text-slate-400 hover:text-slate-800"
                      title="Download print layout PDF"
                    >
                      <span className="font-mono text-[10px] font-bold">PDF</span>
                    </button>
                  </div>
                </div>

              </div>

            </div>

          </div>
        ))}
      </div>

    </div>
  );
}
