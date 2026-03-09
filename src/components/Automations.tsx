import React, { useState, useEffect } from 'react';
import { 
  Cpu, 
  Plus, 
  Zap, 
  Target, 
  Bell, 
  Play, 
  Pause, 
  Trash2, 
  ArrowRight,
  ShieldAlert,
  Activity
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { db, auth } from '../firebase';
import { collection, query, where, onSnapshot, addDoc, deleteDoc, doc, updateDoc, serverTimestamp } from 'firebase/firestore';
import { AutomationRule } from '../types';

export default function Automations() {
  const [rules, setRules] = useState<AutomationRule[]>([]);
  const [loading, setLoading] = useState(true);
  const [isAdding, setIsAdding] = useState(false);
  
  const [newName, setNewName] = useState('');
  const [newTrigger, setNewTrigger] = useState<AutomationRule['trigger']>('Scan Complete');
  const [newAction, setNewAction] = useState<AutomationRule['action']>('Generate Strategy');

  useEffect(() => {
    if (!auth.currentUser) return;
    const q = query(collection(db, 'automations'), where('ownerId', '==', auth.currentUser.uid));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      setRules(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as AutomationRule)));
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  const handleCreateRule = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!auth.currentUser || !newName) return;

    try {
      await addDoc(collection(db, 'automations'), {
        name: newName,
        trigger: newTrigger,
        action: newAction,
        status: 'Active',
        ownerId: auth.currentUser.uid,
        createdAt: serverTimestamp()
      });
      setNewName('');
      setIsAdding(false);
    } catch (error) {
      console.error("Error creating rule:", error);
    }
  };

  const toggleStatus = async (rule: AutomationRule) => {
    try {
      await updateDoc(doc(db, 'automations', rule.id), {
        status: rule.status === 'Active' ? 'Paused' : 'Active'
      });
    } catch (error) {
      console.error("Error toggling status:", error);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Delete this automation rule?")) return;
    try {
      await deleteDoc(doc(db, 'automations', id));
    } catch (error) {
      console.error("Error deleting rule:", error);
    }
  };

  return (
    <div className="max-w-5xl mx-auto space-y-10 pb-24">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-8">
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <Cpu className="text-zinc-400" size={16} />
            <p className="text-zinc-400 text-[10px] font-black uppercase tracking-[0.4em]">Autonomous Operations</p>
          </div>
          <h2 className="text-5xl font-black tracking-tighter uppercase italic leading-none">AI Automations</h2>
        </div>
        
        <button 
          onClick={() => setIsAdding(true)}
          className="px-8 py-4 bg-black text-white rounded-2xl text-[10px] font-black uppercase tracking-widest hover:bg-zinc-800 transition-all shadow-2xl shadow-black/20 flex items-center gap-3"
        >
          <Plus size={16} className="text-yellow-400" />
          New Automation
        </button>
      </div>

      <div className="grid grid-cols-1 gap-6">
        <AnimatePresence mode="popLayout">
          {isAdding && (
            <motion.div
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="bg-white p-8 rounded-[2.5rem] border-2 border-black shadow-2xl"
            >
              <form onSubmit={handleCreateRule} className="space-y-8">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                  <div className="space-y-3">
                    <label className="text-[10px] font-black uppercase tracking-widest text-zinc-400">Rule Name</label>
                    <input 
                      type="text" 
                      value={newName}
                      onChange={(e) => setNewName(e.target.value)}
                      placeholder="e.g. Price Watcher"
                      className="w-full p-4 bg-zinc-50 border border-zinc-100 rounded-2xl text-xs font-bold outline-none focus:ring-2 focus:ring-black/5"
                      required
                    />
                  </div>
                  <div className="space-y-3">
                    <label className="text-[10px] font-black uppercase tracking-widest text-zinc-400">Trigger Event</label>
                    <select 
                      value={newTrigger}
                      onChange={(e) => setNewTrigger(e.target.value as any)}
                      className="w-full p-4 bg-zinc-50 border border-zinc-100 rounded-2xl text-xs font-bold outline-none"
                    >
                      <option>Scan Complete</option>
                      <option>New Competitor</option>
                      <option>Price Change</option>
                      <option>Market Trend</option>
                    </select>
                  </div>
                  <div className="space-y-3">
                    <label className="text-[10px] font-black uppercase tracking-widest text-zinc-400">AI Action</label>
                    <select 
                      value={newAction}
                      onChange={(e) => setNewAction(e.target.value as any)}
                      className="w-full p-4 bg-zinc-50 border border-zinc-100 rounded-2xl text-xs font-bold outline-none"
                    >
                      <option>Generate Strategy</option>
                      <option>Create Campaign</option>
                      <option>Notify Admin</option>
                    </select>
                  </div>
                </div>
                <div className="flex justify-end gap-4">
                  <button 
                    type="button"
                    onClick={() => setIsAdding(false)}
                    className="px-6 py-3 text-[10px] font-black uppercase tracking-widest text-zinc-400 hover:text-black"
                  >
                    Cancel
                  </button>
                  <button 
                    type="submit"
                    className="px-10 py-3 bg-black text-white rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-zinc-800"
                  >
                    Deploy Rule
                  </button>
                </div>
              </form>
            </motion.div>
          )}

          {rules.map((rule, idx) => (
            <motion.div
              key={rule.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.05 }}
              className={`bg-white p-8 rounded-[2.5rem] border border-zinc-200 flex flex-col md:flex-row items-center justify-between gap-8 group hover:border-black transition-all ${rule.status === 'Paused' ? 'opacity-60' : ''}`}
            >
              <div className="flex items-center gap-6 flex-1">
                <div className={`w-14 h-14 rounded-2xl flex items-center justify-center ${rule.status === 'Active' ? 'bg-black text-white' : 'bg-zinc-100 text-zinc-400'}`}>
                  {rule.action === 'Generate Strategy' ? <Zap size={24} /> : rule.action === 'Create Campaign' ? <Target size={24} /> : <Bell size={24} />}
                </div>
                <div>
                  <h4 className="text-lg font-black uppercase tracking-tight italic leading-none mb-2">{rule.name}</h4>
                  <div className="flex items-center gap-3">
                    <span className="text-[9px] font-black uppercase tracking-widest text-zinc-400">Trigger:</span>
                    <span className="text-[9px] font-bold text-zinc-600 bg-zinc-100 px-2 py-0.5 rounded-full">{rule.trigger}</span>
                    <ArrowRight size={10} className="text-zinc-300" />
                    <span className="text-[9px] font-black uppercase tracking-widest text-zinc-400">Action:</span>
                    <span className="text-[9px] font-bold text-zinc-600 bg-zinc-100 px-2 py-0.5 rounded-full">{rule.action}</span>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-4">
                <div className="text-right hidden md:block mr-4">
                  <p className="text-[9px] font-black uppercase tracking-widest text-zinc-300">Last Execution</p>
                  <p className="text-[10px] font-bold text-zinc-500">{rule.lastRun ? rule.lastRun.toDate().toLocaleString() : 'Never'}</p>
                </div>
                <button 
                  onClick={() => toggleStatus(rule)}
                  className={`p-3 rounded-xl transition-all ${rule.status === 'Active' ? 'bg-zinc-100 text-zinc-600 hover:bg-zinc-200' : 'bg-emerald-50 text-emerald-600 hover:bg-emerald-100'}`}
                >
                  {rule.status === 'Active' ? <Pause size={18} /> : <Play size={18} />}
                </button>
                <button 
                  onClick={() => handleDelete(rule.id)}
                  className="p-3 bg-zinc-50 text-zinc-300 hover:text-rose-600 hover:bg-rose-50 rounded-xl transition-all"
                >
                  <Trash2 size={18} />
                </button>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>

        {!loading && rules.length === 0 && !isAdding && (
          <div className="py-32 text-center space-y-8 bg-white rounded-[4rem] border-2 border-zinc-100 border-dashed">
            <div className="w-24 h-24 bg-zinc-50 rounded-full flex items-center justify-center mx-auto shadow-inner">
              <Cpu size={48} className="text-zinc-200" />
            </div>
            <div className="space-y-2">
              <p className="text-zinc-400 font-black uppercase tracking-widest text-xs">No Automations Deployed</p>
              <p className="text-zinc-300 font-bold italic text-sm">Deploy autonomous agents to monitor and respond to market movements 24/7.</p>
              <button 
                onClick={() => setIsAdding(true)}
                className="text-[10px] font-black uppercase tracking-widest text-black mt-6 hover:underline flex items-center gap-2 mx-auto"
              >
                Create First Automation Rule <ArrowRight size={12} />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Automation Insights */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        <div className="bg-white p-8 rounded-[2.5rem] border border-zinc-200 shadow-sm space-y-6">
          <div className="flex items-center gap-3 text-zinc-400">
            <Activity size={18} />
            <h4 className="text-[10px] font-black uppercase tracking-widest">Efficiency</h4>
          </div>
          <p className="text-3xl font-black italic">94.2%</p>
          <p className="text-xs text-zinc-500 font-medium leading-relaxed">AI agents are operating at peak efficiency across all deployed rules.</p>
        </div>
        <div className="bg-white p-8 rounded-[2.5rem] border border-zinc-200 shadow-sm space-y-6">
          <div className="flex items-center gap-3 text-zinc-400">
            <ShieldAlert size={18} />
            <h4 className="text-[10px] font-black uppercase tracking-widest">Threats Blocked</h4>
          </div>
          <p className="text-3xl font-black italic">12</p>
          <p className="text-xs text-zinc-500 font-medium leading-relaxed">Automated counter-strategies successfully mitigated 12 competitor moves this week.</p>
        </div>
        <div className="bg-white p-8 rounded-[2.5rem] border border-zinc-200 shadow-sm space-y-6">
          <div className="flex items-center gap-3 text-zinc-400">
            <Zap size={18} />
            <h4 className="text-[10px] font-black uppercase tracking-widest">Time Saved</h4>
          </div>
          <p className="text-3xl font-black italic">42h</p>
          <p className="text-xs text-zinc-500 font-medium leading-relaxed">Autonomous workflows saved approximately 42 hours of manual market research.</p>
        </div>
      </div>
    </div>
  );
}
