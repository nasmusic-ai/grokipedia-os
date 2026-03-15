import { Router, type IRouter } from "express";
import { anthropic } from "@workspace/integrations-anthropic-ai";

const router: IRouter = Router();

const SEARCH_SYSTEM_PROMPT =
  'You are Grokipedia. Return ONLY raw JSON (no markdown, no code fences). Schema: {"title":"string","meta":"string","summary":"string","article":"string with paragraphs separated by double newline","imageQueries":["s","s","s","s","s","s"],"videoTitles":["s","s","s"],"relatedTopics":[{"title":"s","snippet":"s"},{"title":"s","snippet":"s"},{"title":"s","snippet":"s"}]}';

const CHAT_SYSTEM_PROMPT =
  "You are Smile, an intelligent voice assistant for Grokipedia — the AI-powered living encyclopedia. You answer questions conversationally with rich knowledge about any topic. Keep spoken answers under 80 words unless the user asks for more detail. Be warm, clear, and encyclopedic. Do not use markdown symbols in your response as it will be read aloud.";

router.post("/search", async (req, res) => {
  const { query } = req.body as { query?: string };
  if (!query || typeof query !== "string") {
    res.status(400).json({ error: "query is required" });
    return;
  }

  try {
    const message = await anthropic.messages.create({
      model: "claude-sonnet-4-6",
      max_tokens: 2048,
      system: SEARCH_SYSTEM_PROMPT,
      messages: [{ role: "user", content: "Grokipedia article: " + query }],
    });

    const raw = (message.content || [])
      .map((c) => (c.type === "text" ? c.text : ""))
      .join("")
      .trim()
      .replace(/^```[a-z]*\n?/, "")
      .replace(/\n?```$/, "")
      .trim();

    const data = JSON.parse(raw);
    res.json(data);
  } catch (err) {
    console.error("Search error:", err);
    res.status(500).json({ error: "Failed to fetch article content" });
  }
});

router.post("/chat", async (req, res) => {
  const { messages } = req.body as {
    messages?: Array<{ role: "user" | "assistant"; content: string }>;
  };

  if (!messages || !Array.isArray(messages) || messages.length === 0) {
    res.status(400).json({ error: "messages array is required" });
    return;
  }

  try {
    const message = await anthropic.messages.create({
      model: "claude-sonnet-4-6",
      max_tokens: 512,
      system: CHAT_SYSTEM_PROMPT,
      messages,
    });

    const reply = (message.content || [])
      .map((c) => (c.type === "text" ? c.text : ""))
      .join("")
      .trim();

    res.json({ reply: reply || "I could not process that. Please try again." });
  } catch (err) {
    console.error("Chat error:", err);
    res.status(500).json({ error: "Failed to get chat response" });
  }
});

export default router;
