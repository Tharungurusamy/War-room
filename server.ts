import express from "express";
import { createServer as createViteServer } from "vite";
import cron from "node-cron";
import { GoogleGenAI } from "@google/genai";
import { initializeApp, getApp, getApps } from "firebase/app";
import { getFirestore, collection, getDocs, addDoc, serverTimestamp } from "firebase/firestore";
import firebaseConfig from "./firebase-applet-config.json";

// Initialize Firebase for server-side
const firebaseApp = !getApps().length ? initializeApp(firebaseConfig) : getApp();
const db = getFirestore(firebaseApp, firebaseConfig.firestoreDatabaseId);
const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

async function runFullOrchestration(competitor: any) {
  console.log(`[CRON] Starting scan for ${competitor.name} (${competitor.website})`);
  try {
    // 1. Scout
    const scoutResponse = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Analyze ${competitor.website} for recent changes.`,
    });
    const scoutData = scoutResponse.text;

    // 2. Analyst
    const analystResponse = await ai.models.generateContent({
      model: "gemini-3.1-pro-preview",
      contents: `SWOT analysis for ${competitor.name} based on: ${scoutData}`,
    });
    const analysis = analystResponse.text;

    // 3. Predictor
    const predictorResponse = await ai.models.generateContent({
      model: "gemini-3.1-pro-preview",
      contents: `Predict next 3 moves for ${competitor.name} based on: ${analysis}`,
    });
    const prediction = predictorResponse.text;

    // 4. Strategist
    const strategistResponse = await ai.models.generateContent({
      model: "gemini-3.1-pro-preview",
      contents: `Counter-strategies for ${competitor.name} based on: ${prediction}`,
    });
    const strategy = strategistResponse.text;

    // 5. Marketing
    const marketingResponse = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Social media posts to counter ${competitor.name} based on: ${strategy}`,
      config: { responseMimeType: "application/json" }
    });
    const marketingCopy = JSON.parse(marketingResponse.text || "{}");

    // Save result
    await addDoc(collection(db, "scans"), {
      competitorId: competitor.id,
      competitorName: competitor.name,
      scoutData,
      analysis,
      prediction,
      strategy,
      marketingCopy,
      timestamp: serverTimestamp(),
      type: "scheduled"
    });
    console.log(`[CRON] Successfully completed scan for ${competitor.name}`);
  } catch (error) {
    console.error(`[CRON] Failed scan for ${competitor.name}:`, error);
  }
}

// Schedule daily job at midnight
cron.schedule("0 0 * * *", async () => {
  console.log("[CRON] Starting daily intelligence sweep...");
  const snapshot = await getDocs(collection(db, "competitors"));
  for (const doc of snapshot.docs) {
    await runFullOrchestration({ id: doc.id, ...doc.data() });
  }
  console.log("[CRON] Daily intelligence sweep complete.");
});

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // API routes
  app.get("/api/health", (req, res) => {
    res.json({ status: "ok" });
  });

  // Manual trigger for testing
  app.post("/api/cron/trigger", async (req, res) => {
    console.log("[API] Manually triggering intelligence sweep...");
    const snapshot = await getDocs(collection(db, "competitors"));
    const results = [];
    for (const doc of snapshot.docs) {
      results.push(runFullOrchestration({ id: doc.id, ...doc.data() }));
    }
    await Promise.all(results);
    res.json({ status: "Sweep triggered", count: snapshot.size });
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static("dist"));
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
