/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, createContext, useContext } from 'react';
import Layout from './components/Layout';
import Dashboard from './components/Dashboard';
import Monitoring from './components/Monitoring';
import IntelligenceFeed from './components/IntelligenceFeed';
import StrategyAI from './components/StrategyAI';
import MarketingStudio from './components/MarketingStudio';
import Automations from './components/Automations';
import { motion, AnimatePresence } from 'motion/react';
import { auth, db } from './firebase';
import { onAuthStateChanged, signInWithPopup, GoogleAuthProvider, User } from 'firebase/auth';
import { doc, setDoc, getDoc } from 'firebase/firestore';

// Auth Context
interface AuthContextType {
  user: User | null;
  loading: boolean;
  signIn: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | null>(null);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
};

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('dashboard');

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (user) {
        // Ensure user document exists in Firestore
        const userRef = doc(db, 'users', user.uid);
        const userSnap = await getDoc(userRef);
        if (!userSnap.exists()) {
          await setDoc(userRef, {
            uid: user.uid,
            email: user.email,
            displayName: user.displayName,
            plan: 'free',
            createdAt: new Date().toISOString()
          });
        }
        setUser(user);
      } else {
        setUser(null);
      }
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  const signIn = async () => {
    const provider = new GoogleAuthProvider();
    try {
      await signInWithPopup(auth, provider);
    } catch (error) {
      console.error("Sign in error:", error);
    }
  };

  if (loading) {
    return (
      <div className="h-screen w-full flex items-center justify-center bg-zinc-50">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 border-4 border-black border-t-transparent rounded-full animate-spin" />
          <p className="text-sm font-bold tracking-widest uppercase text-zinc-400">Initializing War Room</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="h-screen w-full flex items-center justify-center bg-zinc-50 p-6">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="max-w-md w-full bg-white p-12 rounded-3xl shadow-2xl border border-zinc-200 text-center"
        >
          <div className="w-16 h-16 bg-black flex items-center justify-center rounded-2xl mx-auto mb-8 shadow-xl">
            <span className="text-white font-black text-2xl italic">W</span>
          </div>
          <h1 className="text-3xl font-black tracking-tighter uppercase italic mb-4">War Room AI</h1>
          <p className="text-zinc-500 mb-10 leading-relaxed">
            Autonomous competitive intelligence for the modern business. Monitor, predict, and conquer.
          </p>
          <button 
            onClick={signIn}
            className="w-full py-4 bg-black text-white rounded-2xl font-bold text-lg hover:bg-zinc-800 transition-all shadow-lg shadow-black/20 flex items-center justify-center gap-3"
          >
            <img src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/google.svg" className="w-6 h-6" alt="Google" />
            Sign in with Google
          </button>
        </motion.div>
      </div>
    );
  }

  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard':
        return <Dashboard />;
      case 'feed':
        return <IntelligenceFeed />;
      case 'competitors':
        return <Monitoring />;
      case 'market':
        return (
          <div className="flex flex-col items-center justify-center py-20 text-center space-y-4">
            <div className="w-16 h-16 bg-zinc-100 rounded-full flex items-center justify-center">
              <span className="text-zinc-400 font-black italic text-2xl">M</span>
            </div>
            <h3 className="text-xl font-black uppercase tracking-tight italic">Market Signals</h3>
            <p className="text-zinc-500 max-w-md">Real-time global market analysis and trend detection. Currently in beta.</p>
          </div>
        );
      case 'strategy':
        return <StrategyAI />;
      case 'marketing':
        return <MarketingStudio />;
      case 'reports':
        return (
          <div className="flex flex-col items-center justify-center py-20 text-center space-y-4">
            <div className="w-16 h-16 bg-zinc-100 rounded-full flex items-center justify-center">
              <span className="text-zinc-400 font-black italic text-2xl">R</span>
            </div>
            <h3 className="text-xl font-black uppercase tracking-tight italic">Intelligence Reports</h3>
            <p className="text-zinc-500 max-w-md">Comprehensive PDF and interactive reports. Coming soon.</p>
          </div>
        );
      case 'automations':
        return <Automations />;
      case 'knowledge':
        return (
          <div className="flex flex-col items-center justify-center py-20 text-center space-y-4">
            <div className="w-16 h-16 bg-zinc-100 rounded-full flex items-center justify-center">
              <span className="text-zinc-400 font-black italic text-2xl">K</span>
            </div>
            <h3 className="text-xl font-black uppercase tracking-tight italic">Knowledge Base</h3>
            <p className="text-zinc-500 max-w-md">Your private intelligence repository. Coming soon.</p>
          </div>
        );
      case 'settings':
        return (
          <div className="flex flex-col items-center justify-center py-20 text-center space-y-4">
            <div className="w-16 h-16 bg-zinc-100 rounded-full flex items-center justify-center">
              <span className="text-zinc-400 font-black italic text-2xl">S</span>
            </div>
            <h3 className="text-xl font-black uppercase tracking-tight italic">System Settings</h3>
            <p className="text-zinc-500 max-w-md">Configure your AI agents and brand voice. Coming soon.</p>
          </div>
        );
      default:
        return <Dashboard />;
    }
  };

  return (
    <AuthContext.Provider value={{ user, loading, signIn }}>
      <Layout activeTab={activeTab} setActiveTab={setActiveTab}>
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
          >
            {renderContent()}
          </motion.div>
        </AnimatePresence>
      </Layout>
    </AuthContext.Provider>
  );
}

