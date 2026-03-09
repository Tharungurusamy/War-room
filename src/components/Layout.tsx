/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { 
  LayoutDashboard, 
  Activity,
  Users,
  TrendingUp, 
  Zap, 
  PenTool, 
  BarChart3,
  Cpu,
  BookOpen,
  Settings, 
  ShieldAlert,
  Menu,
  X,
  Loader2,
  Search,
  ChevronLeft,
  ChevronRight,
  Bell,
  Command
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

interface SidebarItemProps {
  icon: React.ElementType;
  label: string;
  active?: boolean;
  onClick: () => void;
  key?: string | number;
}

const SidebarItem = ({ icon: Icon, label, active, onClick }: SidebarItemProps) => (
  <button
    onClick={onClick}
    className={cn(
      "flex items-center gap-3 w-full px-4 py-3 text-sm font-medium transition-all duration-200 rounded-lg",
      active 
        ? "bg-black text-white shadow-lg" 
        : "text-zinc-500 hover:bg-zinc-100 hover:text-black"
    )}
  >
    <Icon size={20} />
    <span>{label}</span>
  </button>
);

import { auth, db } from '../firebase';
import { signOut } from 'firebase/auth';
import { collection, getDocs, query, where, limit, onSnapshot } from 'firebase/firestore';
import { runOrchestration } from '../services/aiService';
import ScanModal from './ScanModal';

export default function Layout({ children, activeTab, setActiveTab }: { 
  children: React.ReactNode; 
  activeTab: string;
  setActiveTab: (tab: string) => void;
}) {
  const [isSidebarOpen, setIsSidebarOpen] = React.useState(true);
  const [scanStatus, setScanStatus] = React.useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const [scanProgress, setScanProgress] = React.useState('');
  const [scanResult, setScanResult] = React.useState<any>(null);
  const [competitors, setCompetitors] = React.useState<any[]>([]);

  React.useEffect(() => {
    if (!auth.currentUser) return;
    const q = query(collection(db, 'competitors'), where('ownerId', '==', auth.currentUser.uid));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      setCompetitors(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    });
    return () => unsubscribe();
  }, []);

  const handleSignOut = async () => {
    try {
      await signOut(auth);
    } catch (error) {
      console.error("Sign out error:", error);
    }
  };

  const handleNewScan = () => {
    setScanStatus('idle');
    setScanResult(null);
    setScanProgress('');
    // The modal will open because scanStatus !== 'idle' is handled by the component
    // But wait, the modal logic in the previous turn was isOpen={scanStatus !== 'idle'}.
    // I should change it to a separate state or use a special 'selecting' status.
    setScanStatus('idle'); 
  };

  const [isScanModalOpen, setIsScanModalOpen] = React.useState(false);

  const startOrchestration = async (target: { id: string | null, name: string, website: string }) => {
    if (!auth.currentUser) return;
    setScanStatus('loading');
    setScanProgress('Initializing: Connecting to agents...');

    try {
      const result = await runOrchestration(
        target.id,
        target.name,
        target.website,
        auth.currentUser.uid,
        (progress) => setScanProgress(progress)
      );

      setScanResult(result);
      setScanStatus('success');
    } catch (error) {
      console.error("Scan error:", error);
      setScanStatus('error');
    }
  };


  const menuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard, category: 'Main' },
    { id: 'feed', label: 'Intelligence Feed', icon: Activity, category: 'Intelligence' },
    { id: 'competitors', label: 'Competitor Tracking', icon: Users, category: 'Intelligence' },
    { id: 'market', label: 'Market Signals', icon: TrendingUp, category: 'Intelligence' },
    { id: 'strategy', label: 'Strategy AI', icon: Zap, category: 'AI Tools' },
    { id: 'marketing', label: 'Marketing Studio', icon: PenTool, category: 'AI Tools' },
    { id: 'reports', label: 'Reports', icon: BarChart3, category: 'Analytics' },
    { id: 'automations', label: 'Automations', icon: Cpu, category: 'Analytics' },
    { id: 'knowledge', label: 'Knowledge Base', icon: BookOpen, category: 'Resources' },
    { id: 'settings', label: 'Settings', icon: Settings, category: 'System' },
  ];

  const groupedMenuItems = menuItems.reduce((acc, item) => {
    if (!acc[item.category]) acc[item.category] = [];
    acc[item.category].push(item);
    return acc;
  }, {} as Record<string, typeof menuItems>);

  return (
    <div className="flex h-screen bg-zinc-50 font-sans overflow-hidden text-zinc-900">
      {/* Sidebar */}
      <motion.aside
        initial={false}
        animate={{ width: isSidebarOpen ? 280 : 80 }}
        className="bg-white border-r border-zinc-200 flex flex-col h-full z-20 relative"
      >
        <div className="p-6 flex items-center justify-between h-20">
          <AnimatePresence mode="wait">
            {isSidebarOpen ? (
              <motion.div 
                key="logo-full"
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -10 }}
                className="flex items-center gap-2.5"
              >
                <div className="w-9 h-9 bg-black flex items-center justify-center rounded-xl shadow-lg shadow-black/10">
                  <ShieldAlert className="text-white" size={20} />
                </div>
                <span className="font-black text-xl tracking-tighter uppercase italic">War Room</span>
              </motion.div>
            ) : (
              <motion.div 
                key="logo-collapsed"
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.8 }}
                className="w-9 h-9 bg-black flex items-center justify-center rounded-xl mx-auto shadow-lg shadow-black/10"
              >
                <ShieldAlert className="text-white" size={20} />
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <div className="flex-1 overflow-y-auto px-3 py-4 space-y-6 custom-scrollbar">
          {Object.entries(groupedMenuItems).map(([category, items]) => (
            <div key={category} className="space-y-1">
              {isSidebarOpen && (
                <p className="px-4 py-2 text-[10px] font-black uppercase tracking-[0.2em] text-zinc-400">
                  {category}
                </p>
              )}
              {items.map((item) => (
                <SidebarItem
                  key={item.id}
                  icon={item.icon}
                  label={isSidebarOpen ? item.label : ''}
                  active={activeTab === item.id}
                  onClick={() => setActiveTab(item.id)}
                />
              ))}
            </div>
          ))}
        </div>

        <div className="p-4 border-t border-zinc-100 bg-zinc-50/50">
          <button 
            onClick={handleSignOut}
            className={cn(
              "flex items-center gap-3 p-2.5 rounded-xl hover:bg-white hover:shadow-sm border border-transparent hover:border-zinc-200 transition-all w-full text-left group",
              !isSidebarOpen && "justify-center"
            )}
          >
            <div className="w-9 h-9 rounded-full bg-zinc-200 flex-shrink-0 border-2 border-white shadow-sm overflow-hidden">
              <img src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${auth.currentUser?.email}`} alt="Avatar" />
            </div>
            {isSidebarOpen && (
              <div className="overflow-hidden flex-1">
                <p className="text-xs font-bold truncate">{auth.currentUser?.displayName || 'User'}</p>
                <p className="text-[10px] text-zinc-400 truncate font-medium">Enterprise Plan</p>
              </div>
            )}
            {isSidebarOpen && <ChevronRight size={14} className="text-zinc-300 group-hover:text-zinc-500" />}
          </button>
        </div>

        {/* Collapse Toggle Button */}
        <button 
          onClick={() => setIsSidebarOpen(!isSidebarOpen)}
          className="absolute -right-3 top-24 w-6 h-6 bg-white border border-zinc-200 rounded-full flex items-center justify-center shadow-sm hover:shadow-md transition-all z-30"
        >
          {isSidebarOpen ? <ChevronLeft size={14} /> : <ChevronRight size={14} />}
        </button>
      </motion.aside>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto relative flex flex-col">
        <header className="sticky top-0 z-10 bg-white/80 backdrop-blur-md border-b border-zinc-200 px-8 h-20 flex items-center justify-between">
          <div className="flex items-center gap-6">
            <h1 className="text-xl font-black tracking-tight uppercase italic">
              {activeTab.replace('-', ' ')}
            </h1>
            <div className="hidden md:flex items-center gap-2 px-3 py-1.5 bg-zinc-100 border border-zinc-200 rounded-xl text-zinc-400 cursor-pointer hover:bg-zinc-200 transition-colors group">
              <Search size={14} />
              <span className="text-xs font-bold uppercase tracking-widest">Quick Search</span>
              <div className="flex items-center gap-1 ml-4">
                <kbd className="px-1.5 py-0.5 bg-white border border-zinc-300 rounded text-[10px] font-bold text-zinc-500">⌘</kbd>
                <kbd className="px-1.5 py-0.5 bg-white border border-zinc-300 rounded text-[10px] font-bold text-zinc-500">K</kbd>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <button className="p-2.5 text-zinc-400 hover:text-black hover:bg-zinc-100 rounded-xl transition-all relative">
              <Bell size={20} />
              <div className="absolute top-2 right-2 w-2 h-2 bg-rose-500 rounded-full border-2 border-white" />
            </button>
            <div className="h-8 w-px bg-zinc-200 mx-2" />
            <div className="flex items-center gap-2 px-3 py-1.5 bg-emerald-50 text-emerald-700 rounded-full text-[10px] font-black uppercase tracking-widest border border-emerald-100">
              <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
              Live
            </div>
            <button 
              onClick={() => setIsScanModalOpen(true)}
              className="px-5 py-2.5 bg-black text-white rounded-xl text-xs font-black uppercase tracking-widest hover:bg-zinc-800 transition-all shadow-lg shadow-black/10 flex items-center gap-2"
            >
              {scanStatus === 'loading' ? <Loader2 className="animate-spin" size={16} /> : <Zap size={16} className="text-yellow-400" />}
              New Scan
            </button>
          </div>
        </header>

        <div className="p-8 max-w-7xl mx-auto w-full flex-1">
          {children}
        </div>

        <ScanModal 
          isOpen={isScanModalOpen} 
          onClose={() => {
            setIsScanModalOpen(false);
            setScanStatus('idle');
          }}
          status={scanStatus}
          progress={scanProgress}
          result={scanResult}
          competitors={competitors}
          onStartScan={startOrchestration}
        />
      </main>
    </div>
  );
}
