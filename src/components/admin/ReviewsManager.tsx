/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { 
  Star, ThumbsUp, CheckSquare, ShieldCheck, ShieldAlert, Reply, AlertCircle, Trash2
} from 'lucide-react';
import { Review } from '../../types';

interface ReviewsManagerProps {
  showToast: (msg: string) => void;
}

export default function ReviewsManager({ showToast }: ReviewsManagerProps) {
  // Mock review dataset
  const [reviews, setReviews] = useState<Review[]>([
    {
      id: 'rev-201',
      author: 'Avery Davis',
      rating: 5,
      comment: 'Absolutely love the organic heavy canvas of the oversized tee! The print resolution is sharp and resists standard machine washing beautifully.',
      date: '2026-06-25',
      productId: 'classic-white',
      verifiedPurchase: true
    },
    {
      id: 'rev-202',
      author: 'CryptoSpamBot',
      rating: 1,
      comment: 'Earn free bitcoin instantly on spamcoin.biz now! Do not buy shirts, buy crypto!',
      date: '2026-06-27',
      productId: 'classic-white',
      verifiedPurchase: false
    },
    {
      id: 'rev-203',
      author: 'Emma Watson',
      rating: 4,
      comment: 'The fabric feels premium. Sizing runs slightly large, so I suggest ordering one size down for a standard fitted profile.',
      date: '2026-06-26',
      productId: 'classic-white',
      verifiedPurchase: true
    }
  ]);

  // Reply state mapper
  const [replies, setReplies] = useState<Record<string, string>>({});
  const [activeReplyId, setActiveReplyId] = useState<string | null>(null);
  const [replyInput, setReplyInput] = useState('');

  // Moderation state
  const [moderatedReviewIds, setModeratedReviewIds] = useState<Record<string, 'approved' | 'rejected' | 'spam'>>({
    'rev-201': 'approved'
  });

  const handleApprove = (id: string) => {
    setModeratedReviewIds(prev => ({ ...prev, [id]: 'approved' }));
    showToast('✅ Review approved. It is now active and indexable in the public catalog.');
  };

  const handleReject = (id: string) => {
    setModeratedReviewIds(prev => ({ ...prev, [id]: 'rejected' }));
    showToast('🗑️ Review hidden and excluded from catalog index.');
  };

  const handleFlagSpam = (id: string) => {
    setModeratedReviewIds(prev => ({ ...prev, [id]: 'spam' }));
    showToast('🚨 Review flagged as SPAM. Added author bot footprint to block logs.');
  };

  const handleSendReply = (reviewId: string) => {
    if (!replyInput.trim()) return;
    setReplies(prev => ({ ...prev, [reviewId]: replyInput }));
    setActiveReplyId(null);
    setReplyInput('');
    showToast(`💬 Admin reply dispatched successfully.`);
  };

  // Simple heuristic spam detection helper
  const detectSpam = (text: string) => {
    const triggerWords = ['bitcoin', 'crypto', 'coin.biz', 'earn free', 'viagra'];
    return triggerWords.some(w => text.toLowerCase().includes(w));
  };

  return (
    <div className="space-y-6">
      
      {/* Overview stats */}
      <div className="bg-white border border-slate-100 p-6 rounded-3xl shadow-sm">
        <div>
          <h3 className="font-sans font-black text-slate-900 text-base">Garment Customer Feedback Moderation</h3>
          <p className="text-xs text-slate-400 font-mono mt-0.5">Approve verified purchaser feedback or purge automated comment script telemetry</p>
        </div>
      </div>

      {/* List reviews */}
      <div className="space-y-4">
        {reviews.map((rev) => {
          const status = moderatedReviewIds[rev.id] || 'pending';
          const isSuspectedSpam = detectSpam(rev.comment);
          
          return (
            <div 
              key={rev.id} 
              className={`bg-white border rounded-3xl p-6 shadow-sm space-y-4 transition-all ${
                status === 'approved' ? 'border-emerald-100' :
                status === 'spam' || isSuspectedSpam ? 'border-red-100 bg-red-50/10' : 'border-slate-100'
              }`}
            >
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 pb-3 border-b border-slate-50">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-slate-950 text-sm">{rev.author}</span>
                    {rev.verifiedPurchase && (
                      <span className="text-[8px] font-mono font-bold bg-emerald-50 text-emerald-700 border border-emerald-200 py-0.5 px-1.5 rounded uppercase">Verified Buyer</span>
                    )}
                  </div>
                  <span className="text-[9px] text-slate-400 font-mono">{rev.date} | Product Reference ID: #{rev.productId}</span>
                </div>

                <div className="flex items-center gap-2">
                  <span className="text-[10px] text-slate-400 font-mono uppercase font-bold">Mod Status:</span>
                  <span className={`text-[9px] font-mono font-bold uppercase py-0.5 px-2 rounded-lg ${
                    status === 'approved' ? 'bg-emerald-50 text-emerald-700' :
                    status === 'rejected' ? 'bg-slate-100 text-slate-500' :
                    status === 'spam' ? 'bg-red-50 text-red-700' : 'bg-amber-50 text-amber-700'
                  }`}>
                    {status}
                  </span>
                </div>
              </div>

              {/* Stars rendering */}
              <div className="flex gap-0.5">
                {Array.from({ length: 5 }).map((_, idx) => (
                  <Star 
                    key={idx} 
                    className={`w-4 h-4 ${idx < rev.rating ? 'text-amber-400 fill-amber-400' : 'text-slate-200'}`} 
                  />
                ))}
              </div>

              {/* Comment text */}
              <p className="text-xs text-slate-700 leading-relaxed font-sans">{rev.comment}</p>

              {/* Heuristic Spam Warning Alert Banner */}
              {isSuspectedSpam && status === 'pending' && (
                <div className="bg-red-50 border border-red-100 p-3.5 rounded-2xl flex items-center gap-2.5 text-xs text-red-700 font-mono font-bold animate-pulse">
                  <AlertCircle className="w-4 h-4 text-red-600" />
                  <span>Heuristics suspect bot spam activity inside this text node sequence! Purging suggested.</span>
                </div>
              )}

              {/* Replies display */}
              {replies[rev.id] && (
                <div className="bg-slate-50 border border-slate-100 p-3.5 rounded-2xl text-xs text-slate-600 leading-relaxed">
                  <span className="font-mono font-black text-indigo-600 block mb-0.5">★ CUSTOMER SUPPORT REPLY:</span>
                  <p>{replies[rev.id]}</p>
                </div>
              )}

              {/* Action Buttons segment */}
              <div className="flex flex-wrap items-center justify-between gap-4 pt-2 border-t border-slate-50">
                <div className="flex items-center gap-2">
                  <button 
                    onClick={() => handleApprove(rev.id)}
                    className="flex items-center gap-1.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 font-bold font-mono text-[9px] uppercase py-1 px-2.5 rounded-xl border border-emerald-200 cursor-pointer"
                  >
                    <ShieldCheck className="w-3.5 h-3.5" />
                    <span>Approve</span>
                  </button>
                  <button 
                    onClick={() => handleReject(rev.id)}
                    className="flex items-center gap-1.5 bg-slate-50 hover:bg-slate-100 text-slate-600 font-bold font-mono text-[9px] uppercase py-1 px-2.5 rounded-xl border border-slate-100 cursor-pointer"
                  >
                    <span>Reject</span>
                  </button>
                  <button 
                    onClick={() => handleFlagSpam(rev.id)}
                    className="flex items-center gap-1.5 bg-red-50 hover:bg-red-100 text-red-700 font-bold font-mono text-[9px] uppercase py-1 px-2.5 rounded-xl border border-red-200 cursor-pointer"
                  >
                    <ShieldAlert className="w-3.5 h-3.5" />
                    <span>Purge Spam</span>
                  </button>
                </div>

                {/* Reply triggering */}
                <div>
                  {activeReplyId === rev.id ? (
                    <div className="flex gap-2 w-full sm:w-auto">
                      <input 
                        type="text" 
                        value={replyInput}
                        onChange={(e) => setReplyInput(e.target.value)}
                        placeholder="Write public client reply..."
                        className="bg-slate-50 border border-slate-150 rounded-xl px-3 py-1.5 text-xs outline-none text-slate-900"
                      />
                      <button 
                        onClick={() => handleSendReply(rev.id)}
                        className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold font-mono text-[10px] uppercase py-1.5 px-3 rounded-xl"
                      >
                        Send
                      </button>
                    </div>
                  ) : (
                    <button 
                      onClick={() => { setActiveReplyId(rev.id); setReplyInput(''); }}
                      className="flex items-center gap-1 text-slate-400 hover:text-slate-800 font-mono font-bold text-[10px] uppercase cursor-pointer"
                    >
                      <Reply className="w-3.5 h-3.5" />
                      <span>Reply</span>
                    </button>
                  )}
                </div>
              </div>

            </div>
          );
        })}
      </div>

    </div>
  );
}
