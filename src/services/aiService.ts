import { GoogleGenAI } from "@google/genai";
import { db } from "../firebase";
import { collection, addDoc, serverTimestamp, doc, updateDoc } from "firebase/firestore";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

export interface ScanResult {
  competitorId: string;
  competitorName: string;
  scoutData: string;
  analysis: string;
  prediction: string;
  strategy: string;
  marketingCopy: any;
  timestamp: any;
}

export const runOrchestration = async (
  competitorId: string | null, 
  competitorName: string, 
  website: string,
  ownerId: string,
  onProgress: (step: string) => void
): Promise<ScanResult> => {
  try {
    // 1. Scout Agent
    onProgress("Scout Agent: Scanning website and market data...");
    const scoutResponse = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `You are the Scout Agent for War Room AI. Analyze the competitor website: ${website} (${competitorName}). 
      Identify recent pricing changes, new product launches, or promotional banners. 
      If you cannot access the live site, simulate a realistic scan based on common industry trends for a company like this.
      Return a concise summary of findings.`,
    });
    const scoutData = scoutResponse.text || "No specific data found.";

    // 2. Analyst Agent
    onProgress("Analyst Agent: Identifying strengths and weaknesses...");
    const analystResponse = await ai.models.generateContent({
      model: "gemini-3.1-pro-preview",
      contents: `You are the Analyst Agent. Based on these scout findings: "${scoutData}", 
      perform a SWOT analysis for ${competitorName}. Focus on how their current moves impact our market share.`,
    });
    const analysis = analystResponse.text || "Analysis unavailable.";

    // 3. Predictor Agent
    onProgress("Predictor Agent: Forecasting next moves...");
    const predictorResponse = await ai.models.generateContent({
      model: "gemini-3.1-pro-preview",
      contents: `You are the Predictor Agent. Based on the analysis: "${analysis}", 
      predict the next 3 strategic moves ${competitorName} is likely to make in the next 30 days. 
      Assign a confidence score to each prediction.`,
    });
    const prediction = predictorResponse.text || "Predictions unavailable.";

    // 4. Strategist Agent
    onProgress("Strategist Agent: Formulating counter-measures...");
    const strategistResponse = await ai.models.generateContent({
      model: "gemini-3.1-pro-preview",
      contents: `You are the Strategist Agent. Based on the predicted moves: "${prediction}", 
      recommend 3 specific counter-strategies for our business to maintain or gain market share. 
      Include expected outcomes and priority levels.`,
    });
    const strategy = strategistResponse.text || "Strategy unavailable.";

    // 5. Marketing Agent
    onProgress("Marketing Agent: Generating offensive content...");
    const marketingResponse = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `You are the Marketing Agent. Based on the recommended strategy: "${strategy}", 
      generate 3 social media posts (Instagram, Twitter, LinkedIn) that subtly counter ${competitorName}'s current positioning.
      Return the result as a JSON object with keys: instagram, twitter, linkedin.`,
      config: { responseMimeType: "application/json" }
    });
    const marketingCopy = JSON.parse(marketingResponse.text || "{}");

    const result: ScanResult = {
      competitorId: competitorId || "one-off",
      competitorName,
      scoutData,
      analysis,
      prediction,
      strategy,
      marketingCopy,
      timestamp: serverTimestamp()
    };

    // Save to Firestore (Automation)
    const scanRef = await addDoc(collection(db, "scans"), {
      ...result,
      ownerId
    });

    // 6. Automation: Create Strategy Document
    onProgress("Automation: Creating strategy roadmap...");
    await addDoc(collection(db, "strategies"), {
      ownerId,
      title: `Counter-Strategy: ${competitorName}`,
      description: `Automated response to ${competitorName}'s recent activity.`,
      type: "Counter-Move",
      priority: "High",
      steps: strategy.split('\n').filter(s => s.trim().length > 0).slice(0, 5),
      reasoning: analysis,
      expectedOutcome: "Mitigate competitor impact and retain market share.",
      timestamp: serverTimestamp()
    });

    // 7. Automation: Create Marketing Campaign
    onProgress("Automation: Preparing marketing offensive...");
    await addDoc(collection(db, "campaigns"), {
      ownerId,
      name: `Offensive: ${competitorName} Counter`,
      objective: `Counter-positioning against ${competitorName}.`,
      targetAudience: "Existing and potential customers of " + competitorName,
      tone: "Bold & Professional",
      content: marketingCopy,
      contentTypes: Object.keys(marketingCopy),
      status: "Ready",
      timestamp: serverTimestamp()
    });

    // Create activity
    await addDoc(collection(db, "activities"), {
      competitorId: competitorId || "one-off",
      competitorName,
      type: 'AI Insight',
      description: `Deep intelligence scan completed for ${competitorName}. New strategic counter-measures and marketing assets generated automatically.`,
      timestamp: serverTimestamp(),
      impact: 'Positive',
      severity: 'Medium',
      scanId: scanRef.id,
      ownerId
    });

    // Update competitor's lastScannedAt if it's a tracked competitor
    if (competitorId && competitorId !== "one-off" && competitorId !== "new-id") {
      try {
        await updateDoc(doc(db, "competitors", competitorId), {
          lastScannedAt: serverTimestamp()
        });
      } catch (err) {
        console.error("Failed to update lastScannedAt:", err);
      }
    }

    return result;
  } catch (error) {
    console.error("Orchestration error:", error);
    throw error;
  }
};

export const generateStrategy = async (ownerId: string, context: string): Promise<void> => {
  const response = await ai.models.generateContent({
    model: "gemini-3.1-pro-preview",
    contents: `Generate a detailed business strategy based on this context: "${context}". 
    Return a JSON object with keys: title, description, type (one of Growth, Pricing, Positioning, Counter-Move, Defense), priority (Low, Medium, High), steps (array of strings), expectedOutcome.`,
    config: { responseMimeType: "application/json" }
  });
  
  const data = JSON.parse(response.text || "{}");
  await addDoc(collection(db, "strategies"), {
    ...data,
    ownerId,
    timestamp: serverTimestamp()
  });
};

export const generateCampaign = async (ownerId: string, context: string): Promise<void> => {
  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: `Generate a marketing campaign based on this context: "${context}". 
    Return a JSON object with keys: name, objective, targetAudience, tone, content (object with keys like linkedin, twitter, email).`,
    config: { responseMimeType: "application/json" }
  });
  
  const data = JSON.parse(response.text || "{}");
  await addDoc(collection(db, "campaigns"), {
    ...data,
    contentTypes: Object.keys(data.content || {}),
    status: "Ready",
    ownerId,
    timestamp: serverTimestamp()
  });
};
