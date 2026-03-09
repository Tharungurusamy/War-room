/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { 
  Instagram, 
  Twitter, 
  Linkedin, 
  Mail, 
  Copy, 
  Download, 
  Sparkles,
  Image as ImageIcon
} from 'lucide-react';
import { motion } from 'motion/react';

const content = [
  {
    id: '1',
    platform: 'Instagram',
    icon: Instagram,
    text: "Quality shouldn't be a compromise. While others cut corners, we double down on our organic sourcing. Discover the difference of true premium quality. #OrganicLiving #QualityFirst #EcoStoreCounter",
    imagePrompt: "A high-end, minimalist close-up of organic ingredients on a marble surface, soft morning light, 8k resolution.",
    color: "text-[#E4405F]"
  },
  {
    id: '2',
    platform: 'Twitter',
    icon: Twitter,
    text: "Don't be fooled by flash sales. Real value is in the longevity of the products you buy. Our Premium Line is built to last. #Sustainability #SlowFashion",
    imagePrompt: "A sleek, modern product shot with a dark background and dramatic lighting.",
    color: "text-[#1DA1F2]"
  },
  {
    id: '3',
    platform: 'LinkedIn',
    icon: Linkedin,
    text: "Strategic pivot: Why we're focusing on supply chain transparency in a race-to-the-bottom market. Read our latest whitepaper on why quality is the ultimate competitive advantage.",
    imagePrompt: "A professional business setting with a focus on a tablet showing a growth chart.",
    color: "text-[#0A66C2]"
  }
];

export default function Marketing() {
  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-emerald-50 text-emerald-600 rounded-lg">
            <Sparkles size={20} />
          </div>
          <div>
            <h3 className="text-lg font-bold">AI Content Generator</h3>
            <p className="text-sm text-zinc-500">Ready-to-publish campaigns based on current strategy</p>
          </div>
        </div>
        <button className="px-6 py-2.5 bg-black text-white rounded-xl font-bold text-sm hover:bg-zinc-800 transition-all">
          Generate New Campaign
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {content.map((item, idx) => (
          <motion.div 
            key={item.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: idx * 0.1 }}
            className="bg-white rounded-2xl border border-zinc-200 shadow-sm overflow-hidden flex flex-col"
          >
            <div className="p-6 border-b border-zinc-100 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <item.icon size={18} className={item.color} />
                <span className="font-bold text-sm">{item.platform} Post</span>
              </div>
              <div className="flex items-center gap-2">
                <button className="p-2 hover:bg-zinc-100 rounded-lg text-zinc-400 hover:text-black transition-colors">
                  <Copy size={16} />
                </button>
                <button className="p-2 hover:bg-zinc-100 rounded-lg text-zinc-400 hover:text-black transition-colors">
                  <Download size={16} />
                </button>
              </div>
            </div>
            
            <div className="p-8 flex-1">
              <p className="text-zinc-800 leading-relaxed font-medium">
                {item.text}
              </p>
            </div>

            <div className="p-6 bg-zinc-50 border-t border-zinc-100">
              <div className="flex items-center gap-2 mb-3">
                <ImageIcon size={14} className="text-zinc-400" />
                <span className="text-xs font-bold uppercase tracking-widest text-zinc-400">AI Image Prompt</span>
              </div>
              <p className="text-xs text-zinc-500 italic bg-white p-3 rounded-lg border border-zinc-200">
                "{item.imagePrompt}"
              </p>
            </div>
          </motion.div>
        ))}

        <div className="bg-zinc-900 text-white p-8 rounded-2xl flex flex-col justify-center items-center text-center border border-zinc-800">
          <div className="w-16 h-16 bg-zinc-800 rounded-full flex items-center justify-center mb-6">
            <Mail size={32} className="text-zinc-400" />
          </div>
          <h3 className="text-xl font-bold mb-2">Email Campaign</h3>
          <p className="text-zinc-400 text-sm mb-8 max-w-xs">
            Generate a full email sequence for your existing customers to counter competitor promotions.
          </p>
          <button className="px-8 py-3 bg-white text-black rounded-xl font-bold text-sm hover:bg-zinc-200 transition-colors">
            Draft Email Sequence
          </button>
        </div>
      </div>
    </div>
  );
}
