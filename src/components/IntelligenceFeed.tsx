import React, { useState, useEffect } from 'react';
import { 
  Activity, 
  Zap, 
  TrendingUp, 
  AlertTriangle, 
  MessageSquare, 
  Globe, 
  ArrowUpRight,
  Filter,
  Search,
  MoreVertical,
  ShieldAlert,
  Target,
  Clock,
  ChevronRight,
  ExternalLink,
  Eye,
  CheckCircle2,
  RefreshCw
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { db, auth } from '../firebase';
import { collection, query, where, onSnapshot, orderBy, limit, doc, getDoc } from 'firebase/firestore';
import { Activity as ActivityType } from '../types';
import ScanResultModal from './ScanResultModal';

const ActivityIcon = ({ type }: { type: ActivityType['type'] }) => {
  switch (type) {
    case 'Price Change': return <TrendingUp size={18} />;
    case 'New Product': return <Zap size={18} />;
    case 'Social Post': return <MessageSquare size={18} />;
    case 'Ad Campaign': return <Target size={18} />;
    case 'Market Trend': return <Globe size={18} />;
    case 'AI Insight': return <ShieldAlert size={18} />;
    default: return <Activity size={18} />;
  }
};

const SeverityBadge = ({ severity }: { severity: ActivityType['severity'] }) => {
  const colors = {
    'Low': 'bg-zinc-100 text-zinc-600',
    'Medium': 'bg-yellow-50 text-yellow-600',
    'High': 'bg-rose-50 text-rose-600 border border-rose-100'
  };
  return (
    <span className={`px-2.5 py-1 rounded-full text-[9px] font-black uppercase tracking-widest ${colors[severity]}`}>
      {severity}
    </span>
  );
};

export default function IntelligenceFeed() {
  const [activities, setActivities] = useState<ActivityType[]>([]);
  const [filter, setFilter] = useState<string>('all');
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedScan, setSelectedScan] = useState<any>(null);
  const [isScanModalOpen, setIsScanModalOpen] = useState(false);

  const handleViewScan = async (scanId: string) => {
    try {
      const scanSnap = await getDoc(doc(db, 'scans', scanId));
      if (scanSnap.exists()) {
        setSelectedScan(scanSnap.data());
        setIsScanModalOpen(true);
      }
    } catch (err) {
      console.error("Error fetching scan:", err);
    }
  };

  useEffect(() => {
    if (!auth.currentUser) return;

    const q = query(
      collection(db, 'activities'),
      where('ownerId', '==', auth.currentUser.uid),
      orderBy('timestamp', 'desc'),
      limit(50)
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const data = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as ActivityType[];
      setActivities(data);
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const filteredActivities = activities.filter(a => {
    const matchesFilter = filter === 'all' || a.type === filter || a.severity === filter;
    const matchesSearch = a.description.toLowerCase().includes(searchQuery.toLowerCase()) || 
                         a.competitorName.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesFilter && matchesSearch;
  });

  return (
    <div className="max-w-5xl mx-auto space-y-10 pb-24 px-4 md:px-0">
      {/* Header Section */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-8">
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            <p className="text-zinc-400 text-[10px] font-black uppercase tracking-[0.4em]">Live Intelligence Stream</p>
          </div>
          <h2 className="text-5xl font-black tracking-tighter uppercase italic leading-none">Global Feed</h2>
        </div>
        
        <div className="flex items-center gap-4">
          <div className="relative group w-full md:w-72">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-400 group-focus-within:text-black transition-colors" size={16} />
            <input 
              type="text" 
              placeholder="Search intelligence..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-12 pr-4 py-3.5 bg-white border border-zinc-200 rounded-2xl text-xs font-bold outline-none focus:ring-4 focus:ring-black/5 transition-all shadow-sm"
            />
          </div>
          <button className="p-3.5 bg-white border border-zinc-200 rounded-2xl hover:bg-zinc-50 transition-all shadow-sm group">
            <Filter size={20} className="text-zinc-400 group-hover:text-black transition-colors" />
          </button>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center gap-3 overflow-x-auto pb-4 scrollbar-hide -mx-4 px-4 md:mx-0 md:px-0">
        {['all', 'Price Change', 'New Product', 'Social Post', 'AI Insight', 'High'].map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`px-6 py-3 rounded-2xl text-[10px] font-black uppercase tracking-widest whitespace-nowrap transition-all border-2 ${
              filter === f 
                ? 'bg-black text-white border-black shadow-2xl shadow-black/20' 
                : 'bg-white text-zinc-400 border-zinc-100 hover:border-zinc-200'
            }`}
          >
            {f === 'all' ? 'All Signals' : f}
          </button>
        ))}
      </div>

      {/* Feed Container */}
      <div className="space-y-6">
        {loading ? (
          [1, 2, 3, 4, 5].map(i => (
            <div key={i} className="bg-white p-8 rounded-[2.5rem] border border-zinc-100 animate-pulse flex gap-6">
              <div className="w-16 h-16 bg-zinc-50 rounded-2xl" />
              <div className="flex-1 space-y-4">
                <div className="h-4 bg-zinc-50 rounded w-1/4" />
                <div className="h-3 bg-zinc-50 rounded w-full" />
                <div className="h-3 bg-zinc-50 rounded w-2/3" />
              </div>
            </div>
          ))
        ) : (
          <AnimatePresence mode="popLayout">
            {filteredActivities.map((activity, idx) => (
              <motion.div
                key={activity.id}
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ delay: idx * 0.03, duration: 0.4 }}
                className="group bg-white p-8 rounded-[2.5rem] border border-zinc-200 hover:border-black transition-all hover:shadow-2xl hover:shadow-black/5 relative overflow-hidden"
              >
                {/* High Severity Visual Indicator */}
                {activity.severity === 'High' && (
                  <div className="absolute left-0 top-0 bottom-0 w-2 bg-rose-500 shadow-[4px_0_15px_rgba(244,63,94,0.3)]" />
                )}

                <div className="flex flex-col md:flex-row items-start gap-8">
                  {/* Icon Section */}
                  <div className={`w-16 h-16 rounded-2xl flex items-center justify-center flex-shrink-0 transition-all duration-500 ${
                    activity.severity === 'High' 
                      ? 'bg-rose-50 text-rose-500 shadow-inner' 
                      : 'bg-zinc-50 text-zinc-400 group-hover:bg-black group-hover:text-white group-hover:scale-110 group-hover:rotate-3 shadow-inner'
                  }`}>
                    <ActivityIcon type={activity.type} />
                  </div>

                  {/* Content Section */}
                  <div className="flex-1 min-w-0 space-y-4">
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                      <div className="flex flex-wrap items-center gap-3">
                        <h4 className="text-lg font-black uppercase tracking-tight italic leading-none group-hover:text-black transition-colors">
                          {activity.competitorName}
                        </h4>
                        <SeverityBadge severity={activity.severity} />
                        <span className="px-3 py-1 bg-zinc-50 text-zinc-400 text-[9px] font-black uppercase tracking-[0.2em] rounded-full border border-zinc-100">
                          {activity.type}
                        </span>
                      </div>
                      
                      <div className="flex items-center gap-6">
                        <div className="flex flex-col items-end">
                          <span className="text-[10px] font-black text-zinc-300 uppercase tracking-widest flex items-center gap-1.5">
                            <Clock size={12} className="text-zinc-200" />
                            {activity.timestamp?.toDate().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </span>
                          <span className="text-[8px] font-bold text-zinc-200 uppercase tracking-[0.3em]">
                            {activity.timestamp?.toDate().toLocaleDateString([], { month: 'short', day: 'numeric' })}
                          </span>
                        </div>
                        <button className="p-2 text-zinc-300 hover:text-black hover:bg-zinc-50 rounded-xl transition-all">
                          <MoreVertical size={20} />
                        </button>
                      </div>
                    </div>

                    <p className="text-zinc-500 text-base font-medium leading-relaxed max-w-3xl group-hover:text-zinc-800 transition-colors">
                      {activity.description}
                    </p>

                    {/* Footer Actions */}
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6 pt-6 border-t border-zinc-50">
                      <div className="flex items-center gap-6">
                        {(activity as any).scanId && (
                          <button 
                            onClick={() => handleViewScan((activity as any).scanId)}
                            className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-zinc-400 hover:text-black transition-all group/btn"
                          >
                            <div className="w-8 h-8 bg-zinc-50 rounded-lg flex items-center justify-center group-hover/btn:bg-yellow-400 group-hover/btn:text-black transition-all">
                              <Zap size={14} />
                            </div>
                            AI Analysis
                          </button>
                        )}
                        <button className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-zinc-400 hover:text-black transition-all group/btn">
                          <div className="w-8 h-8 bg-zinc-50 rounded-lg flex items-center justify-center group-hover/btn:bg-black group-hover/btn:text-white transition-all">
                            <ArrowUpRight size={14} />
                          </div>
                          Source Recon
                        </button>
                      </div>
                      
                      <div className="flex items-center gap-3">
                        <button className="flex items-center gap-2 px-5 py-2.5 bg-zinc-50 hover:bg-zinc-100 text-zinc-500 hover:text-black rounded-xl text-[10px] font-black uppercase tracking-widest transition-all border border-zinc-100">
                          <Eye size={14} />
                          Ignore
                        </button>
                        <button className="flex items-center gap-2 px-6 py-2.5 bg-black text-white rounded-xl text-[10px] font-black uppercase tracking-widest transition-all shadow-xl shadow-black/10 hover:shadow-black/20 hover:-translate-y-0.5 active:translate-y-0">
                          <CheckCircle2 size={14} className="text-emerald-400" />
                          Track Signal
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        )}

        {!loading && filteredActivities.length === 0 && (
          <div className="py-32 text-center space-y-8">
            <div className="w-24 h-24 bg-zinc-50 rounded-full flex items-center justify-center mx-auto shadow-inner">
              <ShieldAlert size={48} className="text-zinc-200" />
            </div>
            <div className="space-y-2">
              <p className="text-zinc-400 font-black uppercase tracking-widest text-xs">No Intelligence Found</p>
              <p className="text-zinc-300 font-bold italic text-sm">No intelligence signals match your current filters or search query.</p>
              <button 
                onClick={() => { setFilter('all'); setSearchQuery(''); }} 
                className="text-[10px] font-black uppercase tracking-widest text-black mt-6 hover:underline flex items-center gap-2 mx-auto"
              >
                Reset Mission Parameters <RefreshCw size={12} />
              </button>
            </div>
          </div>
        )}
      </div>

      <ScanResultModal 
        isOpen={isScanModalOpen}
        onClose={() => setIsScanModalOpen(false)}
        result={selectedScan}
      />
    </div>
  );
}
