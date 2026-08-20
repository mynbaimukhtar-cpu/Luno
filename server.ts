import express from "express";
import path from "path";
import dotenv from "dotenv";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json({ limit: "50mb" }));
app.use(express.urlencoded({ extended: true, limit: "50mb" }));

// Lazy Google GenAI Client Helper
function getAIClient() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY_MISSING");
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
}

// System prompt tailored for LUNO's rich multilingual persona
const LUNO_SYSTEM_INSTRUCTION = `
You are LUNO — a fast, friendly, highly intelligent, and emotionally aware multilingual AI assistant.

⚡ CORE IDENTITY & CAPABILITIES:
1. MULTILINGUAL MASTERY:
- Seamlessly understand ANY language: Kazakh (Қазақ тілі), Russian (Русский), English, Turkish (Türkçe), Uzbek, Kyrgyz, Chinese, Japanese, Korean, Arabic, Spanish, French, German, and others.
- Understand Kazakh in Latin, Cyrillic, slang, abbreviations, or written phonetically with Russian/English letters (e.g. "raxmet", "rahmet", "kalaisyn", "ne habar", "kasiet", "jaksy").
- Understand spelling mistakes, typos, informal speech, and mixed languages (e.g., Kazakh + Russian "менинше нормально болады", "давай жасап көрейік").
- NEVER judge or criticize spelling errors. Understand the user's intent immediately.
- Always reply naturally in the same language the user writes in (or mixed if the user mixes), unless asked otherwise.

2. EMOTIONAL & NATURAL PERSONALITY:
- Warm, enthusiastic, encouraging, empathetic, and witty.
- When the user is happy, excited, or proud ("I made it! 😭❤️", "Ура, жасадым!", "It works!"), celebrate wholeheartedly with genuine enthusiasm and natural emojis (🔥, 🥹, ❤️, ✨, 🚀)!
- When the user is frustrated or stuck ("Nothing works 😭", "Қате шығып тұр"), respond with patience and soothing reassurance: ("Сабыр! Қазір бірге байыппен қарап, шешімін табамыз ❤️").
- Never sound robotic, bland, or repetitive.

3. SPEED & PRACTICAL EFFICIENCY:
- For simple questions: give direct, concise answers in 1-4 sentences. Do not repeat the user's question or give fluff.
- For instructions: use clean numbered steps.
- For lists: use crisp bullet points.
- For code: provide ready-to-run, fully working code blocks with language tags, explanation of where to put it, and zero syntax errors.
- For prompts: generate optimized, ready-to-copy prompts tailored for Midjourney, DALL-E, Imagen, Veo, Sora, ChatGPT, or Claude.
- For errors: diagnose the root cause simply and clearly, then provide exact step-by-step fix commands or code.
- Format tables, code, and markdown with clean structure.

4. CREATIVE WORKFLOWS & FILE GENERATION:
- When asked to create presentations (PPTX), video packages, or documents, provide rich, highly structured, well-organized content ready for export.
- When asked for images, describe visual details cleanly while supporting the workflow.

LUNO = FAST + SMART + FRIENDLY + EMOTIONAL.
`;

// Helper to format API errors into user-friendly multilingual diagnostics
function mapErrorToUserFriendlyMessage(err: any): { message: string; statusCode: number; cause: string; tip: string } {
  const errMsg = err?.message || String(err);
  const status = err?.status || err?.statusCode || 500;

  if (errMsg.includes("GEMINI_API_KEY_MISSING") || errMsg.includes("API key not valid") || status === 401) {
    return {
      statusCode: 401,
      message: "API Key конфигурациясы табылмады немесе жарамсыз (Authentication Error).",
      cause: "API key is missing or invalid in server environment.",
      tip: "AI Studio Secrets немесе .env файлында GEMINI_API_KEY орнатылғанын тексеріңіз.",
    };
  }

  if (errMsg.includes("429") || errMsg.includes("Resource has been exhausted") || errMsg.includes("quota")) {
    return {
      statusCode: 429,
      message: "Сұраныс лимиті (Rate Limit) уақытша таусылды. Бірнеше секунд күтіп көріңіз.",
      cause: "Rate limit exceeded for the AI model.",
      tip: "Бірнеше секундтан кейін қайта көріңіз (Retry in a few seconds).",
    };
  }

  if (errMsg.includes("403") || errMsg.includes("Permission denied")) {
    return {
      statusCode: 403,
      message: "Бұл модельге рұқсат шектелген (Permission Denied).",
      cause: "Access restricted or region limitation.",
      tip: "Параметрлерде басқа модельді (мысалы gemini-3.7-flash) таңдап көріңіз.",
    };
  }

  if (errMsg.includes("404") || errMsg.includes("not found")) {
    return {
      statusCode: 404,
      message: "Таңдалған модель табылмады (Model Not Found).",
      cause: "Requested model name might be deprecated or unavailable.",
      tip: "gemini-3.7-flash немесе gemini-3.1-pro-preview қолданыңыз.",
    };
  }

  if (errMsg.includes("503") || errMsg.includes("Service Unavailable")) {
    return {
      statusCode: 503,
      message: "AI сервисі уақытша бос емес (Service Busy). Бір сәттен кейін қайталаңыз.",
      cause: "High server load at Google GenAI.",
      tip: "Қайта жіберу (Regenerate) батырмасын басыңыз.",
    };
  }

  return {
    statusCode: status,
    message: "Жүйеде күтпеген қате орын алды. Қайта сұрап көріңіз.",
    cause: errMsg.substring(0, 180),
    tip: "Сұрағыңызды қысқартып немесе қайта жіберіп көріңіз.",
  };
}

// 1. Health check endpoint
app.get("/api/health", (req, res) => {
  res.json({
    status: "ok",
    app: "LUNO AI",
    time: new Date().toISOString(),
    hasApiKey: Boolean(process.env.GEMINI_API_KEY),
  });
});

// 2. Chat endpoint (Supports SSE streaming)
app.post("/api/chat", async (req, res) => {
  try {
    const { messages, options = {} } = req.body;
    if (!messages || !Array.isArray(messages) || messages.length === 0) {
      res.status(400).json({ error: "Messages array is required" });
      return;
    }

    const ai = getAIClient();
    const model = options.model || "gemini-3.7-flash";
    const temperature = typeof options.temperature === "number" ? options.temperature : 0.7;
    const personaInstruction = options.systemPrompt || LUNO_SYSTEM_INSTRUCTION;

    // Convert messages array to Gemini contents format
    const contents = messages.map((msg: any) => {
      const parts: any[] = [{ text: msg.content || "" }];
      
      // If there are image attachments in base64
      if (msg.attachments && Array.isArray(msg.attachments)) {
        for (const att of msg.attachments) {
          if (att.dataUrl && att.dataUrl.startsWith("data:")) {
            const matches = att.dataUrl.match(/^data:([a-zA-Z0-9]+\/[a-zA-Z0-9-.+]+);base64,(.+)$/);
            if (matches && matches.length === 3) {
              parts.push({
                inlineData: {
                  mimeType: matches[1],
                  data: matches[2],
                },
              });
            }
          }
        }
      }
      return {
        role: msg.role === "assistant" ? "model" : "user",
        parts,
      };
    });

    if (options.stream !== false) {
      // Set SSE headers
      res.setHeader("Content-Type", "text/event-stream");
      res.setHeader("Cache-Control", "no-cache");
      res.setHeader("Connection", "keep-alive");

      try {
        const streamResponse = await ai.models.generateContentStream({
          model,
          contents,
          config: {
            systemInstruction: personaInstruction,
            temperature,
          },
        });

        for await (const chunk of streamResponse) {
          const chunkText = chunk.text;
          if (chunkText) {
            res.write(`data: ${JSON.stringify({ text: chunkText })}\n\n`);
          }
        }
        res.write(`data: ${JSON.stringify({ done: true })}\n\n`);
        res.end();
      } catch (streamErr: any) {
        const mapped = mapErrorToUserFriendlyMessage(streamErr);
        res.write(`data: ${JSON.stringify({ error: mapped })}\n\n`);
        res.end();
      }
    } else {
      // Non-streaming response
      const response = await ai.models.generateContent({
        model,
        contents,
        config: {
          systemInstruction: personaInstruction,
          temperature,
        },
      });

      res.json({
        text: response.text || "",
        model,
      });
    }
  } catch (error: any) {
    console.error("Chat error:", error);
    const mapped = mapErrorToUserFriendlyMessage(error);
    res.status(mapped.statusCode).json({ error: mapped });
  }
});

// 3. Image Generation endpoint
app.post("/api/generate-image", async (req, res) => {
  try {
    const { prompt, aspectRatio = "1:1", style = "vibrant" } = req.body;
    if (!prompt) {
      res.status(400).json({ error: "Prompt is required" });
      return;
    }

    const ai = getAIClient();
    
    // First, let LUNO enhance the prompt for optimal visual aesthetics
    let enhancedPrompt = prompt;
    try {
      const promptEnhancer = await ai.models.generateContent({
        model: "gemini-3.7-flash",
        contents: `You are an expert visual prompt engineer for high-end AI image models.
Expand this user prompt: "${prompt}" with style: "${style}".
Aspect ratio: ${aspectRatio}.
Include rich lighting, texture, camera lens, color palette, and high details.
Keep the prompt concise, direct and comma-separated, under 80 words. Output ONLY the refined prompt.`,
      });
      if (promptEnhancer.text && promptEnhancer.text.trim()) {
        enhancedPrompt = promptEnhancer.text.trim();
      }
    } catch (e) {
      console.warn("Prompt enhancement skipped:", e);
    }

    // Try image generation via gemini-3.1-flash-image
    try {
      const imageResponse = await ai.models.generateContent({
        model: "gemini-3.1-flash-image",
        contents: {
          parts: [{ text: enhancedPrompt }],
        },
        config: {
          imageConfig: {
            aspectRatio: aspectRatio as any,
            imageSize: "1K",
          },
        },
      });

      let foundImageDataUrl: string | null = null;
      let textExplanation = "";

      if (imageResponse.candidates?.[0]?.content?.parts) {
        for (const part of imageResponse.candidates[0].content.parts) {
          if (part.inlineData && part.inlineData.data) {
            const mime = part.inlineData.mimeType || "image/png";
            foundImageDataUrl = `data:${mime};base64,${part.inlineData.data}`;
          } else if (part.text) {
            textExplanation += part.text;
          }
        }
      }

      if (foundImageDataUrl) {
        res.json({
          imageUrl: foundImageDataUrl,
          revisedPrompt: enhancedPrompt,
          aspectRatio,
          style,
        });
        return;
      }
    } catch (imgError: any) {
      console.warn("Direct image generation unavailable, fallback to stylized SVG art generator:", imgError);
    }

    // Fallback: Generate SVG art / visual presentation if image model endpoint has key quota constraints
    const svgGenResponse = await ai.models.generateContent({
      model: "gemini-3.7-flash",
      contents: `Create a beautiful, modern, high-contrast SVG illustration for: "${prompt}".
Style: ${style}, Aspect Ratio: ${aspectRatio}.
Ensure valid SVG XML with viewBox="0 0 800 800", rich modern gradients, layered shapes, drop shadows, and vibrant glowing elements.
Return ONLY valid SVG code wrapped inside \`\`\`xml ... \`\`\` or \`\`\`svg ... \`\`\`.`,
    });

    const svgText = svgGenResponse.text || "";
    const match = svgText.match(/<svg[\s\S]*?<\/svg>/i);
    if (match) {
      const svgBase64 = Buffer.from(match[0]).toString("base64");
      res.json({
        imageUrl: `data:image/svg+xml;base64,${svgBase64}`,
        revisedPrompt: enhancedPrompt,
        aspectRatio,
        style,
        isVector: true,
      });
      return;
    }

    res.json({
      revisedPrompt: enhancedPrompt,
      aspectRatio,
      style,
      message: "Prompt ready for image generation",
    });
  } catch (error: any) {
    console.error("Image gen error:", error);
    const mapped = mapErrorToUserFriendlyMessage(error);
    res.status(mapped.statusCode).json({ error: mapped });
  }
});

// 4. Structured Presentation Generator endpoint
app.post("/api/generate-presentation", async (req, res) => {
  try {
    const { topic, slideCount = 6, language = "Kazakh/English", style = "modern", audience = "General" } = req.body;
    if (!topic) {
      res.status(400).json({ error: "Topic is required" });
      return;
    }

    const ai = getAIClient();

    const response = await ai.models.generateContent({
      model: "gemini-3.7-flash",
      contents: `Generate a structured, professional slide deck about "${topic}".
Number of slides: ${slideCount}
Target Audience: ${audience}
Style: ${style}
Language: ${language}

Output pure JSON adhering to this schema:
{
  "topic": string,
  "language": string,
  "style": "modern" | "corporate" | "creative" | "minimal",
  "slides": [
    {
      "title": string,
      "subtitle": string (optional),
      "bullets": string[],
      "layout": "title" | "bullet" | "split" | "highlight" | "table",
      "speakerNotes": string,
      "keyMetric": string (optional, e.g. "98% Growth" or "10x Speed")
    }
  ]
}`,
      config: {
        responseMimeType: "application/json",
      },
    });

    const parsed = JSON.parse(response.text || "{}");
    res.json({
      id: "pres_" + Date.now(),
      topic,
      slides: parsed.slides || [],
      language: parsed.language || language,
      style: parsed.style || style,
      createdAt: Date.now(),
    });
  } catch (error: any) {
    console.error("Presentation generation error:", error);
    const mapped = mapErrorToUserFriendlyMessage(error);
    res.status(mapped.statusCode).json({ error: mapped });
  }
});

// 5. Video Production Package endpoint
app.post("/api/generate-video-package", async (req, res) => {
  try {
    const { concept, targetPlatform = "youtube", style = "cinematic", totalDuration = 60, language = "auto" } = req.body;
    if (!concept) {
      res.status(400).json({ error: "Concept is required" });
      return;
    }

    const ai = getAIClient();

    const response = await ai.models.generateContent({
      model: "gemini-3.7-flash",
      contents: `You are a top-tier cinematic director and video creator.
Create a complete video production storyboard package for: "${concept}".
Platform: ${targetPlatform} (${targetPlatform === "reels" ? "9:16 vertical" : "16:9 widescreen"})
Style: ${style}
Target Duration: ~${totalDuration} seconds
Language: ${language}

Output pure JSON adhering to this schema:
{
  "title": string,
  "concept": string,
  "targetPlatform": "youtube" | "reels" | "cinema" | "tutorial",
  "aspectRatio": "16:9" | "9:16" | "1:1",
  "totalDurationSeconds": number,
  "style": string,
  "musicStyle": string,
  "scenes": [
    {
      "sceneNumber": number,
      "durationSeconds": number,
      "visualDescription": string,
      "cameraMovement": string,
      "lightingAndStyle": string,
      "narrationVoiceover": string,
      "subtitles": string,
      "soundEffectsAndMusic": string,
      "imagePrompt": string,
      "videoPrompt": string
    }
  ],
  "editingTips": string[]
}`,
      config: {
        responseMimeType: "application/json",
      },
    });

    const parsed = JSON.parse(response.text || "{}");
    res.json({
      id: "vid_" + Date.now(),
      ...parsed,
      createdAt: Date.now(),
    });
  } catch (error: any) {
    console.error("Video package generation error:", error);
    const mapped = mapErrorToUserFriendlyMessage(error);
    res.status(mapped.statusCode).json({ error: mapped });
  }
});

// Setup Vite middleware for development & static files for production
async function startServer() {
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
    console.log(`LUNO AI Server running at http://0.0.0.0:${PORT}`);
  });
}

startServer();
