import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export async function runScoutAgent(competitorUrl: string) {
  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: `You are the Scout Agent for WAR ROOM AI. Scrape and monitor the following competitor URL: ${competitorUrl}. 
    Identify recent price changes, promotions, and product launches. 
    Return a JSON object with the findings.`,
    config: {
      responseMimeType: "application/json",
    }
  });
  return JSON.parse(response.text);
}

export async function runAnalystAgent(scoutData: any) {
  const response = await ai.models.generateContent({
    model: "gemini-3.1-pro-preview",
    contents: `You are the Analyst Agent for WAR ROOM AI. Analyze the following competitor data: ${JSON.stringify(scoutData)}.
    Identify strengths, weaknesses, and market positioning. 
    Return a detailed analysis in JSON format.`,
    config: {
      responseMimeType: "application/json",
    }
  });
  return JSON.parse(response.text);
}

export async function runPredictorAgent(analysis: any) {
  const response = await ai.models.generateContent({
    model: "gemini-3.1-pro-preview",
    contents: `You are the Predictor Agent for WAR ROOM AI. Based on this analysis: ${JSON.stringify(analysis)}, 
    predict the competitor's next moves (pricing, campaigns, product launches).
    Return predictions with confidence scores in JSON format.`,
    config: {
      responseMimeType: "application/json",
    }
  });
  return JSON.parse(response.text);
}

export async function runStrategistAgent(predictions: any, businessContext: string) {
  const response = await ai.models.generateContent({
    model: "gemini-3.1-pro-preview",
    contents: `You are the Strategist Agent for WAR ROOM AI. Given these predictions: ${JSON.stringify(predictions)} 
    and the following business context: ${businessContext}, 
    generate actionable counter-strategies.
    Return a list of recommendations in JSON format.`,
    config: {
      responseMimeType: "application/json",
    }
  });
  return JSON.parse(response.text);
}

export async function runMarketingAgent(strategy: any) {
  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: `You are the Marketing Agent for WAR ROOM AI. Based on this strategy: ${JSON.stringify(strategy)}, 
    create ready-to-publish marketing content (social posts, ad copy).
    Return content for multiple platforms in JSON format.`,
    config: {
      responseMimeType: "application/json",
    }
  });
  return JSON.parse(response.text);
}
