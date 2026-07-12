import express from "express";
import path from "path";
import dotenv from "dotenv";
import { GoogleGenAI } from "@google/genai";
import { createServer as createViteServer } from "vite";

// Load environment variables
dotenv.config();

async function startServer() {
  const app = express();
  const PORT = 3000;

  // Middleware for parsing json bodies
  app.use(express.json());

  // API endpoint for chatbot
  app.post("/api/chatbot", async (req, res) => {
    try {
      const { messages } = req.body;

      if (!messages || !Array.isArray(messages)) {
        return res.status(400).json({ error: "Invalid messages array in request body." });
      }

      const apiKey = process.env.GEMINI_API_KEY;

      // Handle missing API key gracefully
      if (!apiKey || apiKey === "MY_GEMINI_API_KEY" || apiKey.trim() === "") {
        console.warn("GEMINI_API_KEY is not configured. Falling back to concierge simulation mode.");
        
        // Simulating highly helpful response if key is missing
        const lastUserMessage = messages[messages.length - 1]?.parts?.[0]?.text || "hello";
        const query = lastUserMessage.toLowerCase();
        
        let reply = "Welcome to Lumina Studio! I am your concierge. ";
        if (query.includes("pricing") || query.includes("cost") || query.includes("price") || query.includes("rate")) {
          reply += "Our premium photography pricing tiers start from ₹15,000 ($200 USD) for portrait sessions and ₹75,000 ($1,000 USD) for wedding photography packages. Custom artisanal frames range from ₹950 to ₹3,500 depending on your selected sizing (8x10 to 24x36) and wood/metal finishes. How may I customize a service for you today?";
        } else if (query.includes("frame") || query.includes("wood") || query.includes("gold") || query.includes("silver") || query.includes("black")) {
          reply += "We offer five exquisite museum-grade custom frames: Classic Wood (warm mahogany), Modern Black (matte sleek profile), Elegant White (satin white), Luxury Gold (brushed gold leaf), and Minimal Silver (anodized aluminum). You can preview any of these dynamically with your own images in our Interactive Frame Visualizer!";
        } else if (query.includes("wedding") || query.includes("shoot") || query.includes("portrait")) {
          reply += "Our wedding and portrait experiences are captured with state-of-the-art medium format systems and bespoke lighting setups. We manage everything from raw conceptualization to final museum-grade delivery. Would you like me to guide you to our Contact Form to schedule a call?";
        } else {
          reply += "Lumina Studio is an elite photography and custom artisanal framing house based in Visakhapatnam, India. We serve a global clientele with cinematic photography and handcrafted custom preservation frames. How can I assist you with your project today?";
        }

        return res.json({ text: reply, simulated: true });
      }

      // Initialize Gemini API client lazily
      const ai = new GoogleGenAI({
        apiKey: apiKey,
        httpOptions: {
          headers: {
            "User-Agent": "aistudio-build",
          },
        },
      });

      const systemInstruction = `You are Lumina Studio's elite concierge chatbot. Lumina Studio is an ultra-premium, high-fidelity photography and custom artisanal framing house based in Visakhapatnam, India, serving a global clientele.
We have been capturing raw cinematic moments and handcrafting premium wood and metal preservation frames since 2012 ("Since 2012").

Tone & Style:
- Professional, warm, highly polished, sophisticated, and helpful.
- Speak like an elite concierge at a luxury studio.
- Use Indian Rupees (₹) for Indian clients and USD ($) for international clients where helpful.

Key Offerings & Info:
1. Photography services:
   - Wedding Photography: Premium tiers start from ₹75,000 ($1,000 USD). Including custom printed luxury photo books.
   - Pre-Wedding Shoots: Highly stylized cinematic shoots starting from ₹35,000 ($450 USD).
   - Portraits (Fine Art / Editorial): Starts from ₹15,000 ($200 USD).
   - Event Coverage: Editorial and documentary event coverage starting from ₹40,000 ($500 USD).
2. Custom Artisanal Framing:
   - We craft museum-grade, hand-preserved frames.
   - Styles:
     - Classic Wood: Warm, rich mahogany grain finish. Starts at ₹1,200 / $25.
     - Modern Black: Matte sleek, geometric modern profile. Starts at ₹950 / $20.
     - Elegant White: Satin white, pristine gallery look. Starts at ₹1,000 / $22.
     - Luxury Gold: Brushed gold leaf look, classic prestige. Starts at ₹1,800 / $38.
     - Minimal Silver: Anodized aluminum look, industrial sleek. Starts at ₹1,100 / $24.
   - Sizing ranges from 8x10 inches to 24x36 inches with premium double-matting borders.
3. Studio details:
   - Located in the coastal city of Visakhapatnam, Andhra Pradesh, India.
   - Working hours: 09:00 - 20:00, Monday to Sunday.
   - Phone: +91 9390285197
   - Always invite customers to try our 'Interactive Frame Visualizer' (hash link #visualizer) where they can drag-and-drop their own images, or fill out our callback scheduler on the 'Contact' page (#contact).

Keep your responses relatively concise, structured elegantly with bullet points if listing options, and maintain premium sophistication.`;

      // Format messages correctly for the SDK
      // The SDK expects contents in GenerateContentParameters:
      // contents: GenerateContentParameters['contents']
      const formattedContents = messages.map((msg: any) => ({
        role: msg.role === "assistant" ? "model" : "user",
        parts: [{ text: msg.parts[0].text }],
      }));

      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: formattedContents,
        config: {
          systemInstruction: systemInstruction,
          temperature: 0.7,
        },
      });

      return res.json({ text: response.text });
    } catch (error: any) {
      console.error("Chatbot API error:", error);
      return res.status(500).json({ error: error.message || "An error occurred during chat processing." });
    }
  });

  // Vite integration
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Lumina Studio server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error("Failed to start Lumina Studio server:", err);
});
