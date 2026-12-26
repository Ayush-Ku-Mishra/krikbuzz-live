export async function askAI(system, user, json = false) {
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${process.env.GEMINI_MODEL}:generateContent`;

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
    const details = await res.text();
    console.error("Gemini API response:", details);
    throw new Error(`Gemini error ${res.status}`);
  }

  const data = await res.json();

  // Treat Gemini safety blocks as blocked content
  if (
    data.promptFeedback?.blockReason ||
    data.candidates?.[0]?.finishReason === "SAFETY"
  ) {
    throw Object.assign(new Error("Blocked by Gemini"), {
      blocked: true,
    });
  }

  const text = data.candidates?.[0]?.content?.parts?.[0]?.text;

  if (!text) throw new Error("Gemini returned no text");

  return text.trim();
}
