import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, ShieldAlert, Zap, Globe, Activity, Target, TrendingUp, ArrowRight, CheckCircle2, AlertTriangle, Lightbulb } from 'lucide-react';

interface ScanResultModalProps {
  isOpen: boolean;
  onClose: () => void;
  result: any;
}

export default function ScanResultModal({ isOpen, onClose, result }: ScanResultModalProps) {
  if (!isOpen || !result) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-[110] flex items-center justify-center p-6 bg-black/60 backdrop-blur-md">
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 20 }}
          className="bg-white w-full max-w-4xl rounded-[3rem] shadow-2xl overflow-hidden border border-zinc-200 h-[90vh] flex flex-col"
        >
          {/* Header */}
          <div className="p-8 border-b border-zinc-100 flex items-center justify-between bg-zinc-50/50">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 bg-black flex items-center justify-center rounded-2xl shadow-xl shadow-black/20">
                <ShieldAlert className="text-white" size={28} />
              </div>
              <div>
                <h3 className="text-3xl font-black uppercase tracking-tight italic leading-none mb-1">Intelligence Report</h3>
                <div className="flex items-center gap-2 text-zinc-400">
                  <Globe size={12} />
                  <span className="text-[10px] font-bold uppercase tracking-widest">{result.competitorName} • {result.timestamp?.toDate().toLocaleDateString()} Recon Mission</span>
                </div>
              </div>
            </div>
            <button 
              onClick={onClose} 
              className="p-4 hover:bg-zinc-100 rounded-full transition-colors"
            >
              <X size={24} className="text-zinc-400" />
            </button>
          </div>

          {/* Content */}
          <div className="flex-1 overflow-y-auto p-10 space-y-12 custom-scrollbar">
            {/* Executive Summary */}
            <section className="space-y-6">
              <div className="flex items-center gap-3">
                <div className="w-1.5 h-6 bg-black rounded-full" />
                <h4 className="text-xl font-black uppercase tracking-tight italic">Executive Summary</h4>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="p-6 bg-zinc-50 rounded-3xl border border-zinc-100">
                  <p className="text-[10px] font-black uppercase tracking-widest text-zinc-400 mb-2">Market Signal</p>
                  <p className="text-sm text-zinc-600 leading-relaxed font-medium">{result.scoutData}</p>
                </div>
                <div className="p-6 bg-zinc-50 rounded-3xl border border-zinc-100">
                  <p className="text-[10px] font-black uppercase tracking-widest text-zinc-400 mb-2">AI Prediction</p>
                  <p className="text-sm text-zinc-600 leading-relaxed font-medium">{result.prediction}</p>
                </div>
                <div className="p-6 bg-zinc-900 text-white rounded-3xl shadow-xl">
                  <p className="text-[10px] font-black uppercase tracking-widest text-zinc-500 mb-2">Primary Strategy</p>
                  <p className="text-sm font-bold italic leading-relaxed">"{result.strategy.split('.')[0]}."</p>
                </div>
              </div>
            </section>

            {/* Detailed Analysis */}
            <section className="space-y-6">
              <div className="flex items-center gap-3">
                <div className="w-1.5 h-6 bg-black rounded-full" />
                <h4 className="text-xl font-black uppercase tracking-tight italic">SWOT Matrix Analysis</h4>
              </div>
              <div className="bg-white border border-zinc-100 rounded-[2.5rem] p-8 shadow-sm">
                <div className="prose prose-zinc max-w-none">
                  <p className="text-zinc-600 leading-relaxed whitespace-pre-wrap font-medium">
                    {result.analysis}
                  </p>
                </div>
              </div>
            </section>

            {/* Marketing Assets */}
            <section className="space-y-6">
              <div className="flex items-center gap-3">
                <div className="w-1.5 h-6 bg-black rounded-full" />
                <h4 className="text-xl font-black uppercase tracking-tight italic">Generated Counter-Assets</h4>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {Object.entries(result.marketingCopy || {}).map(([platform, copy]: [string, any]) => (
                  <div key={platform} className="p-6 bg-white border border-zinc-200 rounded-3xl hover:border-black transition-all group">
                    <div className="flex items-center justify-between mb-4">
                      <span className="text-[10px] font-black uppercase tracking-widest text-zinc-400">{platform}</span>
                      <Zap size={14} className="text-yellow-400" />
                    </div>
                    <p className="text-xs text-zinc-600 font-medium leading-relaxed italic">"{copy}"</p>
                  </div>
                ))}
              </div>
            </section>
          </div>

          {/* Footer Actions */}
          <div className="p-8 border-t border-zinc-100 bg-zinc-50/50 flex items-center justify-between">
            <div className="flex items-center gap-4">
              <button className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-zinc-400 hover:text-black transition-all">
                <ArrowRight size={14} className="rotate-180" />
                Previous Scan
              </button>
              <div className="w-px h-4 bg-zinc-200" />
              <button className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-zinc-400 hover:text-black transition-all">
                Next Scan
                <ArrowRight size={14} />
              </button>
            </div>
            <div className="flex items-center gap-3">
              <button className="px-6 py-3 bg-white border border-zinc-200 rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-zinc-50 transition-all">
                Download PDF
              </button>
              <button className="px-8 py-3 bg-black text-white rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-zinc-800 transition-all shadow-xl shadow-black/10">
                Deploy Strategy
              </button>
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
