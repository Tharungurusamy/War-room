/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type AgentRole = 'Scout' | 'Analyst' | 'Predictor' | 'Strategist' | 'Marketing';

export interface Competitor {
  id: string;
  name: string;
  website: string;
  socials: {
    twitter?: string;
    instagram?: string;
    linkedin?: string;
  };
  lastScannedAt: any;
  threatLevel: 'Low' | 'Medium' | 'High' | 'Critical';
  ownerId: string;
}

export interface Activity {
  id: string;
  competitorId: string;
  competitorName: string;
  type: 'Price Change' | 'Promotion' | 'Product Launch' | 'Social Post' | 'Ad Campaign' | 'Market Trend' | 'AI Insight' | 'New Product';
  description: string;
  timestamp: any;
  impact: 'Positive' | 'Neutral' | 'Negative';
  severity: 'Low' | 'Medium' | 'High';
}

export interface MarketSignal {
  id: string;
  title: string;
  description: string;
  confidence: number;
  trend: 'Up' | 'Down' | 'Stable';
  category: 'Pricing' | 'Consumer Sentiment' | 'New Entrant' | 'Regulation' | 'Technology' | 'Economic';
  timestamp: any;
}

export interface StrategyAI {
  id: string;
  type: 'Growth' | 'Pricing' | 'Positioning' | 'Counter-Move' | 'Defense';
  title: string;
  description: string;
  steps: string[];
  reasoning: string;
  priority: 'Low' | 'Medium' | 'High';
  expectedOutcome: string;
  timestamp: any;
  ownerId?: string;
}

export interface MarketingCampaign {
  id: string;
  name: string;
  objective: string;
  targetAudience: string;
  tone: string;
  content: {
    linkedin?: string;
    twitter?: string;
    blog?: string;
    email?: string;
    adCopy?: string;
    landingPage?: string;
  };
  contentTypes?: string[];
  status: 'Draft' | 'Scheduled' | 'Published' | 'Ready';
  timestamp: any;
  ownerId?: string;
}

export interface DashboardState {
  competitors: Competitor[];
  activities: Activity[];
  marketSignals: MarketSignal[];
  strategies: StrategyAI[];
  campaigns: MarketingCampaign[];
  threatLevel: number; // 0-100
}

export interface AutomationRule {
  id: string;
  name: string;
  trigger: 'New Competitor' | 'Price Change' | 'Scan Complete' | 'Market Trend';
  action: 'Generate Strategy' | 'Create Campaign' | 'Notify Admin';
  status: 'Active' | 'Paused';
  lastRun?: any;
  ownerId: string;
}
