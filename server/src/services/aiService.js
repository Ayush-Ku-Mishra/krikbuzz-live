// models are tried in order; one that hits its limit is skipped for a while
const skipUntil = {};

const getModels = () => [
  process.env.GEMINI_MODEL,
  process.env.GEMINI_FALLBACK_MODEL || "gemini-3.1-flash-lite",
];

async function callModel(model, system, user, json) {
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`;

  const res = await fetch(url, {
    method: "POST",
    headers: {
      "x-goog-api-key": process.env.GEMINI_API_KEY,
      "Content-Type": "application/json",
    },
    signal: AbortSignal.timeout(8000),
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: system }] },
      contents: [{ role: "user", parts: [{ text: user }] }],
      generationConfig: {
        maxOutputTokens: 1000,
        ...(json && { responseMimeType: "application/json" }),
      },
    }),
  });

  if (!res.ok) {
    console.error(`Gemini ${model}:`, res.status, await res.text());
    throw Object.assign(new Error(`Gemini error ${res.status}`), {
      status: res.status,
    });
  }

  const data = await res.json();

  // Treat Gemini safety blocks as blocked content
  if (
    data.promptFeedback?.blockReason ||
    data.candidates?.[0]?.finishReason === "SAFETY"
  ) {
    throw Object.assign(new Error("Blocked by Gemini"), { blocked: true });
  }

  const text = data.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!text) throw new Error("Gemini returned no text");
  return text.trim();
}

export async function askAI(system, user, json = false) {
  let lastError = new Error("Gemini error 429");

  for (const model of getModels()) {
    if (Date.now() < skipUntil[model]) continue;

    try {
      return await callModel(model, system, user, json);
    } catch (error) {
      // only switch models for limits, missing models and server errors
      if (![404, 429, 500, 503].includes(error.status)) throw error;
      if (error.status === 429) skipUntil[model] = Date.now() + 10 * 60000;
      lastError = error;
    }
  }

  throw lastError;
}
