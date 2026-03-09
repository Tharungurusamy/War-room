/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { 
  Zap, 
  Target, 
  ArrowRight, 
  CheckCircle2, 
  Clock,
  ShieldCheck,
  BarChart3
} from 'lucide-react';
import { motion } from 'motion/react';

const strategies = [
  {
    id: '1',
    title: 'Counter-Pricing for Organic Line',
    action: 'Implement 5% discount on "Premium Bundle"',
    reasoning: 'EcoStore dropped prices by 15%. A 5% cut combined with our superior quality messaging will retain 90% of at-risk customers.',
    priority: 'High',
    outcome: 'Retain $12k monthly revenue',
    status: 'Pending'
  },
  {
    id: '2',
    title: 'Social Media Blitz: Quality Focus',
    action: 'Launch 3-day Instagram campaign highlighting sourcing',
    reasoning: 'GreenLife is pushing volume. We should counter with "Quality over Quantity" narrative to differentiate.',
    priority: 'Medium',
    outcome: 'Increase brand sentiment by 15%',
    status: 'In Progress'
  },
  {
    id: '3',
    title: 'Loyalty Program Expansion',
    action: 'Double points for repeat organic purchases',
    reasoning: 'Competitors are targeting our top 10% customers. Increasing switching costs is vital.',
    priority: 'High',
    outcome: 'Reduce churn by 8%',
    status: 'Pending'
  }
];

export default function Strategy() {
  return (
    <div className="space-y-8">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          {strategies.map((strat, idx) => (
            <motion.div 
              key={strat.id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: idx * 0.1 }}
              className="bg-white p-8 rounded-2xl border border-zinc-200 shadow-sm hover:border-black transition-all group"
            >
              <div className="flex items-start justify-between mb-6">
                <div className="flex items-center gap-3">
                  <div className={cn(
                    "p-2 rounded-lg",
                    strat.priority === 'High' ? "bg-rose-50 text-rose-600" : "bg-zinc-50 text-zinc-600"
                  )}>
                    <Target size={20} />
                  </div>
                  <h3 className="text-lg font-bold">{strat.title}</h3>
                </div>
                <span className={cn(
                  "px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider",
                  strat.status === 'Pending' ? "bg-yellow-50 text-yellow-600" : "bg-emerald-50 text-emerald-600"
                )}>
                  {strat.status}
                </span>
              </div>

              <div className="space-y-4">
                <div className="p-4 bg-zinc-50 rounded-xl border border-zinc-100">
                  <p className="text-xs font-bold uppercase tracking-widest text-zinc-400 mb-2">Recommended Action</p>
                  <p className="text-sm font-semibold text-black">{strat.action}</p>
                </div>
                
                <div>
                  <p className="text-xs font-bold uppercase tracking-widest text-zinc-400 mb-2">Strategic Reasoning</p>
                  <p className="text-sm text-zinc-600 leading-relaxed">{strat.reasoning}</p>
                </div>

                <div className="flex items-center justify-between pt-4 border-t border-zinc-100">
                  <div className="flex items-center gap-4">
                    <div className="flex items-center gap-1.5 text-xs font-medium text-zinc-500">
                      <BarChart3 size={14} />
                      {strat.outcome}
                    </div>
                    <div className="flex items-center gap-1.5 text-xs font-medium text-zinc-500">
                      <Clock size={14} />
                      Est. 48h to impact
                    </div>
                  </div>
                  <button className="flex items-center gap-2 text-sm font-bold group-hover:translate-x-1 transition-transform">
                    Execute <ArrowRight size={16} />
                  </button>
                </div>
              </div>
            </motion.div>
          ))}
        </div>

        <div className="space-y-8">
          <div className="bg-black text-white p-8 rounded-2xl shadow-xl">
            <h3 className="text-xl font-bold mb-6 flex items-center gap-2">
              <Zap className="text-yellow-400" size={24} />
              Agent Insights
            </h3>
            <div className="space-y-6">
              <div className="flex gap-4">
                <div className="w-8 h-8 rounded-full bg-zinc-800 flex items-center justify-center flex-shrink-0">
                  <ShieldCheck size={16} className="text-emerald-400" />
                </div>
                <div>
                  <p className="text-sm font-bold mb-1">Market Stability</p>
                  <p className="text-xs text-zinc-400">Current volatility is low. Aggressive moves are recommended to capture share.</p>
                </div>
              </div>
              <div className="flex gap-4">
                <div className="w-8 h-8 rounded-full bg-zinc-800 flex items-center justify-center flex-shrink-0">
                  <CheckCircle2 size={16} className="text-blue-400" />
                </div>
                <div>
                  <p className="text-sm font-bold mb-1">Ad Spend Efficiency</p>
                  <p className="text-xs text-zinc-400">Competitors are overspending on broad keywords. Pivot to long-tail for 30% ROI boost.</p>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white p-8 rounded-2xl border border-zinc-200 shadow-sm">
            <h3 className="text-lg font-bold mb-4">Strategic Health</h3>
            <div className="space-y-4">
              <div className="h-2 w-full bg-zinc-100 rounded-full overflow-hidden">
                <div className="h-full w-[85%] bg-black" />
              </div>
              <div className="flex justify-between text-xs font-bold uppercase tracking-wider text-zinc-400">
                <span>Execution Rate</span>
                <span className="text-black">85%</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function cn(...inputs: any[]) {
  return inputs.filter(Boolean).join(' ');
}
