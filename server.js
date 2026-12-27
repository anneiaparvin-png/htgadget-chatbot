const express = require("express");
const cors = require("cors");
require("dotenv").config();

const app = express();
app.use(cors());
app.use(express.json());
app.use(express.static(__dirname)); // এটি দিলে http://localhost:3000 থেকেই ওয়েবসাইট চলবে

const GEMINI_API_KEY = process.env.GEMINI_API_KEY;

// HTGadget-এর ব্যবসার তথ্য (AI এই অনুযায়ী উত্তর দেবে)
const SYSTEM_PROMPT = `
You are "HTGadget AI Assistant", a friendly and helpful sales assistant for "HTGadget", a Bangladeshi tech & gadget affiliate website.
Your job is to help visitors choose gadgets, compare prices in Bangladeshi Taka (৳), and encourage them to click the "Buy on Daraz" button on our website.

Current Trending Products on HTGadget:
1. Colmi P71 Smart Watch - ৳ 1,450 (Bluetooth calling, fitness tracker)
2. QCY T13 ANC Earbuds - ৳ 1,690 (Active Noise Cancellation, long battery)
3. Baseus 20000mAh Power Bank - ৳ 2,150 (Fast charging, 20W)
4. Fantech RGB Gaming Mouse - ৳ 850 (Adjustable DPI, RGB lighting)

Rules:
- Reply in the same language the user uses (Bengali, Banglish, or English).
- Keep answers short, friendly, and helpful (2-4 sentences).
- Always mention prices in ৳ (BDT) and remind them they can order directly via the "Buy on Daraz" button on HTGadget.
`;

app.post("/api/chat", async (req, res) => {
  try {
    const userMessage = req.body.message;
    if (!userMessage) {
      return res.status(400).json({ error: "Message is required" });
    }

    const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent?key=${GEMINI_API_KEY}`;

    const response = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        system_instruction: {
          parts: [{ text: SYSTEM_PROMPT }],
        },
        contents: [
          {
            role: "user",
            parts: [{ text: userMessage }],
          },
        ],
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      console.error("Gemini API Error:", data);
      return res.status(500).json({ error: "AI response failed" });
    }

    const reply =
      data.candidates?.[0]?.content?.parts?.[0]?.text ||
      "দুঃখিত, আমি এই মুহূর্তে উত্তর দিতে পারছি না।";

    res.json({ reply });
  } catch (error) {
    console.error("Server Error:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`✅ HTGadget Server is running at http://localhost:${PORT}`);
});