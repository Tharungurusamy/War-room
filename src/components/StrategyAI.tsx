import React, { useState, useEffect } from 'react';
import { 
  Zap, 
  Target, 
  TrendingUp, 
  ShieldAlert, 
  ArrowUpRight, 
  ChevronRight, 
  Clock, 
  CheckCircle2, 
  AlertTriangle,
  Lightbulb,
  ArrowRight,
  Plus,
  MoreHorizontal,
  BarChart3,
  Cpu,
  Sparkles,
  Layers,
  Activity,
  Trash2,
  Archive,
  PlayCircle
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { db, auth } from '../firebase';
import { collection, query, where, onSnapshot, orderBy, limit, addDoc, serverTimestamp, deleteDoc, doc } from 'firebase/firestore';
import { StrategyAI as StrategyType } from '../types';
import { generateStrategy } from '../services/aiService';

const StrategyIcon = ({ type }: { type: StrategyType['type'] }) => {
  switch (type) {
    case 'Growth': return <TrendingUp size={20} />;
    case 'Pricing': return <Zap size={20} />;
    case 'Positioning': return <Target size={20} />;
    case 'Defense': return <ShieldAlert size={20} />;
    default: return <Lightbulb size={20} />;
  }
};

const PriorityBadge = ({ priority }: { priority: StrategyType['priority'] }) => {
  const colors = {
    'Low': 'bg-zinc-100 text-zinc-600',
    'Medium': 'bg-yellow-50 text-yellow-600',
    'High': 'bg-rose-50 text-rose-600 border border-rose-100'
  };
  return (
    <span className={`px-2.5 py-1 rounded-full text-[9px] font-black uppercase tracking-widest ${colors[priority]}`}>
      {priority} Priority
    </span>
  );
};

export default function StrategyAI() {
  const [strategies, setStrategies] = useState<StrategyType[]>([]);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [genStep, setGenStep] = useState(0);

  const [selectedStrategy, setSelectedStrategy] = useState<StrategyType | null>(null);

  const generationSteps = [
    "Initializing strategic core...",
    "Analyzing market signals...",
    "Detecting competitor vulnerabilities...",
    "Synthesizing growth vectors...",
    "Optimizing tactical roadmap...",
    "Finalizing strategic initiative..."
  ];

  useEffect(() => {
    if (!auth.currentUser) return;

    const q = query(
      collection(db, 'strategies'),
      where('ownerId', '==', auth.currentUser.uid),
      orderBy('timestamp', 'desc')
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const data = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as StrategyType[];
      setStrategies(data);
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const handleGenerate = async () => {
    if (!auth.currentUser) return;
    setGenerating(true);
    setGenStep(0);
    
    const stepInterval = setInterval(() => {
      setGenStep(prev => (prev + 1) % generationSteps.length);
    }, 800);

    try {
      await generateStrategy(
        auth.currentUser.uid,
        "General market expansion and competitor counter-moves based on recent intelligence."
      );
    } catch (error) {
      console.error("Error generating strategy:", error);
    } finally {
      clearInterval(stepInterval);
      setGenerating(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Archive this strategy?")) return;
    try {
      await deleteDoc(doc(db, 'strategies', id));
    } catch (error) {
      console.error("Error deleting strategy:", error);
    }
  };

  return (
    <div className="max-w-6xl mx-auto space-y-12 pb-24 px-4 md:px-0">
      {/* Header Section */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-10">
        <div className="space-y-6">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 bg-black flex items-center justify-center rounded-2xl shadow-2xl shadow-black/30 group relative overflow-hidden">
              <div className="absolute inset-0 bg-gradient-to-br from-yellow-400/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
              <Cpu className="text-yellow-400 relative z-10" size={28} />
            </div>
            <div>
              <p className="text-zinc-400 text-[10px] font-black uppercase tracking-[0.4em] leading-none mb-2">Autonomous Strategic Engine</p>
              <h2 className="text-5xl font-black tracking-tighter uppercase italic leading-none">Strategy AI</h2>
            </div>
          </div>
          <p className="text-zinc-500 text-base font-medium max-w-xl leading-relaxed">
            Advanced neural analysis of market signals, competitor activity, and internal data to generate high-impact growth and positioning strategies.
          </p>
        </div>
        
        <button 
          onClick={handleGenerate}
          disabled={generating}
          className="group relative px-10 py-5 bg-black text-white rounded-2xl text-[10px] font-black uppercase tracking-[0.2em] hover:bg-zinc-800 transition-all shadow-2xl shadow-black/20 disabled:opacity-50 overflow-hidden"
        >
          <div className="relative z-10 flex items-center gap-3">
            {generating ? (
              <Loader2 className="animate-spin text-yellow-400" size={16} />
            ) : (
              <Sparkles size={16} className="text-yellow-400 group-hover:scale-125 transition-transform" />
            )}
            {generating ? generationSteps[genStep] : 'Initialize AI Synthesis'}
          </div>
          {generating && (
            <motion.div 
              initial={{ x: '-100%' }}
              animate={{ x: '100%' }}
              transition={{ repeat: Infinity, duration: 1.5, ease: 'linear' }}
              className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent"
            />
          )}
        </button>
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
        {/* Active Strategies List */}
        <div className="lg:col-span-2 space-y-10">
          <div className="flex items-center justify-between border-b border-zinc-100 pb-6">
            <h3 className="text-[11px] font-black uppercase tracking-[0.2em] flex items-center gap-3 text-zinc-400">
              <Layers size={16} className="text-black" />
              Active Strategic Initiatives
            </h3>
            <div className="flex items-center gap-4">
              <span className="text-[10px] font-black text-zinc-300 uppercase tracking-widest">{strategies.length} Operational Units</span>
              <div className="w-1 h-1 bg-zinc-200 rounded-full" />
              <button className="text-[10px] font-black text-black uppercase tracking-widest hover:underline">View Archive</button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {loading ? (
              [1, 2, 3, 4, 5, 6].map(i => (
                <div key={i} className="bg-white p-8 rounded-[2.5rem] border border-zinc-100 animate-pulse h-80 shadow-sm" />
              ))
            ) : strategies.length > 0 ? (
              <AnimatePresence mode="popLayout">
                {strategies.map((strategy, idx) => (
                  <motion.div
                    key={strategy.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    transition={{ delay: idx * 0.05, duration: 0.4 }}
                    onClick={() => setSelectedStrategy(strategy)}
                    className="group bg-white p-8 rounded-[2.5rem] border border-zinc-200 hover:border-black transition-all hover:shadow-xl hover:shadow-black/5 cursor-pointer relative overflow-hidden flex flex-col justify-between h-full"
                  >
                    {/* Background Pattern */}
                    <div className="absolute top-0 right-0 p-8 opacity-[0.03] pointer-events-none group-hover:scale-110 transition-transform duration-1000">
                      <StrategyIcon type={strategy.type} />
                    </div>

                    <div>
                      <div className="flex items-start justify-between mb-6">
                        <div className="w-12 h-12 bg-zinc-50 rounded-xl flex items-center justify-center text-zinc-400 group-hover:bg-black group-hover:text-white transition-all shadow-inner">
                          <StrategyIcon type={strategy.type} />
                        </div>
                        <PriorityBadge priority={strategy.priority} />
                      </div>

                      <h4 className="text-lg font-black uppercase tracking-tight italic leading-tight mb-3 group-hover:text-black transition-colors">{strategy.title}</h4>
                      
                      <p className="text-zinc-500 text-xs font-medium leading-relaxed mb-6 line-clamp-2">
                        {strategy.description}
                      </p>

                      <div className="flex items-center gap-4 mb-8">
                        <div className="flex items-center gap-2">
                          <div className="w-2 h-2 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.4)]" />
                          <span className="text-[9px] font-black uppercase tracking-widest text-zinc-400">Operational</span>
                        </div>
                        <div className="w-1 h-1 bg-zinc-200 rounded-full" />
                        <span className="text-[9px] font-black uppercase tracking-widest text-zinc-400">{strategy.type}</span>
                      </div>
                    </div>

                    <div className="flex items-center justify-between pt-6 border-t border-zinc-50">
                      <div className="flex items-center gap-3 text-zinc-400">
                        <Clock size={12} className="text-zinc-300" />
                        <span className="text-[9px] font-mono uppercase tracking-widest">
                          {strategy.timestamp?.toDate().toLocaleDateString([], { month: 'short', day: 'numeric' }) || 'JUST NOW'}
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <button 
                          onClick={(e) => { e.stopPropagation(); handleDelete(strategy.id); }}
                          className="p-2 text-zinc-300 hover:text-rose-600 transition-colors"
                        >
                          <Archive size={16} />
                        </button>
                        <div className="w-8 h-8 bg-black text-white rounded-lg flex items-center justify-center group-hover:scale-110 transition-transform">
                          <ArrowRight size={14} className="text-yellow-400" />
                        </div>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>
            ) : (
              <div className="py-40 text-center space-y-8 bg-white rounded-[4rem] border-2 border-zinc-100 border-dashed">
                <div className="w-28 h-28 bg-zinc-50 rounded-full flex items-center justify-center mx-auto shadow-inner">
                  <Lightbulb size={56} className="text-zinc-200" />
                </div>
                <div className="max-w-md mx-auto space-y-4">
                  <p className="text-zinc-400 font-black uppercase tracking-[0.3em] text-xs">No Strategic Initiatives</p>
                  <p className="text-zinc-300 font-bold italic text-sm">Your AI engine is standing by. Initialize synthesis to detect market opportunities.</p>
                  <button 
                    onClick={handleGenerate} 
                    className="px-10 py-4 bg-black text-white rounded-2xl text-[10px] font-black uppercase tracking-[0.2em] mt-8 hover:bg-zinc-800 transition-all shadow-2xl shadow-black/20 flex items-center gap-3 mx-auto"
                  >
                    <Sparkles size={16} className="text-yellow-400" />
                    Initialize AI Synthesis
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Sidebar Insights */}
        <div className="space-y-10">
          {/* Market Pulse Widget */}
          <div className="bg-zinc-900 text-white p-10 rounded-[3rem] shadow-2xl relative overflow-hidden group">
            <div className="absolute top-0 right-0 p-12 opacity-10 pointer-events-none group-hover:scale-125 transition-transform duration-1000">
              <Activity size={140} />
            </div>
            <div className="relative z-10 space-y-8">
              <div className="flex items-center justify-between">
                <h4 className="text-[10px] font-black uppercase tracking-[0.3em] text-zinc-500">Market Pulse</h4>
                <div className="w-2 h-2 rounded-full bg-rose-500 animate-ping" />
              </div>
              
              <div className="space-y-6">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-black uppercase tracking-tight italic">Volatility Index</span>
                  <span className="text-rose-400 font-black italic text-lg">78%</span>
                </div>
                <div className="h-1.5 bg-zinc-800 rounded-full overflow-hidden shadow-inner">
                  <motion.div 
                    initial={{ width: 0 }}
                    animate={{ width: '78%' }}
                    transition={{ duration: 1.5, ease: "easeOut" }}
                    className="h-full bg-gradient-to-r from-rose-600 to-rose-400 shadow-[0_0_15px_rgba(225,29,72,0.5)]"
                  />
                </div>
                <p className="text-xs text-zinc-400 leading-relaxed font-medium">
                  Market conditions are shifting rapidly due to <span className="text-white font-black italic uppercase">EcoStore's</span> aggressive expansion. Defense strategies are recommended.
                </p>
              </div>

              <button className="w-full py-4 bg-white/5 hover:bg-white/10 rounded-2xl text-[9px] font-black uppercase tracking-[0.3em] transition-all border border-white/5">
                Detailed Analysis
              </button>
            </div>
          </div>

          {/* AI Recommendations */}
          <div className="bg-white p-10 rounded-[3rem] border border-zinc-200 shadow-sm space-y-10">
            <h4 className="text-[10px] font-black uppercase tracking-[0.3em] text-zinc-400">Neural Insights</h4>
            <div className="space-y-8">
              {[
                { icon: <Zap size={16} />, text: "Review pricing for 'Pro' tier", color: "text-yellow-500", bg: "bg-yellow-50" },
                { icon: <Target size={16} />, text: "Target 'EcoStore' churned users", color: "text-indigo-500", bg: "bg-indigo-50" },
                { icon: <ShieldAlert size={16} />, text: "Update brand positioning", color: "text-rose-500", bg: "bg-rose-50" }
              ].map((item, i) => (
                <div key={i} className="flex items-center gap-5 group cursor-pointer">
                  <div className={`w-12 h-12 rounded-2xl ${item.bg} flex items-center justify-center ${item.color} group-hover:bg-black group-hover:text-white transition-all shadow-sm`}>
                    {item.icon}
                  </div>
                  <p className="text-xs font-black uppercase tracking-tight italic text-zinc-600 group-hover:text-black transition-colors">{item.text}</p>
                </div>
              ))}
            </div>
            <button className="w-full pt-8 text-[9px] font-black uppercase tracking-[0.3em] text-zinc-300 hover:text-black transition-all border-t border-zinc-50">
              View All Insights
            </button>
          </div>

          {/* Threat Alert */}
          <div className="p-10 bg-rose-50 border border-rose-100 rounded-[3rem] space-y-6 relative overflow-hidden group">
            <div className="absolute -right-4 -bottom-4 opacity-5 text-rose-900 group-hover:scale-110 transition-transform duration-700">
              <AlertTriangle size={120} />
            </div>
            <div className="flex items-center gap-3 text-rose-600 relative z-10">
              <AlertTriangle size={20} />
              <h4 className="text-[10px] font-black uppercase tracking-[0.3em]">Critical Threat</h4>
            </div>
            <p className="text-xs font-bold text-rose-900 leading-relaxed relative z-10">
              Competitor <span className="font-black italic uppercase">"CloudScale"</span> just secured $50M in Series B. Expect aggressive feature parity attempts in the next 30 days.
            </p>
            <button className="text-[10px] font-black uppercase tracking-widest text-rose-600 hover:underline relative z-10 flex items-center gap-2">
              Analyze Impact <ArrowUpRight size={14} />
            </button>
          </div>
        </div>
      </div>
      {/* Strategy Detail Modal */}
      <AnimatePresence>
        {selectedStrategy && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 md:p-12">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedStrategy(null)}
              className="absolute inset-0 bg-black/80 backdrop-blur-xl"
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.9, y: 40 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 40 }}
              className="relative w-full max-w-5xl bg-white rounded-[4rem] shadow-2xl overflow-hidden flex flex-col max-h-[90vh]"
            >
              {/* Modal Header */}
              <div className="p-10 border-b border-zinc-100 flex items-center justify-between bg-zinc-50/50">
                <div className="flex items-center gap-6">
                  <div className="w-16 h-16 bg-black flex items-center justify-center rounded-2xl shadow-2xl shadow-black/20">
                    <StrategyIcon type={selectedStrategy.type} />
                  </div>
                  <div>
                    <div className="flex items-center gap-4 mb-1">
                      <h3 className="text-3xl font-black uppercase tracking-tight italic leading-none">{selectedStrategy.title}</h3>
                      <PriorityBadge priority={selectedStrategy.priority} />
                    </div>
                    <div className="flex items-center gap-4 text-zinc-400">
                      <span className="text-[10px] font-black uppercase tracking-[0.3em]">{selectedStrategy.type} Matrix</span>
                      <div className="w-1 h-1 bg-zinc-200 rounded-full" />
                      <span className="text-[10px] font-black uppercase tracking-[0.3em]">Neural Core v8.4</span>
                    </div>
                  </div>
                </div>
                <button 
                  onClick={() => setSelectedStrategy(null)}
                  className="w-14 h-14 flex items-center justify-center hover:bg-zinc-100 rounded-full transition-all group"
                >
                  <Plus size={32} className="rotate-45 text-zinc-300 group-hover:text-black transition-colors" />
                </button>
              </div>

              {/* Modal Body */}
              <div className="flex-1 overflow-y-auto p-12 space-y-16">
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-16">
                  <div className="lg:col-span-2 space-y-12">
                    <div className="space-y-6">
                      <h4 className="text-[11px] font-black uppercase tracking-[0.3em] text-zinc-400">Strategic Overview</h4>
                      <p className="text-xl text-zinc-600 leading-relaxed font-medium">
                        {selectedStrategy.description}
                      </p>
                    </div>

                    <div className="space-y-8">
                      <h4 className="text-[11px] font-black uppercase tracking-[0.3em] text-zinc-400 flex items-center gap-4">
                        <div className="w-8 h-8 bg-zinc-50 rounded-xl flex items-center justify-center">
                          <ArrowRight size={16} className="text-black" />
                        </div>
                        Tactical Roadmap
                      </h4>
                      <div className="grid grid-cols-1 gap-4">
                        {selectedStrategy.steps.map((step, i) => (
                          <div key={i} className="p-6 bg-zinc-50 rounded-2xl border border-zinc-100 flex items-start gap-6 group hover:bg-white hover:border-black transition-all">
                            <span className="w-8 h-8 bg-white rounded-lg flex items-center justify-center text-[11px] font-black border border-zinc-100 group-hover:bg-black group-hover:text-white transition-all flex-shrink-0">{i + 1}</span>
                            <p className="text-sm font-bold text-zinc-600 group-hover:text-black transition-colors pt-1.5">{step}</p>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="space-y-12">
                    <div className="p-10 bg-zinc-900 text-white rounded-[3rem] space-y-8 shadow-2xl">
                      <h4 className="text-[10px] font-black uppercase tracking-[0.3em] text-zinc-500">Projected Impact</h4>
                      <div className="space-y-6">
                        <div className="p-6 bg-white/5 rounded-2xl border border-white/5 italic text-sm font-medium leading-relaxed text-zinc-300">
                          "{selectedStrategy.expectedOutcome}"
                        </div>
                        <div className="space-y-4">
                          {[
                            { label: 'Growth Factor', value: '+18.4%', color: 'text-emerald-400' },
                            { label: 'Risk Level', value: 'Low', color: 'text-yellow-400' },
                            { label: 'Resource Req.', value: 'Medium', color: 'text-indigo-400' }
                          ].map((stat, i) => (
                            <div key={i} className="flex items-center justify-between">
                              <span className="text-[10px] font-black uppercase tracking-widest text-zinc-500">{stat.label}</span>
                              <span className={`text-sm font-black italic ${stat.color}`}>{stat.value}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>

                    <div className="p-10 bg-zinc-50 rounded-[3rem] border border-zinc-100 space-y-6">
                      <h4 className="text-[10px] font-black uppercase tracking-[0.3em] text-zinc-400">Execution Status</h4>
                      <div className="space-y-4">
                        <div className="flex items-center justify-between text-[10px] font-black uppercase tracking-widest">
                          <span className="text-zinc-400">Progress</span>
                          <span>25%</span>
                        </div>
                        <div className="h-2 bg-zinc-200 rounded-full overflow-hidden">
                          <motion.div 
                            initial={{ width: 0 }}
                            animate={{ width: '25%' }}
                            className="h-full bg-black"
                          />
                        </div>
                        <p className="text-[10px] font-bold text-zinc-400 italic">Phase 1: Market Analysis complete. Moving to Tactical Deployment.</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Modal Footer */}
              <div className="p-10 border-t border-zinc-100 bg-zinc-50/50 flex items-center justify-between">
                <button 
                  onClick={() => { handleDelete(selectedStrategy.id); setSelectedStrategy(null); }}
                  className="text-[10px] font-black uppercase tracking-[0.3em] text-zinc-300 hover:text-rose-500 transition-colors flex items-center gap-3"
                >
                  <Archive size={16} />
                  Archive Strategy
                </button>
                <div className="flex items-center gap-6">
                  <button className="px-10 py-5 bg-white border border-zinc-200 text-black rounded-2xl text-[10px] font-black uppercase tracking-[0.2em] hover:bg-zinc-50 transition-all shadow-sm">
                    Export PDF
                  </button>
                  <button className="px-12 py-5 bg-black text-white rounded-2xl text-[10px] font-black uppercase tracking-[0.2em] hover:bg-zinc-800 transition-all shadow-2xl shadow-black/20 flex items-center gap-3">
                    <PlayCircle size={18} className="text-yellow-400" />
                    Execute Mission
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

const Loader2 = ({ className, size }: { className?: string, size?: number }) => (
  <svg 
    className={className} 
    width={size} 
    height={size} 
    viewBox="0 0 24 24" 
    fill="none" 
    stroke="currentColor" 
    strokeWidth="2" 
    strokeLinecap="round" 
    strokeLinejoin="round"
  >
    <path d="M21 12a9 9 0 1 1-6.219-8.56" />
  </svg>
);
