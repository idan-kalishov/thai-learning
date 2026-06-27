const GEMINI_URL =
  "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent";

export async function callGemini(
  apiKey: string,
  prompt: string,
): Promise<string> {
  if (!apiKey) throw new Error("NO_KEY");

  const res = await fetch(`${GEMINI_URL}?key=${apiKey}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }] }),
  });

  if (!res.ok) {
    const err = await res.json();
    throw new Error(err.error?.message ?? "API error");
  }

  const data = await res.json();
  return data.candidates?.[0]?.content?.parts?.[0]?.text ?? "";
}

export function buildSentencePrompt(
  wordList: string,
  selectedWords: string,
  userPrompt: string,
): string {
  return `You are a Thai language tutor helping a traveler learn Thai pronunciation.
The user writes Thai words in English phonetics (how they sound), not Thai script.

Their full word list:
${wordList}

${selectedWords ? `Words they want to use: ${selectedWords}` : ""}
${userPrompt ? `They want to say: "${userPrompt}"` : ""}

Build a natural Thai sentence using their phonetic style (use their pronunciations from the list where possible).
Format exactly like this — no extra text:
THAI (phonetic): [sentence in their style]
MEANING: [English translation]
TIP: [one short helpful note about tone or usage]`;
}

export function buildLookupPrompt(word: string): string {
  return `A traveler in Thailand wants to know how to pronounce "${word}" in Thai.
Write it as English phonetics — closest English letter approximation of how a Thai person says it.
Keep it simple and phonetic, like: sleep=noon, no=mai, where=tee-nai, delicious=aroy.
Format exactly like this — no extra text:
WORD: ${word}
THAI (phonetic): [phonetic spelling]
TONE: [very brief tone note]
EXAMPLE: [one short phonetic example sentence]`;
}
