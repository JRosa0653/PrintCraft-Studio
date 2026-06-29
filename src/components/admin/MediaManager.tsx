/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { 
  Folder, Image as ImageIcon, Search, Upload, FileCode, Trash2, 
  Sparkles, Grid, List, ChevronRight, FolderPlus
} from 'lucide-react';
import { MediaAsset } from './adminTypes';
import { MOCK_MEDIA } from './mockData';

interface MediaManagerProps {
  showToast: (msg: string) => void;
}

export default function MediaManager({ showToast }: MediaManagerProps) {
  const [assets, setAssets] = useState<MediaAsset[]>(() => [...MOCK_MEDIA]);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeFolder, setActiveFolder] = useState('All');
  
  // Drag and drop uploading state
  const [isDragging, setIsDragging] = useState(false);
  const [uploadProgress, setUploadProgress] = useState<number | null>(null);

  // Folder options
  const folders = ['All', 'customer_artwork', 'blank_templates', 'branding_logos'];

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    
    // Simulate multi-file upload progress
    setUploadProgress(10);
    const interval = setInterval(() => {
      setUploadProgress(prev => {
        if (prev === null) return null;
        if (prev >= 100) {
          clearInterval(interval);
          setTimeout(() => setUploadProgress(null), 1000);
          
          // Inject custom uploaded image to assets list
          const uploaded: MediaAsset = {
            id: `media-${Date.now()}`,
            name: 'User_Custom_Print_Asset.png',
            url: 'https://images.unsplash.com/photo-1579783900882-c0d3dad7b119?w=400&q=80',
            fileType: 'png',
            fileSize: '1.24 MB',
            dimensions: '1800 x 1800 px',
            folder: activeFolder === 'All' ? 'customer_artwork' : activeFolder,
            uploadedAt: new Date().toISOString().split('T')[0]
          };
          setAssets(prevAssets => [uploaded, ...prevAssets]);
          showToast('📸 Successfully uploaded, optimized, and saved customized print graphic layout into media manager.');
          return null;
        }
        return prev + 30;
      });
    }, 200);
  };

  const handleDeleteAsset = (id: string) => {
    setAssets(prev => prev.filter(a => a.id !== id));
    showToast('🗑️ Vector media asset removed from drive storage.');
  };

  // Filter core
  const filteredAssets = assets.filter(a => {
    const matchesSearch = a.name.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesFolder = activeFolder === 'All' || a.folder === activeFolder;
    return matchesSearch && matchesFolder;
  });

  return (
    <div className="space-y-6">
      
      {/* Search and folders control */}
      <div className="bg-white border border-slate-100 p-6 rounded-3xl shadow-sm flex flex-col md:flex-row justify-between gap-4">
        
        {/* Left search */}
        <div className="relative flex-grow max-w-md">
          <Search className="absolute top-1/2 left-4 -translate-y-1/2 text-slate-400 w-4 h-4" />
          <input 
            type="text" 
            placeholder="Search media files by asset title name..." 
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-slate-50 border border-slate-100 py-2.5 pl-11 pr-4 rounded-xl text-xs outline-none focus:bg-white"
          />
        </div>

        {/* Folder selectors tab */}
        <div className="flex flex-wrap gap-2 text-xs">
          {folders.map((f) => (
            <button
              key={f}
              onClick={() => setActiveFolder(f)}
              className={`py-2 px-4 rounded-xl font-mono font-bold uppercase transition-all border ${
                activeFolder === f 
                  ? 'bg-indigo-600 text-white border-indigo-500' 
                  : 'bg-slate-50 hover:bg-slate-100 border-slate-100 text-slate-600'
              }`}
            >
              {f === 'All' ? 'All Drives' : f.replace('_', ' ')}
            </button>
          ))}
        </div>

      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

        {/* Column 1: Drag-and-drop upload workspace */}
        <div className="space-y-6">
          
          <div 
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            className={`border-2 border-dashed rounded-3xl p-8 text-center transition-all duration-300 relative flex flex-col items-center justify-center h-64 ${
              isDragging 
                ? 'border-indigo-600 bg-indigo-50/20' 
                : 'border-slate-200 bg-white hover:border-indigo-500/50'
            }`}
          >
            {uploadProgress !== null ? (
              <div className="space-y-3.5 w-full max-w-[200px]">
                <span className="text-xs font-mono font-bold text-indigo-600 block animate-pulse">OPTIMIZING ASSET {uploadProgress}%</span>
                <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                  <div className="bg-indigo-600 h-full transition-all" style={{ width: `${uploadProgress}%` }}></div>
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="p-4 bg-indigo-50 border border-indigo-150 rounded-2xl text-indigo-600 inline-block">
                  <Upload className="w-6 h-6" />
                </div>
                <div className="space-y-1">
                  <h4 className="font-sans font-bold text-slate-900 text-sm">Drag Print Layout Artwork Here</h4>
                  <p className="text-[10px] text-slate-400 font-mono">PNG, SVG, or high-density vectors accepted</p>
                </div>
              </div>
            )}
          </div>

          {/* Directory folders overview list */}
          <div className="bg-white border border-slate-100 rounded-3xl p-5 shadow-sm space-y-3">
            <span className="text-[10px] text-slate-400 font-mono uppercase font-bold block">Asset Library Directories</span>
            
            <div className="space-y-2.5 text-xs text-slate-700 font-medium">
              {folders.filter(f => f !== 'All').map((fold) => {
                const count = assets.filter(a => a.folder === fold).length;
                return (
                  <div key={fold} className="p-3 bg-slate-50 border border-slate-100 rounded-2xl flex justify-between items-center hover:bg-slate-100 transition-all">
                    <div className="flex items-center gap-2.5">
                      <Folder className="w-4 h-4 text-indigo-500 shrink-0" />
                      <span className="truncate">{fold.replace('_', ' ')}</span>
                    </div>
                    <span className="font-mono text-[10px] bg-white border border-slate-100 text-slate-500 font-bold py-0.5 px-2 rounded-md">{count} items</span>
                  </div>
                );
              })}
            </div>
          </div>

        </div>

        {/* Column 2: Media Assets Grid gallery */}
        <div className="bg-white border border-slate-100 rounded-3xl p-6 shadow-sm lg:col-span-2 space-y-4">
          <div className="flex justify-between items-center border-b border-slate-50 pb-3">
            <span className="text-xs font-mono font-bold text-slate-800">Media Drive Index ({filteredAssets.length} files)</span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
            {filteredAssets.map((asset) => (
              <div key={asset.id} className="border border-slate-100 rounded-2xl p-3 space-y-3 hover:shadow-md hover:border-slate-200 transition-all group bg-slate-50/30">
                
                {/* File preview */}
                <div className="aspect-square rounded-xl bg-white border border-slate-100 overflow-hidden flex items-center justify-center p-2 relative">
                  <span className="absolute top-2 left-2 text-[8px] font-mono font-bold bg-indigo-50 text-indigo-700 border border-indigo-200 py-0.5 px-1.5 rounded uppercase">{asset.fileType}</span>
                  
                  {asset.fileType === 'svg' || asset.fileType === 'ai' ? (
                    <FileCode className="w-10 h-10 text-indigo-500 shrink-0" />
                  ) : (
                    <img 
                      src={asset.url} 
                      alt={asset.name} 
                      className="w-full h-full object-contain"
                      referrerPolicy="no-referrer"
                    />
                  )}
                </div>

                {/* Info and delete actions */}
                <div className="space-y-1">
                  <span className="font-bold text-slate-900 text-xs block truncate" title={asset.name}>{asset.name}</span>
                  <div className="flex justify-between items-center text-[9px] font-mono text-slate-400">
                    <span>{asset.fileSize}</span>
                    <span>{asset.dimensions}</span>
                  </div>
                </div>

                <div className="flex justify-end pt-1.5 border-t border-slate-100">
                  <button 
                    onClick={() => handleDeleteAsset(asset.id)}
                    className="p-1 text-slate-300 hover:text-red-500 hover:bg-slate-100 rounded transition-all cursor-pointer"
                    title="Purge asset"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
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
