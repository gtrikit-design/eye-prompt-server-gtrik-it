// server.js
import express from "express";
import fetch from "node-fetch";
import dotenv from "dotenv";
dotenv.config();

const app = express();
app.use(express.json({ limit: "10mb" }));

const OPENAI_KEY = process.env.OPENAI_API_KEY;
const MODEL = process.env.OPENAI_MODEL || "gpt-4o-mini-vision";

async function downloadImageAsDataUri(url) {
  const res = await fetch(url);
  if (!res.ok) throw new Error("Failed to fetch image: " + res.status);
  const buf = await res.arrayBuffer();
  const b64 = Buffer.from(buf).toString("base64");
  const contentType = res.headers.get("content-type") || "image/jpeg";
  return `data:${contentType};base64,${b64}`;
}

app.post("/generate-prompt", async (req, res) => {
  try {
    const { imageUrl } = req.body;
    if (!imageUrl) return res.status(400).json({ error: "imageUrl required" });

    const dataUri = imageUrl.startsWith("data:") ? imageUrl : await downloadImageAsDataUri(imageUrl);

    const body = {
      model: MODEL,
      input: [
        {
          role: "user",
          content: [
            {
              type: "input_text",
              text:
                "You are an expert at reverse-engineering text-to-image prompts.\n" +
                "Given the image, write a single concise text-to-image prompt that could have produced it.\n" +
                "Include subject, style, lighting, mood, and color hints. Keep it under 30 words."
            },
            { type: "input_image", image_url: dataUri }
          ]
        }
      ]
    };

    const apiRes = await fetch("https://api.openai.com/v1/responses", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${OPENAI_KEY}`
      },
      body: JSON.stringify(body)
    });

    if (!apiRes.ok) {
      const txt = await apiRes.text();
      return res.status(502).json({ error: "OpenAI API error", details: txt });
    }

    const json = await apiRes.json();
    let promptText = null;

    try {
      if (json.output) {
        for (const item of json.output) {
          if (item.content && Array.isArray(item.content)) {
            for (const c of item.content) {
              if (c.type === "output_text" && c.text) {
                promptText = c.text;
                break;
              }
            }
          }
        }
      }
    } catch (e) {}

    if (!promptText)
      promptText = "⚠️ Unable to extract prompt properly.\nRaw output:\n" + JSON.stringify(json).slice(0, 1000);

    res.json({ prompt: promptText });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

app.get("/", (req, res) => {
  res.send("✅ Eye Prompt Generate API is running.");
});

const PORT = process.env.PORT || 8787;
app.listen(PORT, () => console.log(`🚀 Server running on http://localhost:${PORT}`));
