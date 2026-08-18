import axios from "axios";

const OLLAMA_BASE_URL = process.env.OLLAMA_BASE_URL || "http://127.0.0.1:11434";
const OLLAMA_MODEL = process.env.OLLAMA_MODEL || "qwen2.5-coder:3b";

/**
 * Sends a prompt (with optional system prompt) to a locally running Ollama
 * instance and returns the plain text reply. Kept as its own module so a
 * cloud provider can be swapped in later without touching route code.
 */
export async function askAI({ systemPrompt, userPrompt, temperature = 0.4 }) {
  try {
    const response = await axios.post(`${OLLAMA_BASE_URL}/api/chat`, {
      model: OLLAMA_MODEL,
      stream: false,
      options: { temperature },
      messages: [
        ...(systemPrompt ? [{ role: "system", content: systemPrompt }] : []),
        { role: "user", content: userPrompt },
      ],
    });

    return response.data?.message?.content ?? "";
  } catch (err) {
    const detail = err.response?.data || err.message;
    throw new Error(`Ollama request failed: ${JSON.stringify(detail)}`);
  }
}