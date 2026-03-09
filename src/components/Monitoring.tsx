/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { 
  Plus, 
  Search, 
  Globe, 
  Twitter, 
  Instagram, 
  Linkedin, 
  RefreshCw,
  Trash2,
  X,
  Loader2,
  ExternalLink,
  MoreVertical,
  Filter,
  ArrowUpRight,
  ShieldAlert,
  Zap,
  LayoutGrid,
  List as ListIcon,
  History,
  Activity,
  Target as TargetIcon,
  ChevronRight,
  AlertCircle
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { db, auth } from '../firebase';
import { 
  collection, 
  addDoc, 
  onSnapshot, 
  query, 
  where, 
  deleteDoc, 
  doc,
  serverTimestamp 
} from 'firebase/firestore';
import { runOrchestration } from '../services/aiService';

interface Competitor {
  id: string;
  name: string;
  website: string;
  ownerId: string;
  threatLevel: string;
  lastScannedAt?: any;
}

export default function Monitoring() {
  const [competitors, setCompetitors] = useState<Competitor[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isScanModalOpen, setIsScanModalOpen] = useState(false);
  const [scanTab, setScanTab] = useState<'existing' | 'new'>('existing');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [scanningId, setScanningId] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<'table' | 'grid'>('table');
  const [selectedCompForScan, setSelectedCompForScan] = useState<string>('');
  const [scanUrl, setScanUrl] = useState('');

  // Form state
  const [newName, setNewName] = useState('');
  const [newWebsite, setNewWebsite] = useState('');
  const [newThreat, setNewThreat] = useState('Medium');

  useEffect(() => {
    if (!auth.currentUser) return;

    const q = query(
      collection(db, 'competitors'),
      where('ownerId', '==', auth.currentUser.uid)
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const comps = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as Competitor[];
      setCompetitors(comps);
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const handleScan = async (comp: Competitor) => {
    if (!auth.currentUser) return;
    setScanningId(comp.id);
    try {
      await runOrchestration(
        comp.id,
        comp.name,
        comp.website,
        auth.currentUser.uid,
        (step) => console.log(`[Scan ${comp.name}]: ${step}`)
      );
    } catch (error) {
      console.error("Scan failed:", error);
    } finally {
      setScanningId(null);
      setIsScanModalOpen(false);
    }
  };

  const handleNewScan = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!scanUrl || !auth.currentUser) return;
    
    setSubmitting(true);
    try {
      // For a new URL, we might want to create a temporary competitor or just run the scan
      // For now, let's assume we run it for a "Quick Scan" entity
      await runOrchestration(
        'quick-scan',
        'Quick Scan',
        scanUrl,
        auth.currentUser.uid,
        (step) => console.log(`[Quick Scan]: ${step}`)
      );
      setIsScanModalOpen(false);
      setScanUrl('');
    } catch (error) {
      console.error("Quick scan failed:", error);
    } finally {
      setSubmitting(false);
    }
  };

  const handleAddCompetitor = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!auth.currentUser || !newName || !newWebsite) return;

    setSubmitting(true);
    try {
      const docRef = await addDoc(collection(db, 'competitors'), {
        name: newName,
        website: newWebsite,
        ownerId: auth.currentUser.uid,
        threatLevel: newThreat,
        lastScannedAt: serverTimestamp()
      });
      
      runOrchestration(
        docRef.id,
        newName,
        newWebsite,
        auth.currentUser.uid,
        () => {} 
      ).catch(err => console.error("Auto-scan error:", err));

      setIsModalOpen(false);
      setNewName('');
      setNewWebsite('');
    } catch (error) {
      console.error("Error adding competitor:", error);
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to remove this target?")) return;
    try {
      await deleteDoc(doc(db, 'competitors', id));
    } catch (error) {
      console.error("Error deleting competitor:", error);
    }
  };

  const filteredCompetitors = competitors.filter(c => 
    c.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    c.website.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-8 pb-20">
      {/* Header Section */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div>
          <p className="text-zinc-400 text-xs font-black uppercase tracking-[0.3em] mb-2">Target Intelligence</p>
          <h2 className="text-4xl font-black tracking-tighter uppercase italic leading-none">Competitor Tracking</h2>
        </div>
        
        <div className="flex items-center gap-3">
          <button 
            onClick={() => setIsScanModalOpen(true)}
            className="flex items-center gap-2 px-6 py-3 bg-white border border-zinc-200 text-black rounded-xl font-black uppercase tracking-widest text-xs hover:bg-zinc-50 transition-all shadow-sm"
          >
            <Zap size={16} className="text-yellow-400" />
            Run Recon
          </button>
          <div className="flex items-center bg-white border border-zinc-200 rounded-xl p-1 shadow-sm">
            <button 
              onClick={() => setViewMode('table')}
              className={cn(
                "p-2 rounded-lg transition-all",
                viewMode === 'table' ? "bg-black text-white shadow-lg shadow-black/10" : "text-zinc-400 hover:text-black"
              )}
            >
              <ListIcon size={16} />
            </button>
            <button 
              onClick={() => setViewMode('grid')}
              className={cn(
                "p-2 rounded-lg transition-all",
                viewMode === 'grid' ? "bg-black text-white shadow-lg shadow-black/10" : "text-zinc-400 hover:text-black"
              )}
            >
              <LayoutGrid size={16} />
            </button>
          </div>
          <button 
            onClick={() => setIsModalOpen(true)}
            className="flex items-center gap-2 px-6 py-3 bg-black text-white rounded-xl font-black uppercase tracking-widest text-xs hover:bg-zinc-800 transition-all shadow-2xl shadow-black/20"
          >
            <Plus size={16} className="text-yellow-400" />
            Add Target
          </button>
        </div>
      </div>

      {/* Search & Filter Bar */}
      <div className="flex items-center gap-4">
        <div className="relative flex-1 group">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-400 group-focus-within:text-black transition-colors" size={18} />
          <input 
            type="text" 
            placeholder="Search targets by name or URL..." 
            className="w-full pl-12 pr-4 py-3.5 bg-white border border-zinc-200 rounded-2xl text-sm font-bold outline-none focus:ring-4 focus:ring-black/5 transition-all shadow-sm"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <button className="px-5 py-3.5 bg-white border border-zinc-200 rounded-2xl hover:bg-zinc-50 transition-colors flex items-center gap-2 text-xs font-black uppercase tracking-widest text-zinc-600 shadow-sm">
          <Filter size={16} />
          Filters
        </button>
      </div>

      {/* Content Area */}
      <div className="bg-white rounded-[2.5rem] border border-zinc-200 shadow-sm overflow-hidden min-h-[400px]">
        {loading ? (
          <div className="p-12 space-y-6">
            {[1, 2, 3, 4].map(i => (
              <div key={i} className="flex items-center gap-6 animate-pulse">
                <div className="w-14 h-14 bg-zinc-50 rounded-2xl" />
                <div className="flex-1 space-y-3">
                  <div className="h-4 bg-zinc-50 rounded w-1/4" />
                  <div className="h-3 bg-zinc-50 rounded w-1/2" />
                </div>
                <div className="w-32 h-10 bg-zinc-50 rounded-xl" />
              </div>
            ))}
          </div>
        ) : filteredCompetitors.length === 0 ? (
          <div className="py-32 text-center space-y-6">
            <div className="w-20 h-20 bg-zinc-50 rounded-full flex items-center justify-center mx-auto">
              <ShieldAlert size={40} className="text-zinc-200" />
            </div>
            <div className="max-w-xs mx-auto">
              <p className="text-zinc-400 font-bold italic mb-6">No competitors found. Add your first target to begin intelligence gathering.</p>
              <button onClick={() => setIsModalOpen(true)} className="text-xs font-black uppercase tracking-widest text-black hover:underline flex items-center gap-2 mx-auto">
                Add First Target <ArrowUpRight size={14} />
              </button>
            </div>
          </div>
        ) : viewMode === 'table' ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-zinc-50/50 border-b border-zinc-100">
                  <th className="px-8 py-5 text-[10px] font-black uppercase tracking-[0.2em] text-zinc-400">Target Entity</th>
                  <th className="px-8 py-5 text-[10px] font-black uppercase tracking-[0.2em] text-zinc-400">Intelligence Source</th>
                  <th className="px-8 py-5 text-[10px] font-black uppercase tracking-[0.2em] text-zinc-400">Threat Matrix</th>
                  <th className="px-8 py-5 text-[10px] font-black uppercase tracking-[0.2em] text-zinc-400">Last Recon</th>
                  <th className="px-8 py-5 text-[10px] font-black uppercase tracking-[0.2em] text-zinc-400 text-right">Operations</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100">
                {filteredCompetitors.map((comp) => (
                  <tr key={comp.id} className="hover:bg-zinc-50/50 transition-all group">
                    <td className="px-8 py-6">
                      <div className="flex items-center gap-4">
                        <div className="w-12 h-12 rounded-2xl bg-zinc-100 flex items-center justify-center font-black text-zinc-400 group-hover:bg-black group-hover:text-white transition-all shadow-inner italic text-lg">
                          {comp.name[0]}
                        </div>
                        <div>
                          <span className="font-black text-sm uppercase tracking-tight italic block mb-0.5">{comp.name}</span>
                          <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest">ID: {comp.id.substring(0, 8)}</span>
                        </div>
                      </div>
                    </td>
                    <td className="px-8 py-6">
                      <div className="flex items-center gap-2 text-zinc-500 text-xs font-bold hover:text-black transition-colors cursor-pointer">
                        <Globe size={14} className="text-zinc-300" />
                        {comp.website.replace(/^https?:\/\//, '')}
                      </div>
                    </td>
                    <td className="px-8 py-6">
                      <span className={cn(
                        "px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-widest inline-flex items-center gap-1.5",
                        comp.threatLevel === 'High' ? "bg-rose-50 text-rose-600" : 
                        comp.threatLevel === 'Medium' ? "bg-yellow-50 text-yellow-600" : "bg-emerald-50 text-emerald-600"
                      )}>
                        <div className={cn(
                          "w-1.5 h-1.5 rounded-full",
                          comp.threatLevel === 'High' ? "bg-rose-500 animate-pulse" : 
                          comp.threatLevel === 'Medium' ? "bg-yellow-500" : "bg-emerald-500"
                        )} />
                        {comp.threatLevel}
                      </span>
                    </td>
                    <td className="px-8 py-6">
                      <div className="flex flex-col">
                        <span className="text-[11px] font-bold text-zinc-600">
                          {comp.lastScannedAt?.toDate().toLocaleDateString() || 'NEVER'}
                        </span>
                        <span className="text-[9px] font-bold text-zinc-300 uppercase tracking-widest">
                          {comp.lastScannedAt?.toDate().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) || 'PENDING'}
                        </span>
                      </div>
                    </td>
                    <td className="px-8 py-6 text-right">
                      <div className="flex items-center justify-end gap-3 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button 
                          disabled={scanningId === comp.id}
                          onClick={() => handleScan(comp)}
                          className={cn(
                            "flex items-center gap-2 px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all",
                            scanningId === comp.id 
                              ? "bg-zinc-100 text-zinc-400 cursor-not-allowed" 
                              : "bg-black text-white hover:bg-zinc-800 shadow-xl shadow-black/10"
                          )}
                        >
                          {scanningId === comp.id ? (
                            <Loader2 className="animate-spin" size={12} />
                          ) : (
                            <Zap size={12} className="text-yellow-400" />
                          )}
                          {scanningId === comp.id ? 'Scanning' : 'Recon'}
                        </button>
                        <button className="p-2.5 hover:bg-zinc-100 rounded-xl text-zinc-400 hover:text-black transition-all border border-transparent hover:border-zinc-200">
                          <MoreVertical size={18} />
                        </button>
                        <button 
                          onClick={() => handleDelete(comp.id)}
                          className="p-2.5 hover:bg-rose-50 rounded-xl text-zinc-300 hover:text-rose-600 transition-all border border-transparent hover:border-rose-100"
                        >
                          <Trash2 size={18} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="p-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {filteredCompetitors.map((comp) => (
              <motion.div 
                key={comp.id}
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="bg-white p-8 rounded-[2.5rem] border border-zinc-200 hover:border-black transition-all hover:shadow-2xl hover:shadow-black/5 group relative overflow-hidden"
              >
                <div className="absolute top-0 right-0 p-8 opacity-5 pointer-events-none group-hover:scale-110 transition-transform duration-700">
                  <ShieldAlert size={100} />
                </div>
                
                <div className="flex items-start justify-between mb-8 relative z-10">
                  <div className="w-16 h-16 rounded-2xl bg-zinc-50 flex items-center justify-center font-black text-zinc-300 group-hover:bg-black group-hover:text-white transition-all italic text-2xl shadow-inner">
                    {comp.name[0]}
                  </div>
                  <span className={cn(
                    "px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-widest inline-flex items-center gap-1.5",
                    comp.threatLevel === 'High' ? "bg-rose-50 text-rose-600" : 
                    comp.threatLevel === 'Medium' ? "bg-yellow-50 text-yellow-600" : "bg-emerald-50 text-emerald-600"
                  )}>
                    {comp.threatLevel}
                  </span>
                </div>

                <div className="space-y-1 mb-8 relative z-10">
                  <h4 className="text-xl font-black uppercase tracking-tight italic leading-none">{comp.name}</h4>
                  <div className="flex items-center gap-2 text-zinc-400 text-xs font-bold hover:text-black transition-colors cursor-pointer">
                    <Globe size={12} />
                    {comp.website.replace(/^https?:\/\//, '')}
                  </div>
                </div>

                <div className="flex items-center justify-between pt-8 border-t border-zinc-100 relative z-10">
                  <div className="flex flex-col">
                    <span className="text-[10px] font-black uppercase tracking-widest text-zinc-300 mb-1">Last Recon</span>
                    <span className="text-xs font-bold text-zinc-600">{comp.lastScannedAt?.toDate().toLocaleDateString() || 'NEVER'}</span>
                  </div>
                  <button 
                    disabled={scanningId === comp.id}
                    onClick={() => handleScan(comp)}
                    className={cn(
                      "p-3 rounded-2xl transition-all",
                      scanningId === comp.id 
                        ? "bg-zinc-100 text-zinc-400" 
                        : "bg-black text-white hover:bg-zinc-800 shadow-xl shadow-black/10"
                    )}
                  >
                    {scanningId === comp.id ? (
                      <Loader2 className="animate-spin" size={20} />
                    ) : (
                      <Zap size={20} className="text-yellow-400" />
                    )}
                  </button>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>

      {/* Add Competitor Modal */}
      <AnimatePresence>
        {isModalOpen && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-6">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsModalOpen(false)}
              className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="relative bg-white w-full max-w-lg rounded-[3rem] shadow-2xl overflow-hidden"
            >
              <div className="p-8 border-b border-zinc-100 flex items-center justify-between bg-zinc-50/50">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-black flex items-center justify-center rounded-2xl">
                    <Plus className="text-yellow-400" size={24} />
                  </div>
                  <div>
                    <h3 className="text-2xl font-black uppercase tracking-tight italic leading-none mb-1">Add Target</h3>
                    <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest">Initialize Intelligence Mission</span>
                  </div>
                </div>
                <button 
                  onClick={() => setIsModalOpen(false)} 
                  className="p-3 hover:bg-zinc-100 rounded-full transition-colors"
                >
                  <X size={24} className="text-zinc-400" />
                </button>
              </div>

              <form onSubmit={handleAddCompetitor} className="p-10 space-y-8">
                <div className="space-y-3">
                  <label className="text-[10px] font-black uppercase tracking-[0.2em] text-zinc-400 ml-1">Entity Name</label>
                  <input 
                    required
                    type="text" 
                    value={newName}
                    onChange={(e) => setNewName(e.target.value)}
                    placeholder="e.g. EcoStore Intelligence"
                    className="w-full px-6 py-4 bg-zinc-50 border border-zinc-200 rounded-2xl text-sm font-bold outline-none focus:ring-4 focus:ring-black/5 transition-all shadow-inner"
                  />
                </div>
                
                <div className="space-y-3">
                  <label className="text-[10px] font-black uppercase tracking-[0.2em] text-zinc-400 ml-1">Intelligence Source (URL)</label>
                  <div className="relative">
                    <Globe className="absolute left-5 top-1/2 -translate-y-1/2 text-zinc-300" size={18} />
                    <input 
                      required
                      type="url" 
                      value={newWebsite}
                      onChange={(e) => setNewWebsite(e.target.value)}
                      placeholder="https://competitor.com"
                      className="w-full pl-14 pr-6 py-4 bg-zinc-50 border border-zinc-200 rounded-2xl text-sm font-bold outline-none focus:ring-4 focus:ring-black/5 transition-all shadow-inner"
                    />
                  </div>
                </div>

                <div className="space-y-3">
                  <label className="text-[10px] font-black uppercase tracking-[0.2em] text-zinc-400 ml-1">Threat Matrix Level</label>
                  <div className="grid grid-cols-3 gap-3">
                    {['Low', 'Medium', 'High'].map((level) => (
                      <button
                        key={level}
                        type="button"
                        onClick={() => setNewThreat(level)}
                        className={cn(
                          "py-4 rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all border-2",
                          newThreat === level 
                            ? "bg-black text-white border-black shadow-xl shadow-black/20" 
                            : "bg-white text-zinc-400 border-zinc-100 hover:border-zinc-200"
                        )}
                      >
                        {level}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="pt-4">
                  <button 
                    disabled={submitting}
                    type="submit"
                    className="w-full py-5 bg-black text-white rounded-2xl font-black uppercase tracking-[0.2em] text-xs hover:bg-zinc-800 transition-all shadow-2xl shadow-black/20 flex items-center justify-center gap-3 disabled:opacity-50"
                  >
                    {submitting ? (
                      <Loader2 className="animate-spin" size={20} />
                    ) : (
                      <>
                        <Zap size={18} className="text-yellow-400" />
                        Deploy Intelligence Agent
                      </>
                    )}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Scan Modal */}
      <AnimatePresence>
        {isScanModalOpen && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-6">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsScanModalOpen(false)}
              className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="relative bg-white w-full max-w-xl rounded-[3rem] shadow-2xl overflow-hidden"
            >
              <div className="p-8 border-b border-zinc-100 flex items-center justify-between bg-zinc-50/50">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-black flex items-center justify-center rounded-2xl">
                    <Zap className="text-yellow-400" size={24} />
                  </div>
                  <div>
                    <h3 className="text-2xl font-black uppercase tracking-tight italic leading-none mb-1">Intelligence Recon</h3>
                    <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest">Execute AI Orchestration</span>
                  </div>
                </div>
                <button 
                  onClick={() => setIsScanModalOpen(false)} 
                  className="p-3 hover:bg-zinc-100 rounded-full transition-colors"
                >
                  <X size={24} className="text-zinc-400" />
                </button>
              </div>

              <div className="p-2 bg-zinc-100/50 mx-8 mt-8 rounded-2xl flex items-center gap-1">
                <button 
                  onClick={() => setScanTab('existing')}
                  className={cn(
                    "flex-1 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all",
                    scanTab === 'existing' ? "bg-white text-black shadow-sm" : "text-zinc-400 hover:text-zinc-600"
                  )}
                >
                  Select Target
                </button>
                <button 
                  onClick={() => setScanTab('new')}
                  className={cn(
                    "flex-1 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all",
                    scanTab === 'new' ? "bg-white text-black shadow-sm" : "text-zinc-400 hover:text-zinc-600"
                  )}
                >
                  Scan New URL
                </button>
              </div>

              <div className="p-8">
                {scanTab === 'existing' ? (
                  <div className="space-y-6">
                    <div className="space-y-3">
                      <label className="text-[10px] font-black uppercase tracking-[0.2em] text-zinc-400 ml-1">Choose Intelligence Target</label>
                      <div className="grid grid-cols-1 gap-2 max-h-[300px] overflow-y-auto pr-2 custom-scrollbar">
                        {competitors.map(comp => (
                          <button
                            key={comp.id}
                            onClick={() => setSelectedCompForScan(comp.id)}
                            className={cn(
                              "w-full p-4 rounded-2xl border-2 flex items-center justify-between transition-all group",
                              selectedCompForScan === comp.id 
                                ? "border-black bg-zinc-50" 
                                : "border-zinc-100 hover:border-zinc-200 bg-white"
                            )}
                          >
                            <div className="flex items-center gap-4">
                              <div className={cn(
                                "w-10 h-10 rounded-xl flex items-center justify-center font-black text-sm italic transition-colors",
                                selectedCompForScan === comp.id ? "bg-black text-white" : "bg-zinc-100 text-zinc-400"
                              )}>
                                {comp.name[0]}
                              </div>
                              <div className="text-left">
                                <p className="text-xs font-black uppercase tracking-tight italic">{comp.name}</p>
                                <p className="text-[10px] text-zinc-400 font-bold">{comp.website.replace(/^https?:\/\//, '')}</p>
                              </div>
                            </div>
                            {selectedCompForScan === comp.id && (
                              <div className="w-6 h-6 bg-black rounded-full flex items-center justify-center">
                                <Plus size={14} className="text-white" />
                              </div>
                            )}
                          </button>
                        ))}
                      </div>
                    </div>

                    <button 
                      disabled={!selectedCompForScan || scanningId !== null}
                      onClick={() => {
                        const comp = competitors.find(c => c.id === selectedCompForScan);
                        if (comp) handleScan(comp);
                      }}
                      className="w-full py-5 bg-black text-white rounded-2xl font-black uppercase tracking-[0.2em] text-xs hover:bg-zinc-800 transition-all shadow-2xl shadow-black/20 flex items-center justify-center gap-3 disabled:opacity-50"
                    >
                      {scanningId ? (
                        <Loader2 className="animate-spin" size={20} />
                      ) : (
                        <>
                          <Zap size={18} className="text-yellow-400" />
                          Initialize Recon Mission
                        </>
                      )}
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleNewScan} className="space-y-6">
                    <div className="space-y-3">
                      <label className="text-[10px] font-black uppercase tracking-[0.2em] text-zinc-400 ml-1">Target Intelligence URL</label>
                      <div className="relative">
                        <Globe className="absolute left-5 top-1/2 -translate-y-1/2 text-zinc-300" size={18} />
                        <input 
                          required
                          type="url" 
                          value={scanUrl}
                          onChange={(e) => setScanUrl(e.target.value)}
                          placeholder="https://competitor-to-analyze.com"
                          className="w-full pl-14 pr-6 py-4 bg-zinc-50 border border-zinc-200 rounded-2xl text-sm font-bold outline-none focus:ring-4 focus:ring-black/5 transition-all shadow-inner"
                        />
                      </div>
                      <p className="text-[10px] text-zinc-400 font-medium italic ml-1">
                        AI agents will perform a deep scan of this URL without adding it to your permanent target list.
                      </p>
                    </div>

                    <button 
                      disabled={!scanUrl || submitting}
                      type="submit"
                      className="w-full py-5 bg-black text-white rounded-2xl font-black uppercase tracking-[0.2em] text-xs hover:bg-zinc-800 transition-all shadow-2xl shadow-black/20 flex items-center justify-center gap-3 disabled:opacity-50"
                    >
                      {submitting ? (
                        <Loader2 className="animate-spin" size={20} />
                      ) : (
                        <>
                          <Activity size={18} className="text-emerald-400" />
                          Execute Quick Analysis
                        </>
                      )}
                    </button>
                  </form>
                )}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}

function cn(...inputs: any[]) {
  return inputs.filter(Boolean).join(' ');
}
