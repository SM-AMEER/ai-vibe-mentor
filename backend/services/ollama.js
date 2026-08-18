import { GoogleGenAI } from "@google/genai";

const OLLAMA_BASE_URL =
  process.env.OLLAMA_BASE_URL || "http://127.0.0.1:11434";

const OLLAMA_MODEL =
  process.env.OLLAMA_MODEL || "qwen2.5-coder:3b";

const AI_PROVIDER =
  process.env.AI_PROVIDER || "ollama";

const GEMINI_MODEL =
  process.env.GEMINI_MODEL || "gemini-2.5-flash";

/**
 * Ask Ollama locally.
 */
async function askOllama({
  systemPrompt,
  userPrompt,
  temperature = 0.3,
}) {
  const response = await fetch(
    `${OLLAMA_BASE_URL}/api/chat`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: OLLAMA_MODEL,
        stream: false,
        messages: [
          {
            role: "system",
            content: systemPrompt,
          },
          {
            role: "user",
            content: userPrompt,
          },
        ],
        options: {
          temperature,
        },
      }),
    }
  );

  if (!response.ok) {
    const text = await response.text();

    throw new Error(
      `Ollama request failed (${response.status}): ${text}`
    );
  }

  const data = await response.json();

  return data?.message?.content || "";
}

/**
 * Ask Gemini in production.
 */
async function askGemini({
  systemPrompt,
  userPrompt,
  temperature = 0.3,
}) {
  if (!process.env.GEMINI_API_KEY) {
    throw new Error(
      "GEMINI_API_KEY is not configured."
    );
  }

  const ai = new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY,
  });

  const response = await ai.models.generateContent({
    model: GEMINI_MODEL,
    contents: userPrompt,
    config: {
      systemInstruction: systemPrompt,
      temperature,
    },
  });

  return response?.text || "";
}

/**
 * Main AI function used by Planner, Learning,
 * Build, Debug and Quiz routes.
 */
export async function askAI({
  systemPrompt,
  userPrompt,
  temperature = 0.3,
}) {
  if (AI_PROVIDER === "gemini") {
    return askGemini({
      systemPrompt,
      userPrompt,
      temperature,
    });
  }

  return askOllama({
    systemPrompt,
    userPrompt,
    temperature,
  });
}