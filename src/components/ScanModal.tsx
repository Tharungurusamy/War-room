import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Loader2, CheckCircle2, AlertCircle, ShieldAlert, Globe, Search, ChevronRight, Zap } from 'lucide-react';

interface Competitor {
  id: string;
  name: string;
  website: string;
}

interface ScanModalProps {
  isOpen: boolean;
  onClose: () => void;
  status: 'idle' | 'loading' | 'success' | 'error';
  progress: string;
  result?: any;
  competitors: Competitor[];
  onStartScan: (target: { id: string | null, name: string, website: string }) => void;
}

export default function ScanModal({ isOpen, onClose, status, progress, result, competitors, onStartScan }: ScanModalProps) {
  const [mode, setMode] = useState<'select' | 'url'>('select');
  const [customUrl, setCustomUrl] = useState('');
  const [customName, setCustomName] = useState('');

  if (!isOpen) return null;

  const handleCustomScan = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customUrl) return;
    onStartScan({
      id: null,
      name: customName || new URL(customUrl).hostname,
      website: customUrl
    });
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-black/60 backdrop-blur-md">
        <motion.div
          initial={{ opacity: 0, scale: 0.9, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.9, y: 20 }}
          className="bg-white w-full max-w-2xl rounded-3xl shadow-2xl overflow-hidden border border-zinc-200"
        >
          <div className="p-6 border-b border-zinc-100 flex items-center justify-between bg-zinc-50">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-black flex items-center justify-center rounded-lg">
                <ShieldAlert className="text-white" size={18} />
              </div>
              <h3 className="text-lg font-bold uppercase tracking-tighter italic">Intelligence Scan</h3>
            </div>
            {status !== 'loading' && (
              <button onClick={onClose} className="p-2 hover:bg-zinc-200 rounded-full transition-colors">
                <X size={20} />
              </button>
            )}
          </div>

          <div className="p-8">
            {status === 'idle' && (
              <div className="space-y-8">
                <div className="flex p-1.5 bg-zinc-100 rounded-2xl">
                  <button 
                    onClick={() => setMode('select')}
                    className={`flex-1 py-3 text-sm font-bold rounded-xl transition-all flex items-center justify-center gap-2 ${mode === 'select' ? 'bg-white shadow-md text-black' : 'text-zinc-500 hover:text-zinc-700'}`}
                  >
                    <Search size={16} />
                    Select Competitor
                  </button>
                  <button 
                    onClick={() => setMode('url')}
                    className={`flex-1 py-3 text-sm font-bold rounded-xl transition-all flex items-center justify-center gap-2 ${mode === 'url' ? 'bg-white shadow-md text-black' : 'text-zinc-500 hover:text-zinc-700'}`}
                  >
                    <Globe size={16} />
                    Scan New URL
                  </button>
                </div>

                <div className="min-h-[300px]">
                  {mode === 'select' ? (
                    <div className="space-y-4">
                      <div className="flex items-center justify-between mb-2">
                        <p className="text-xs font-bold uppercase tracking-widest text-zinc-400">Tracked Competitors</p>
                        <span className="text-[10px] font-bold bg-zinc-100 px-2 py-0.5 rounded-full text-zinc-500">{competitors.length} Active</span>
                      </div>
                      <div className="space-y-3 max-h-[350px] overflow-y-auto pr-2 custom-scrollbar">
                        {competitors.length === 0 ? (
                          <div className="py-12 text-center bg-zinc-50 rounded-3xl border border-dashed border-zinc-200">
                            <p className="text-zinc-400 font-medium italic">No competitors found.</p>
                            <p className="text-[10px] text-zinc-400 mt-1">Add some in the Monitoring tab to start tracking.</p>
                          </div>
                        ) : (
                          competitors.map((comp) => (
                            <button
                              key={comp.id}
                              onClick={() => onStartScan({ id: comp.id, name: comp.name, website: comp.website })}
                              className="w-full flex items-center justify-between p-4 bg-white hover:bg-zinc-50 rounded-2xl border border-zinc-200 hover:border-black transition-all group shadow-sm hover:shadow-md"
                            >
                              <div className="flex items-center gap-4">
                                <div className="w-12 h-12 bg-zinc-50 rounded-xl flex items-center justify-center border border-zinc-100 font-bold text-zinc-400 group-hover:bg-black group-hover:text-white transition-all">
                                  {comp.name[0]}
                                </div>
                                <div className="text-left">
                                  <p className="font-bold text-sm text-zinc-900">{comp.name}</p>
                                  <p className="text-xs text-zinc-500 font-medium">{comp.website}</p>
                                </div>
                              </div>
                              <div className="w-8 h-8 rounded-full bg-zinc-50 flex items-center justify-center group-hover:bg-black group-hover:text-white transition-all">
                                <ChevronRight size={16} />
                              </div>
                            </button>
                          ))
                        )}
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-6">
                      <div className="p-6 bg-zinc-900 rounded-3xl text-white relative overflow-hidden mb-6">
                        <div className="relative z-10">
                          <h4 className="text-lg font-black uppercase tracking-tight italic mb-2">Deep Intelligence Scan</h4>
                          <p className="text-xs text-zinc-400 leading-relaxed">Enter any URL to perform a one-off competitive analysis. Our agents will scout the target and generate a full strategic report.</p>
                        </div>
                        <div className="absolute -right-4 -bottom-4 opacity-10">
                          <Globe size={120} />
                        </div>
                      </div>
                      <form onSubmit={handleCustomScan} className="space-y-6">
                        <div className="space-y-2">
                          <label className="text-xs font-bold uppercase tracking-widest text-zinc-400">Target URL</label>
                          <div className="relative">
                            <Globe className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-400" size={18} />
                            <input 
                              required
                              type="url" 
                              value={customUrl}
                              onChange={(e) => setCustomUrl(e.target.value)}
                              placeholder="https://competitor.com"
                              className="w-full pl-12 pr-4 py-4 bg-zinc-50 border border-zinc-200 rounded-2xl outline-none focus:ring-2 focus:ring-black/5 transition-all font-medium"
                            />
                          </div>
                        </div>
                        <div className="space-y-2">
                          <label className="text-xs font-bold uppercase tracking-widest text-zinc-400">Company Name (Optional)</label>
                          <input 
                            type="text" 
                            value={customName}
                            onChange={(e) => setCustomName(e.target.value)}
                            placeholder="e.g. Acme Corp"
                            className="w-full px-4 py-4 bg-zinc-50 border border-zinc-200 rounded-2xl outline-none focus:ring-2 focus:ring-black/5 transition-all font-medium"
                          />
                        </div>
                        <button 
                          type="submit"
                          className="w-full py-4 bg-black text-white rounded-2xl font-bold hover:bg-zinc-800 transition-all shadow-xl shadow-black/20 flex items-center justify-center gap-2"
                        >
                          <Zap size={18} className="text-yellow-400" />
                          Initialize Intelligence Mission
                        </button>
                      </form>
                    </div>
                  )}
                </div>
              </div>
            )}

            {status === 'loading' && (
              <div className="py-12 flex flex-col items-center text-center space-y-8">
                <div className="relative w-24 h-24 mx-auto">
                  <div className="absolute inset-0 border-4 border-zinc-100 rounded-full" />
                  <div className="absolute inset-0 border-4 border-black border-t-transparent rounded-full animate-spin" />
                  <div className="absolute inset-0 flex items-center justify-center">
                    <Loader2 className="text-black animate-pulse" size={32} />
                  </div>
                </div>
                <div className="space-y-2">
                  <p className="text-xl font-black uppercase tracking-tight italic">{progress.split(':')[0]}</p>
                  <p className="text-zinc-500 font-medium">{progress.split(':')[1] || 'Orchestrating agents...'}</p>
                </div>
                <div className="w-full bg-zinc-100 h-1.5 rounded-full overflow-hidden">
                  <motion.div 
                    initial={{ width: "0%" }}
                    animate={{ width: "100%" }}
                    transition={{ duration: 30, ease: "linear" }}
                    className="h-full bg-black"
                  />
                </div>
              </div>
            )}

            {status === 'success' && (
              <div className="py-12 flex flex-col items-center text-center space-y-6">
                <div className="w-20 h-20 bg-emerald-50 text-emerald-500 rounded-full flex items-center justify-center mx-auto shadow-inner">
                  <CheckCircle2 size={48} />
                </div>
                <div className="space-y-2">
                  <h3 className="text-2xl font-black uppercase tracking-tight italic">Scan Complete</h3>
                  <p className="text-zinc-500">Intelligence gathered for <span className="text-black font-bold">{result?.competitorName}</span>. Strategy recommendations have been updated.</p>
                </div>
                <button 
                  onClick={onClose}
                  className="px-8 py-3 bg-black text-white rounded-2xl font-bold hover:bg-zinc-800 transition-all shadow-xl shadow-black/20"
                >
                  View Intelligence
                </button>
              </div>
            )}

            {status === 'error' && (
              <div className="py-12 flex flex-col items-center text-center space-y-6">
                <div className="w-20 h-20 bg-rose-50 text-rose-500 rounded-full flex items-center justify-center mx-auto shadow-inner">
                  <AlertCircle size={48} />
                </div>
                <div className="space-y-2">
                  <h3 className="text-2xl font-black uppercase tracking-tight italic">Scan Failed</h3>
                  <p className="text-zinc-500">The agents encountered an interference. Please check your connection or API configuration.</p>
                </div>
                <button 
                  onClick={onClose}
                  className="px-8 py-3 bg-black text-white rounded-2xl font-bold hover:bg-zinc-800 transition-all shadow-xl shadow-black/20"
                >
                  Retry Later
                </button>
              </div>
            )}
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
