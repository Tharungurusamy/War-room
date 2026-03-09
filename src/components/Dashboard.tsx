/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { 
  TrendingUp, 
  TrendingDown, 
  AlertTriangle, 
  Activity as ActivityIcon,
  ArrowUpRight,
  ExternalLink,
  Zap,
  ShieldAlert,
  Target,
  Lightbulb,
  ArrowRight,
  Clock,
  Globe,
  MessageSquare,
  Cpu,
  Network,
  Database,
  Search,
  ChevronRight
} from 'lucide-react';
import { 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  BarChart,
  Bar
} from 'recharts';
import { motion, AnimatePresence } from 'motion/react';
import { db, auth } from '../firebase';
import { collection, query, where, onSnapshot, orderBy, limit } from 'firebase/firestore';
import ScanResultModal from './ScanResultModal';

const priceData = [
  { name: 'Mon', price: 400, competitor: 240 },
  { name: 'Tue', price: 300, competitor: 139 },
  { name: 'Wed', price: 200, competitor: 980 },
  { name: 'Thu', price: 278, competitor: 390 },
  { name: 'Fri', price: 189, competitor: 480 },
  { name: 'Sat', price: 239, competitor: 380 },
  { name: 'Sun', price: 349, competitor: 430 },
];

const sentimentData = [
  { name: 'Week 1', positive: 65, negative: 15, neutral: 20 },
  { name: 'Week 2', positive: 70, negative: 10, neutral: 20 },
  { name: 'Week 3', positive: 55, negative: 25, neutral: 20 },
  { name: 'Week 4', positive: 80, negative: 5, neutral: 15 },
];

const StatCard = ({ title, value, change, trend, icon: Icon, delay = 0 }: any) => (
  <motion.div 
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ delay }}
    className="bg-white p-6 rounded-3xl border border-zinc-200 shadow-sm hover:shadow-md transition-all group"
  >
    <div className="flex items-center justify-between mb-4">
      <div className="p-2.5 bg-zinc-50 rounded-xl text-zinc-600 group-hover:bg-black group-hover:text-white transition-colors">
        <Icon size={20} />
      </div>
      <div className={cn(
        "flex items-center gap-1 text-[10px] font-black uppercase tracking-widest px-2 py-1 rounded-full",
        trend === 'up' ? "bg-emerald-50 text-emerald-600" : "bg-rose-50 text-rose-600"
      )}>
        {trend === 'up' ? <TrendingUp size={10} /> : <TrendingDown size={10} />}
        {change}
      </div>
    </div>
    <p className="text-zinc-400 text-[10px] font-black uppercase tracking-[0.2em]">{title}</p>
    <h3 className="text-3xl font-black tracking-tighter mt-1 italic">{value}</h3>
  </motion.div>
);

function cn(...inputs: any[]) {
  return inputs.filter(Boolean).join(' ');
}

export default function Dashboard() {
  const [competitorCount, setCompetitorCount] = useState(0);
  const [latestScan, setLatestScan] = useState<any>(null);
  const [activities, setActivities] = useState<any[]>([]);
  const [isScanResultModalOpen, setIsScanResultModalOpen] = useState(false);

  useEffect(() => {
    if (!auth.currentUser) return;
    
    // Competitor count
    const qComp = query(collection(db, 'competitors'), where('ownerId', '==', auth.currentUser.uid));
    const unsubComp = onSnapshot(qComp, (snapshot) => {
      setCompetitorCount(snapshot.size);
    });

    // Latest scan
    const qScan = query(
      collection(db, 'scans'), 
      where('ownerId', '==', auth.currentUser.uid),
      orderBy('timestamp', 'desc'),
      limit(1)
    );
    const unsubScan = onSnapshot(qScan, (snapshot) => {
      if (!snapshot.empty) {
        setLatestScan(snapshot.docs[0].data());
      }
    });

    // Recent activities
    const qActivities = query(
      collection(db, 'activities'),
      where('ownerId', '==', auth.currentUser.uid),
      orderBy('timestamp', 'desc'),
      limit(5)
    );
    const unsubActivities = onSnapshot(qActivities, (snapshot) => {
      setActivities(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    });

    return () => {
      unsubComp();
      unsubScan();
      unsubActivities();
    };
  }, []);

  return (
    <div className="space-y-8 pb-12">
      {/* Welcome Section */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <p className="text-zinc-400 text-xs font-black uppercase tracking-[0.3em] mb-2">Command Center</p>
          <h2 className="text-4xl font-black tracking-tighter uppercase italic leading-none">Strategic Overview</h2>
        </div>
        <div className="flex items-center gap-3">
          <div className="px-4 py-2 bg-white border border-zinc-200 rounded-xl flex items-center gap-2 shadow-sm">
            <Clock size={14} className="text-zinc-400" />
            <span className="text-xs font-bold text-zinc-600">Last Sync: 2m ago</span>
          </div>
          <button className="px-4 py-2 bg-black text-white rounded-xl text-xs font-black uppercase tracking-widest hover:bg-zinc-800 transition-all shadow-lg shadow-black/10">
            Refresh Data
          </button>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard 
          title="Market Threat" 
          value={latestScan?.strategy?.includes('High') ? 'CRITICAL' : 'ELEVATED'} 
          change="+12.4%" 
          trend="up" 
          icon={AlertTriangle}
          delay={0.1}
        />
        <StatCard 
          title="Active Targets" 
          value={competitorCount.toString()} 
          change="+2" 
          trend="up" 
          icon={Target}
          delay={0.2}
        />
        <StatCard 
          title="Price Volatility" 
          value="42.8%" 
          change="-5.2%" 
          trend="down" 
          icon={TrendingUp}
          delay={0.3}
        />
        <StatCard 
          title="Strategy Index" 
          value="94/100" 
          change="+4.1%" 
          trend="up" 
          icon={Zap}
          delay={0.4}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main Intelligence Panel */}
        <div className="lg:col-span-2 space-y-8">
          {/* Latest Intelligence Widget */}
          {latestScan ? (
            <motion.div 
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              className="bg-white p-8 rounded-[2.5rem] border border-zinc-200 shadow-2xl overflow-hidden relative group"
            >
              <div className="absolute top-0 right-0 p-12 opacity-5 pointer-events-none group-hover:scale-110 transition-transform duration-700">
                <ShieldAlert size={180} />
              </div>
              
              <div className="flex items-center justify-between mb-8 relative z-10">
                <div className="flex items-center gap-4">
                  <div className="w-14 h-14 bg-black flex items-center justify-center rounded-2xl shadow-xl shadow-black/20">
                    <Zap className="text-yellow-400" size={28} />
                  </div>
                  <div>
                    <h3 className="text-2xl font-black uppercase tracking-tight italic leading-none mb-1">Intelligence: {latestScan.competitorName}</h3>
                    <div className="flex items-center gap-2 text-zinc-400">
                      <Globe size={12} />
                      <span className="text-[10px] font-bold uppercase tracking-widest">Global Market Scan • {latestScan.timestamp?.toDate().toLocaleTimeString() || 'Just now'}</span>
                    </div>
                  </div>
                </div>
                <button 
                  onClick={() => setIsScanResultModalOpen(true)}
                  className="p-3 bg-zinc-50 hover:bg-zinc-100 rounded-xl transition-colors border border-zinc-200"
                >
                  <ArrowUpRight size={20} />
                </button>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-8 relative z-10">
                <div className="space-y-3">
                  <p className="text-[10px] font-black uppercase tracking-[0.2em] text-zinc-400 flex items-center gap-2">
                    <div className="w-1 h-1 bg-zinc-400 rounded-full" />
                    Market Signal
                  </p>
                  <p className="text-sm text-zinc-600 leading-relaxed font-medium">{latestScan.scoutData.substring(0, 150)}...</p>
                </div>
                <div className="space-y-3">
                  <p className="text-[10px] font-black uppercase tracking-[0.2em] text-zinc-400 flex items-center gap-2">
                    <div className="w-1 h-1 bg-zinc-400 rounded-full" />
                    AI Prediction
                  </p>
                  <p className="text-sm text-zinc-600 leading-relaxed font-medium">{latestScan.prediction.substring(0, 150)}...</p>
                </div>
                <div className="space-y-3">
                  <p className="text-[10px] font-black uppercase tracking-[0.2em] text-zinc-400 flex items-center gap-2">
                    <div className="w-1 h-1 bg-zinc-400 rounded-full" />
                    Counter Strategy
                  </p>
                  <div className="p-5 bg-zinc-900 rounded-3xl border border-zinc-800 shadow-inner">
                    <p className="text-xs font-bold text-white leading-relaxed italic">"{latestScan.strategy.substring(0, 100)}..."</p>
                  </div>
                </div>
              </div>

              <div className="mt-8 pt-8 border-t border-zinc-100 flex items-center justify-between">
                <div className="flex -space-x-2">
                  {[1,2,3].map(i => (
                    <div key={i} className="w-8 h-8 rounded-full border-2 border-white bg-zinc-100 flex items-center justify-center text-[10px] font-bold">
                      {String.fromCharCode(64 + i)}
                    </div>
                  ))}
                  <div className="w-8 h-8 rounded-full border-2 border-white bg-black text-white flex items-center justify-center text-[10px] font-bold">
                    +4
                  </div>
                </div>
                <button className="text-xs font-black uppercase tracking-widest text-zinc-400 hover:text-black transition-colors flex items-center gap-2">
                  View Full Report <ArrowRight size={14} />
                </button>
              </div>
            </motion.div>
          ) : (
            <div className="bg-white p-12 rounded-[2.5rem] border border-zinc-200 border-dashed text-center">
              <p className="text-zinc-400 font-medium italic">No intelligence scans found. Initialize a new scan to begin.</p>
            </div>
          )}

          {/* Charts Row */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="bg-white p-8 rounded-[2rem] border border-zinc-200 shadow-sm">
              <div className="flex items-center justify-between mb-8">
                <div>
                  <h3 className="text-sm font-black uppercase tracking-tight italic">Price Index</h3>
                  <p className="text-[10px] text-zinc-400 font-bold uppercase tracking-widest">vs Competitors</p>
                </div>
                <TrendingUp size={16} className="text-emerald-500" />
              </div>
              <div className="h-[200px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={priceData}>
                    <defs>
                      <linearGradient id="colorPrice" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#000" stopOpacity={0.05}/>
                        <stop offset="95%" stopColor="#000" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f5f5f5" />
                    <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fontSize: 10, fill: '#ccc', fontWeight: 700}} />
                    <YAxis hide />
                    <Tooltip 
                      contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 20px 25px -5px rgb(0 0 0 / 0.1)', fontSize: '12px', fontWeight: 'bold' }}
                    />
                    <Area type="monotone" dataKey="price" stroke="#000" fillOpacity={1} fill="url(#colorPrice)" strokeWidth={3} />
                    <Area type="monotone" dataKey="competitor" stroke="#e5e5e5" fill="transparent" strokeDasharray="4 4" strokeWidth={2} />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="bg-white p-8 rounded-[2rem] border border-zinc-200 shadow-sm">
              <div className="flex items-center justify-between mb-8">
                <div>
                  <h3 className="text-sm font-black uppercase tracking-tight italic">Market Sentiment</h3>
                  <p className="text-[10px] text-zinc-400 font-bold uppercase tracking-widest">Social & News Analysis</p>
                </div>
                <MessageSquare size={16} className="text-indigo-500" />
              </div>
              <div className="h-[200px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={sentimentData}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f5f5f5" />
                    <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fontSize: 10, fill: '#ccc', fontWeight: 700}} />
                    <YAxis hide />
                    <Tooltip 
                      cursor={{fill: '#f9f9f9'}}
                      contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 20px 25px -5px rgb(0 0 0 / 0.1)', fontSize: '12px', fontWeight: 'bold' }}
                    />
                    <Bar dataKey="positive" fill="#10b981" radius={[4, 4, 0, 0]} barSize={12} />
                    <Bar dataKey="negative" fill="#f43f5e" radius={[4, 4, 0, 0]} barSize={12} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        </div>

        {/* Sidebar Widgets */}
        <div className="space-y-8">
          {/* Neural Network Status */}
          <div className="bg-white rounded-[2rem] border border-zinc-200 shadow-sm overflow-hidden p-6">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-2">
                <Cpu size={16} className="text-zinc-400" />
                <h3 className="text-[10px] font-black uppercase tracking-widest">Neural Status</h3>
              </div>
              <div className="flex items-center gap-1">
                <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                <span className="text-[9px] font-bold text-emerald-600 uppercase tracking-widest">Active</span>
              </div>
            </div>
            
            <div className="space-y-4">
              <div className="space-y-2">
                <div className="flex justify-between text-[9px] font-black uppercase tracking-widest text-zinc-400">
                  <span>Processing Power</span>
                  <span>84%</span>
                </div>
                <div className="h-1.5 bg-zinc-100 rounded-full overflow-hidden">
                  <motion.div 
                    initial={{ width: 0 }}
                    animate={{ width: '84%' }}
                    className="h-full bg-black"
                  />
                </div>
              </div>
              <div className="space-y-2">
                <div className="flex justify-between text-[9px] font-black uppercase tracking-widest text-zinc-400">
                  <span>Memory Load</span>
                  <span>32%</span>
                </div>
                <div className="h-1.5 bg-zinc-100 rounded-full overflow-hidden">
                  <motion.div 
                    initial={{ width: 0 }}
                    animate={{ width: '32%' }}
                    className="h-full bg-zinc-300"
                  />
                </div>
              </div>
            </div>

            <div className="mt-6 grid grid-cols-2 gap-2">
              <div className="p-3 bg-zinc-50 rounded-xl border border-zinc-100">
                <p className="text-[8px] font-black uppercase tracking-widest text-zinc-400 mb-1">Agents</p>
                <p className="text-sm font-black italic">12/12</p>
              </div>
              <div className="p-3 bg-zinc-50 rounded-xl border border-zinc-100">
                <p className="text-[8px] font-black uppercase tracking-widest text-zinc-400 mb-1">Latency</p>
                <p className="text-sm font-black italic">42ms</p>
              </div>
            </div>
          </div>

          {/* Opportunity Detection */}
          <div className="bg-black text-white p-8 rounded-[2.5rem] shadow-2xl relative overflow-hidden group">
            <div className="absolute -right-4 -top-4 opacity-10 group-hover:rotate-12 transition-transform duration-500">
              <Lightbulb size={120} />
            </div>
            <div className="relative z-10">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 bg-zinc-800 flex items-center justify-center rounded-xl">
                  <Lightbulb className="text-yellow-400" size={20} />
                </div>
                <h3 className="text-lg font-black uppercase tracking-tight italic">Opportunity Detected</h3>
              </div>
              <p className="text-zinc-400 text-sm leading-relaxed mb-8">
                EcoStore's latest pricing update has left a <span className="text-white font-bold">12% gap</span> in the "Mid-Tier" segment. Launching a targeted campaign now could capture <span className="text-white font-bold">~400 new leads</span>.
              </p>
              <div className="space-y-3 mb-8">
                <div className="flex items-center justify-between p-4 bg-zinc-900 rounded-2xl border border-zinc-800">
                  <span className="text-[10px] font-black uppercase tracking-widest text-zinc-500">Potential ROI</span>
                  <span className="text-emerald-400 font-black italic">4.2x</span>
                </div>
                <div className="flex items-center justify-between p-4 bg-zinc-900 rounded-2xl border border-zinc-800">
                  <span className="text-[10px] font-black uppercase tracking-widest text-zinc-500">Confidence</span>
                  <span className="text-white font-black italic">High</span>
                </div>
              </div>
              <button className="w-full py-4 bg-white text-black rounded-2xl font-black uppercase tracking-widest text-xs hover:bg-zinc-200 transition-all shadow-xl shadow-white/5">
                Generate Campaign
              </button>
            </div>
          </div>

          {/* Activity Feed */}
          <div className="bg-white rounded-[2rem] border border-zinc-200 shadow-sm overflow-hidden">
            <div className="p-6 border-b border-zinc-100 flex items-center justify-between">
              <h3 className="text-xs font-black uppercase tracking-widest">Intelligence Feed</h3>
              <div className="flex items-center gap-1">
                <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest">Live</span>
              </div>
            </div>
            <div className="divide-y divide-zinc-100">
              {activities.length > 0 ? activities.map((activity) => (
                <div key={activity.id} className="p-5 hover:bg-zinc-50 transition-all cursor-pointer group">
                  <div className="flex items-start gap-3">
                    <div className={cn(
                      "w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 transition-colors",
                      activity.severity === 'High' ? "bg-rose-50 text-rose-500" : "bg-zinc-100 text-zinc-400"
                    )}>
                      <ActivityIcon size={14} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between mb-1">
                        <p className="text-[10px] font-black uppercase tracking-tight truncate pr-2">{activity.competitorName}</p>
                        <span className="text-[9px] text-zinc-300 font-bold whitespace-nowrap">2h ago</span>
                      </div>
                      <p className="text-xs text-zinc-500 line-clamp-2 font-medium leading-relaxed">{activity.description}</p>
                    </div>
                  </div>
                </div>
              )) : (
                [1, 2, 3, 4].map((i) => (
                  <div key={i} className="p-5 flex items-start gap-3 opacity-40">
                    <div className="w-8 h-8 rounded-lg bg-zinc-100" />
                    <div className="flex-1 space-y-2">
                      <div className="h-2 bg-zinc-100 rounded w-1/2" />
                      <div className="h-2 bg-zinc-100 rounded w-full" />
                    </div>
                  </div>
                ))
              )}
            </div>
            <button className="w-full py-4 text-[10px] font-black uppercase tracking-[0.2em] text-zinc-400 hover:text-black hover:bg-zinc-50 transition-all border-t border-zinc-100">
              View All Signals
            </button>
          </div>
        </div>
      </div>

      <ScanResultModal 
        isOpen={isScanResultModalOpen}
        onClose={() => setIsScanResultModalOpen(false)}
        result={latestScan}
      />
    </div>
  );
}
