import React, { useState, useEffect } from 'react';
import { 
  Zap, 
  Target, 
  TrendingUp, 
  MessageSquare, 
  Globe, 
  ArrowUpRight, 
  ChevronRight, 
  Clock, 
  CheckCircle2, 
  AlertTriangle,
  Lightbulb,
  ArrowRight,
  Plus,
  MoreHorizontal,
  Linkedin,
  Twitter,
  Mail,
  FileText,
  Layout as LayoutIcon,
  Calendar,
  Eye,
  Settings,
  Sparkles,
  Search,
  Filter,
  Share2,
  Trash2,
  Copy,
  Send,
  PenTool,
  BarChart3,
  Layers,
  Rocket,
  Activity
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { db, auth } from '../firebase';
import { collection, query, where, onSnapshot, orderBy, limit, addDoc, serverTimestamp, deleteDoc, doc } from 'firebase/firestore';
import { MarketingCampaign as CampaignType } from '../types';
import { generateCampaign } from '../services/aiService';

const ContentTypeIcon = ({ type }: { type: string }) => {
  switch (type) {
    case 'LinkedIn Post': return <Linkedin size={16} />;
    case 'Twitter Thread': return <Twitter size={16} />;
    case 'Email Campaign': return <Mail size={16} />;
    case 'Blog Article': return <FileText size={16} />;
    case 'Landing Page': return <LayoutIcon size={16} />;
    default: return <MessageSquare size={16} />;
  }
};

const StatusBadge = ({ status }: { status: CampaignType['status'] }) => {
  const colors = {
    'Draft': 'bg-zinc-100 text-zinc-600',
    'Generating': 'bg-yellow-50 text-yellow-600 border border-yellow-100',
    'Ready': 'bg-emerald-50 text-emerald-600 border border-emerald-100',
    'Scheduled': 'bg-indigo-50 text-indigo-600 border border-indigo-100',
    'Published': 'bg-black text-white'
  };
  return (
    <span className={`px-2.5 py-1 rounded-full text-[9px] font-black uppercase tracking-widest ${colors[status]}`}>
      {status}
    </span>
  );
};

export default function MarketingStudio() {
  const [campaigns, setCampaigns] = useState<CampaignType[]>([]);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [selectedCampaign, setSelectedCampaign] = useState<CampaignType | null>(null);
  const [genStep, setGenStep] = useState(0);

  const generationSteps = [
    "Initializing neural engine...",
    "Analyzing brand voice matrix...",
    "Scanning competitor content...",
    "Generating high-intent copy...",
    "Optimizing for engagement...",
    "Finalizing campaign assets..."
  ];

  useEffect(() => {
    if (!auth.currentUser) return;

    const q = query(
      collection(db, 'campaigns'),
      where('ownerId', '==', auth.currentUser.uid),
      orderBy('timestamp', 'desc')
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const data = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as CampaignType[];
      setCampaigns(data);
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
      await generateCampaign(
        auth.currentUser.uid,
        "Counter-campaign targeting recent competitor moves and market shifts."
      );
    } catch (error) {
      console.error("Error generating campaign:", error);
    } finally {
      clearInterval(stepInterval);
      setGenerating(false);
    }
  };

  const handleDelete = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!confirm("Delete this campaign?")) return;
    try {
      await deleteDoc(doc(db, 'campaigns', id));
      if (selectedCampaign?.id === id) setSelectedCampaign(null);
    } catch (error) {
      console.error("Error deleting campaign:", error);
    }
  };

  return (
    <div className="max-w-7xl mx-auto space-y-12 pb-24 px-4 md:px-0">
      {/* Header Section */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-10">
        <div className="space-y-6">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 bg-black flex items-center justify-center rounded-2xl shadow-2xl shadow-black/30 group relative overflow-hidden">
              <div className="absolute inset-0 bg-gradient-to-br from-yellow-400/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
              <PenTool className="text-yellow-400 relative z-10" size={28} />
            </div>
            <div>
              <p className="text-zinc-400 text-[10px] font-black uppercase tracking-[0.4em] leading-none mb-2">Neural Content Engine</p>
              <h2 className="text-5xl font-black tracking-tighter uppercase italic leading-none">Marketing Studio</h2>
            </div>
          </div>
          <p className="text-zinc-500 text-base font-medium max-w-xl leading-relaxed">
            Generate high-converting marketing campaigns and social content tailored to your brand voice and competitor movements.
          </p>
        </div>
        
        <div className="flex flex-wrap items-center gap-4">
          <button className="px-8 py-5 bg-white border border-zinc-200 text-black rounded-2xl text-[10px] font-black uppercase tracking-[0.2em] hover:bg-zinc-50 transition-all shadow-sm flex items-center gap-3">
            <Calendar size={18} className="text-zinc-400" />
            Content Calendar
          </button>
          <button 
            onClick={handleGenerate}
            disabled={generating}
            className="group relative px-10 py-5 bg-black text-white rounded-2xl text-[10px] font-black uppercase tracking-[0.2em] hover:bg-zinc-800 transition-all shadow-2xl shadow-black/20 disabled:opacity-50 overflow-hidden"
          >
            <div className="relative z-10 flex items-center gap-3">
              {generating ? (
                <Loader2 className="animate-spin text-yellow-400" size={16} />
              ) : (
                <Plus size={16} className="text-yellow-400 group-hover:scale-125 transition-transform" />
              )}
              {generating ? generationSteps[genStep] : 'New Mission'}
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
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-12">
        {/* Sidebar Controls */}
        <div className="space-y-10">
          <div className="bg-white p-10 rounded-[3rem] border border-zinc-200 shadow-sm space-y-10">
            <div className="space-y-8">
              <h4 className="text-[10px] font-black uppercase tracking-[0.3em] text-zinc-400">Brand Voice Matrix</h4>
              <div className="space-y-3">
                {[
                  { name: 'Professional', active: true },
                  { name: 'Bold & Witty', active: false },
                  { name: 'Technical', active: false }
                ].map((voice, i) => (
                  <div 
                    key={i} 
                    className={`p-5 rounded-2xl border transition-all flex items-center justify-between group cursor-pointer ${voice.active ? 'bg-zinc-50 border-zinc-200' : 'bg-white border-zinc-100 hover:border-black'}`}
                  >
                    <span className={`text-xs font-black uppercase tracking-tight italic ${voice.active ? 'text-black' : 'text-zinc-400 group-hover:text-black'}`}>{voice.name}</span>
                    {voice.active ? (
                      <CheckCircle2 size={16} className="text-emerald-500" />
                    ) : (
                      <div className="w-4 h-4 rounded-full border-2 border-zinc-100 group-hover:border-black transition-colors" />
                    )}
                  </div>
                ))}
              </div>
            </div>

            <div className="space-y-8">
              <h4 className="text-[10px] font-black uppercase tracking-[0.3em] text-zinc-400">Target Audience</h4>
              <div className="relative group">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-300 group-focus-within:text-black transition-colors" size={16} />
                <input 
                  type="text" 
                  placeholder="SaaS Founders..." 
                  className="w-full pl-12 pr-6 py-4 bg-zinc-50 border border-zinc-100 rounded-2xl text-xs font-bold outline-none focus:ring-2 focus:ring-black/5 focus:bg-white transition-all shadow-inner"
                />
              </div>
            </div>

            <div className="space-y-8">
              <h4 className="text-[10px] font-black uppercase tracking-[0.3em] text-zinc-400">Campaign Objective</h4>
              <div className="relative">
                <select className="w-full p-5 bg-zinc-50 border border-zinc-100 rounded-2xl text-xs font-black uppercase tracking-tight italic outline-none appearance-none cursor-pointer hover:bg-zinc-100 transition-all shadow-inner">
                  <option>Competitor Counter-Strike</option>
                  <option>Product Launch</option>
                  <option>Brand Awareness</option>
                  <option>Lead Generation</option>
                </select>
                <ChevronRight className="absolute right-5 top-1/2 -translate-y-1/2 rotate-90 text-zinc-400 pointer-events-none" size={16} />
              </div>
            </div>

            <button className="w-full py-5 bg-zinc-50 text-zinc-400 rounded-2xl text-[9px] font-black uppercase tracking-[0.3em] hover:text-black hover:bg-zinc-100 transition-all flex items-center justify-center gap-3 border border-zinc-100">
              <Settings size={16} />
              Advanced Parameters
            </button>
          </div>

          <div className="p-10 bg-zinc-900 text-white rounded-[3rem] shadow-2xl space-y-8 relative overflow-hidden group">
            <div className="absolute top-0 right-0 p-12 opacity-10 pointer-events-none group-hover:scale-125 transition-transform duration-1000">
              <Zap size={140} />
            </div>
            <div className="relative z-10 space-y-6">
              <div className="flex items-center gap-3">
                <Sparkles size={18} className="text-yellow-400" />
                <h4 className="text-[10px] font-black uppercase tracking-[0.3em] text-zinc-500">Neural Insight</h4>
              </div>
              <p className="text-xs font-bold leading-relaxed text-zinc-300 italic opacity-80 group-hover:opacity-100 transition-opacity">
                "Competitor <span className="text-white font-black uppercase">EcoStore</span> is currently trending for 'Organic SaaS'. We recommend using this keyword in your next LinkedIn post to capture organic traffic."
              </p>
              <button className="w-full py-4 bg-white/5 hover:bg-white/10 rounded-2xl text-[9px] font-black uppercase tracking-[0.3em] transition-all border border-white/5">
                Apply Insight
              </button>
            </div>
          </div>
        </div>

        {/* Campaign List */}
        <div className="lg:col-span-3 space-y-10">
          <div className="flex items-center justify-between border-b border-zinc-100 pb-6">
            <h3 className="text-[11px] font-black uppercase tracking-[0.2em] flex items-center gap-3 text-zinc-400">
              <Layers size={16} className="text-black" />
              Recent Strategic Campaigns
            </h3>
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2">
                <button className="p-2.5 bg-white border border-zinc-200 rounded-xl hover:bg-zinc-50 transition-all shadow-sm">
                  <Filter size={16} className="text-zinc-400" />
                </button>
                <button className="p-2.5 bg-white border border-zinc-200 rounded-xl hover:bg-zinc-50 transition-all shadow-sm">
                  <Search size={16} className="text-zinc-400" />
                </button>
              </div>
              <div className="w-1 h-1 bg-zinc-200 rounded-full" />
              <span className="text-[10px] font-black text-zinc-300 uppercase tracking-widest">{campaigns.length} Active Missions</span>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {loading ? (
              [1, 2, 3, 4, 5, 6].map(i => (
                <div key={i} className="bg-white p-8 rounded-[2.5rem] border border-zinc-100 animate-pulse h-80 shadow-sm" />
              ))
            ) : campaigns.length > 0 ? (
              <AnimatePresence mode="popLayout">
                {campaigns.map((campaign, idx) => (
                  <motion.div
                    key={campaign.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    transition={{ delay: idx * 0.05, duration: 0.4 }}
                    onClick={() => setSelectedCampaign(campaign)}
                    className="group bg-white p-8 rounded-[2.5rem] border border-zinc-200 hover:border-black transition-all hover:shadow-xl hover:shadow-black/5 cursor-pointer relative overflow-hidden flex flex-col justify-between h-full"
                  >
                    {/* Background Pattern */}
                    <div className="absolute top-0 right-0 p-8 opacity-[0.03] pointer-events-none group-hover:scale-110 transition-transform duration-1000">
                      <LayoutIcon size={100} />
                    </div>

                    <div>
                      <div className="flex items-start justify-between mb-6">
                        <div className="w-12 h-12 bg-zinc-50 rounded-xl flex items-center justify-center text-zinc-400 group-hover:bg-black group-hover:text-white transition-all shadow-inner">
                          <LayoutIcon size={20} />
                        </div>
                        <StatusBadge status={campaign.status} />
                      </div>

                      <h4 className="text-lg font-black uppercase tracking-tight italic leading-tight mb-3 group-hover:text-black transition-colors">{campaign.name}</h4>
                      
                      <p className="text-zinc-500 text-xs font-medium leading-relaxed mb-6 line-clamp-2">
                        {campaign.objective}
                      </p>

                      <div className="flex flex-wrap gap-2 mb-8">
                        {campaign.contentTypes.slice(0, 2).map((type, i) => (
                          <div key={i} className="px-3 py-1.5 bg-zinc-50 rounded-lg border border-zinc-100 flex items-center gap-2 text-[9px] font-black uppercase tracking-tight italic text-zinc-500">
                            <ContentTypeIcon type={type} />
                            {type}
                          </div>
                        ))}
                        {campaign.contentTypes.length > 2 && (
                          <div className="px-3 py-1.5 bg-zinc-50 rounded-lg border border-zinc-100 text-[9px] font-black uppercase tracking-tight italic text-zinc-400">
                            +{campaign.contentTypes.length - 2}
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center justify-between pt-6 border-t border-zinc-50">
                      <div className="flex items-center gap-3 text-zinc-400">
                        <Clock size={12} className="text-zinc-300" />
                        <span className="text-[9px] font-mono uppercase tracking-widest">
                          {campaign.timestamp?.toDate().toLocaleDateString([], { month: 'short', day: 'numeric' }) || 'JUST NOW'}
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <button 
                          onClick={(e) => handleDelete(campaign.id, e)}
                          className="p-2 text-zinc-300 hover:text-rose-600 transition-colors"
                        >
                          <Trash2 size={16} />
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
              <div className="col-span-full py-40 text-center space-y-8 bg-white rounded-[4rem] border-2 border-zinc-100 border-dashed">
                <div className="w-28 h-28 bg-zinc-50 rounded-full flex items-center justify-center mx-auto shadow-inner">
                  <Sparkles size={56} className="text-zinc-200" />
                </div>
                <div className="max-w-md mx-auto space-y-4">
                  <p className="text-zinc-400 font-black uppercase tracking-[0.3em] text-xs">No Strategic Campaigns</p>
                  <p className="text-zinc-300 font-bold italic text-sm">Your content engine is standing by. Initialize a new mission to generate high-converting assets.</p>
                  <button 
                    onClick={handleGenerate} 
                    className="px-10 py-4 bg-black text-white rounded-2xl text-[10px] font-black uppercase tracking-[0.2em] mt-8 hover:bg-zinc-800 transition-all shadow-2xl shadow-black/20 flex items-center gap-3 mx-auto"
                  >
                    <Plus size={16} className="text-yellow-400" />
                    Create First Campaign
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Campaign Detail Modal (Premium Studio View) */}
      <AnimatePresence>
        {selectedCampaign && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 md:p-12">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedCampaign(null)}
              className="absolute inset-0 bg-black/80 backdrop-blur-xl"
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.9, y: 40 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 40 }}
              className="relative w-full max-w-6xl bg-white rounded-[4rem] shadow-2xl overflow-hidden flex flex-col max-h-[90vh]"
            >
              {/* Modal Header */}
              <div className="p-10 border-b border-zinc-100 flex items-center justify-between bg-zinc-50/50">
                <div className="flex items-center gap-6">
                  <div className="w-16 h-16 bg-black flex items-center justify-center rounded-2xl shadow-2xl shadow-black/20">
                    <Rocket className="text-yellow-400" size={28} />
                  </div>
                  <div>
                    <div className="flex items-center gap-4 mb-1">
                      <h3 className="text-3xl font-black uppercase tracking-tight italic leading-none">{selectedCampaign.name}</h3>
                      <StatusBadge status={selectedCampaign.status} />
                    </div>
                    <div className="flex items-center gap-4 text-zinc-400">
                      <span className="text-[10px] font-black uppercase tracking-[0.3em]">Campaign Studio</span>
                      <div className="w-1 h-1 bg-zinc-200 rounded-full" />
                      <span className="text-[10px] font-black uppercase tracking-[0.3em]">Neural Synthesis v4.2</span>
                    </div>
                  </div>
                </div>
                <button 
                  onClick={() => setSelectedCampaign(null)}
                  className="w-14 h-14 flex items-center justify-center hover:bg-zinc-100 rounded-full transition-all group"
                >
                  <Plus size={32} className="rotate-45 text-zinc-300 group-hover:text-black transition-colors" />
                </button>
              </div>

              {/* Modal Body */}
              <div className="flex-1 overflow-y-auto p-12 grid grid-cols-1 lg:grid-cols-3 gap-16">
                <div className="lg:col-span-2 space-y-16">
                  <div className="space-y-10">
                    <div className="flex items-center justify-between">
                      <h4 className="text-[11px] font-black uppercase tracking-[0.3em] text-zinc-400 flex items-center gap-4">
                        <div className="w-8 h-8 bg-zinc-50 rounded-xl flex items-center justify-center">
                          <MessageSquare size={16} className="text-black" />
                        </div>
                        Generated Strategic Assets
                      </h4>
                      <button className="text-[10px] font-black uppercase tracking-widest text-black hover:underline flex items-center gap-2">
                        <Plus size={14} /> Add Asset
                      </button>
                    </div>
                    
                    <div className="space-y-10">
                      {selectedCampaign.contentTypes.map((type, i) => (
                        <motion.div 
                          key={i} 
                          initial={{ opacity: 0, x: -20 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: i * 0.1 }}
                          className="p-10 bg-zinc-50 rounded-[3rem] border border-zinc-100 space-y-8 group hover:bg-white hover:border-black transition-all duration-500 shadow-sm hover:shadow-2xl hover:shadow-black/5"
                        >
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-4">
                              <div className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center text-zinc-400 group-hover:bg-black group-hover:text-white transition-all shadow-inner">
                                <ContentTypeIcon type={type} />
                              </div>
                              <div>
                                <span className="text-sm font-black uppercase tracking-tight italic leading-none block mb-1">{type}</span>
                                <span className="text-[9px] font-black uppercase tracking-widest text-zinc-400">Optimized for Conversion</span>
                              </div>
                            </div>
                            <div className="flex items-center gap-2">
                              <button className="p-3 text-zinc-300 hover:text-black hover:bg-zinc-100 rounded-xl transition-all">
                                <Share2 size={18} />
                              </button>
                              <button className="px-6 py-2.5 bg-white border border-zinc-200 text-[10px] font-black uppercase tracking-widest rounded-xl hover:bg-zinc-50 transition-all">
                                Regenerate
                              </button>
                            </div>
                          </div>
                          
                          <div className="relative">
                            <div className="absolute -left-4 top-0 bottom-0 w-1 bg-zinc-200 rounded-full group-hover:bg-black transition-colors" />
                            <div className="pl-6 space-y-6">
                              <p className="text-base text-zinc-600 leading-relaxed font-medium group-hover:text-zinc-900 transition-colors">
                                {type === 'LinkedIn Post' ? (
                                  "🚀 Just analyzed the latest market trends and it's clear: the mid-tier SaaS segment is ripe for disruption. Our new bundling strategy is designed to give founders more power for less. Check out how we're changing the game. #SaaS #Growth #Innovation"
                                ) : (
                                  "AI-generated content for this campaign is ready for review. This content is optimized for your target audience and brand voice using our proprietary neural synthesis engine."
                                )}
                              </p>
                              
                              {/* Visual Preview Mockup */}
                              <div className="bg-white rounded-2xl border border-zinc-100 p-6 shadow-inner overflow-hidden">
                                <div className="flex items-center gap-3 mb-4">
                                  <div className="w-8 h-8 rounded-full bg-zinc-100" />
                                  <div className="space-y-1">
                                    <div className="w-24 h-2 bg-zinc-100 rounded" />
                                    <div className="w-16 h-1.5 bg-zinc-50 rounded" />
                                  </div>
                                </div>
                                <div className="space-y-2">
                                  <div className="w-full h-2 bg-zinc-50 rounded" />
                                  <div className="w-full h-2 bg-zinc-50 rounded" />
                                  <div className="w-3/4 h-2 bg-zinc-50 rounded" />
                                </div>
                                <div className="mt-6 aspect-video bg-zinc-50 rounded-xl border border-zinc-100 flex items-center justify-center">
                                  <Sparkles size={24} className="text-zinc-200" />
                                </div>
                              </div>
                            </div>
                          </div>

                          <div className="flex items-center gap-4 pt-4">
                            <button className="flex-1 py-4 bg-white border border-zinc-200 rounded-2xl text-[10px] font-black uppercase tracking-widest hover:bg-zinc-50 transition-all flex items-center justify-center gap-3 shadow-sm">
                              <Copy size={16} className="text-zinc-400" />
                              Copy to Clipboard
                            </button>
                            <button className="flex-1 py-4 bg-black text-white rounded-2xl text-[10px] font-black uppercase tracking-widest hover:bg-zinc-800 transition-all shadow-2xl shadow-black/20 flex items-center justify-center gap-3">
                              <Send size={16} className="text-yellow-400" />
                              Schedule Mission
                            </button>
                          </div>
                        </motion.div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Modal Sidebar */}
                <div className="space-y-12">
                  <div className="p-10 bg-zinc-50 rounded-[3rem] border border-zinc-100 space-y-10 shadow-inner">
                    <h4 className="text-[10px] font-black uppercase tracking-[0.3em] text-zinc-400">Mission Parameters</h4>
                    <div className="space-y-8">
                      <div className="space-y-3">
                        <p className="text-[9px] font-black uppercase tracking-[0.3em] text-zinc-300">Primary Objective</p>
                        <p className="text-xs font-black uppercase tracking-tight italic text-zinc-700 leading-relaxed">{selectedCampaign.objective}</p>
                      </div>
                      <div className="w-full h-px bg-zinc-100" />
                      <div className="space-y-3">
                        <p className="text-[9px] font-black uppercase tracking-[0.3em] text-zinc-300">Target Segment</p>
                        <p className="text-xs font-black uppercase tracking-tight italic text-zinc-700 leading-relaxed">{selectedCampaign.targetAudience}</p>
                      </div>
                      <div className="w-full h-px bg-zinc-100" />
                      <div className="space-y-3">
                        <p className="text-[9px] font-black uppercase tracking-[0.3em] text-zinc-300">Brand Resonance</p>
                        <p className="text-xs font-black uppercase tracking-tight italic text-zinc-700 leading-relaxed">{selectedCampaign.tone}</p>
                      </div>
                    </div>
                  </div>

                  <div className="p-10 bg-yellow-50 border border-yellow-100 rounded-[3rem] space-y-6 relative overflow-hidden group">
                    <div className="absolute -right-4 -bottom-4 opacity-5 text-yellow-900 group-hover:scale-110 transition-transform duration-700">
                      <Sparkles size={120} />
                    </div>
                    <div className="flex items-center gap-3 text-yellow-600 relative z-10">
                      <Zap size={20} />
                      <h4 className="text-[10px] font-black uppercase tracking-[0.3em]">Neural Suggestion</h4>
                    </div>
                    <p className="text-xs font-bold text-yellow-900 leading-relaxed italic relative z-10 opacity-80">
                      "Adding a Twitter Thread to this campaign could increase reach by 24% based on current engagement trends for your industry."
                    </p>
                    <button className="text-[10px] font-black uppercase tracking-widest text-yellow-600 hover:underline relative z-10 flex items-center gap-2">
                      Expand Mission <ArrowUpRight size={14} />
                    </button>
                  </div>

                  <div className="p-10 bg-zinc-900 text-white rounded-[3rem] space-y-8 shadow-2xl">
                    <h4 className="text-[10px] font-black uppercase tracking-[0.3em] text-zinc-500">Projected Performance</h4>
                    <div className="space-y-8">
                      {[
                        { label: 'Reach', value: '12.4k', icon: <Globe size={14} />, trend: [20, 40, 30, 60, 50, 80, 70] },
                        { label: 'Engagement', value: '4.8%', icon: <Activity size={14} />, trend: [10, 20, 15, 30, 25, 40, 35] },
                        { label: 'Conversion', value: '1.2%', icon: <Target size={14} />, trend: [5, 10, 8, 15, 12, 20, 18] }
                      ].map((stat, i) => (
                        <div key={i} className="space-y-4">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-3 text-zinc-400">
                              {stat.icon}
                              <span className="text-[10px] font-black uppercase tracking-widest">{stat.label}</span>
                            </div>
                            <span className="text-sm font-black italic">{stat.value}</span>
                          </div>
                          <div className="h-8 flex items-end gap-1 px-1">
                            {stat.trend.map((val, idx) => (
                              <motion.div 
                                key={idx}
                                initial={{ height: 0 }}
                                animate={{ height: `${val}%` }}
                                transition={{ delay: i * 0.1 + idx * 0.05 }}
                                className="flex-1 bg-white/10 rounded-t-sm group-hover:bg-yellow-400/50 transition-colors"
                              />
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              {/* Modal Footer */}
              <div className="p-10 border-t border-zinc-100 bg-zinc-50/50 flex items-center justify-between">
                <button 
                  onClick={(e) => handleDelete(selectedCampaign.id, e)}
                  className="text-[10px] font-black uppercase tracking-[0.3em] text-zinc-300 hover:text-rose-500 transition-colors flex items-center gap-3"
                >
                  <Trash2 size={16} />
                  Terminate Mission
                </button>
                <div className="flex items-center gap-6">
                  <button className="px-10 py-5 bg-white border border-zinc-200 text-black rounded-2xl text-[10px] font-black uppercase tracking-[0.2em] hover:bg-zinc-50 transition-all shadow-sm">
                    Save as Draft
                  </button>
                  <button className="px-12 py-5 bg-black text-white rounded-2xl text-[10px] font-black uppercase tracking-[0.2em] hover:bg-zinc-800 transition-all shadow-2xl shadow-black/20 flex items-center gap-3">
                    <Rocket size={18} className="text-yellow-400" />
                    Launch Campaign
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
