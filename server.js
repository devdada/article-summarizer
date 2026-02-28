import express from "express";
import axios from "axios";
import { JSDOM } from "jsdom";
import { Readability } from "@mozilla/readability";
import OpenAI from "openai";

const app = express();
app.use(express.json());

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

app.post("/summarize", async (req, res) => {
  try {
    const { url } = req.body;

    const html = await axios.get(url);
    const dom = new JSDOM(html.data);
    const reader = new Readability(dom.window.document);
    const article = reader.parse();

    const response = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [
        {
          role: "system",
          content:
            "Summarize for an institutional investor. Concise, sharp, actionable.",
        },
        {
          role: "user",
          content: article.textContent.slice(0, 15000),
        },
      ],
      temperature: 0.2,
    });

    res.json({ summary: response.choices[0].message.content });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Failed to summarize" });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
