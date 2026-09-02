// groq.ts - Complete working file with Cloudflare Worker proxy

// Use your Cloudflare Worker URL instead of direct Groq API
const GROQ_API_URL = "https://rough-smoke-afee.xuptre.workers.dev/";

// Llama 3.3 70B is incredibly fast and highly capable for language tasks
const MODEL_NAME = "llama-3.3-70b-versatile";

/**
 * Call Groq API through Cloudflare Worker proxy
 */
export async function callGroq(
  apiKey: string,
  prompt: string,
): Promise<string> {
  if (!apiKey) {
    console.warn(
      "API key not provided, but it's handled by the Cloudflare worker",
    );
  }

  try {
    const res = await fetch(GROQ_API_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        model: MODEL_NAME,
        messages: [{ role: "user", content: prompt }],
      }),
    });

    if (!res.ok) {
      const errorData = await res.json();
      console.error("API Error:", errorData);
      throw new Error(
        errorData.error?.message || errorData.error || "API error",
      );
    }

    const data = await res.json();
    if (!data.choices?.[0]?.message?.content) {
      throw new Error("Unexpected response format from API");
    }

    return data.choices[0].message.content;
  } catch (error) {
    console.error("callGroq error:", error);
    throw error;
  }
}

/**
 * Build prompt for sentence generation
 */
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
THAI SCRIPT: [actual Thai characters for the sentence]
MEANING: [English translation]
TIP: [one short helpful note about tone or usage]`;
}

/**
 * Build prompt for word lookup
 */
export function buildLookupPrompt(word: string): string {
  const rules = `THAI TO ENGLISH HEARING‑BASED PHONETIC SPELLING RULES
=====================================================
Follow these rules strictly. Write EXACTLY what an English speaker would HEAR, using only English letters.
This is NOT academic transliteration – it's a survival tool for a traveler.

───── GENERAL PRINCIPLES ─────
1. Write long vowels with DOUBLE LETTERS (aa, ee, oo, etc.).
2. Write short vowels with SINGLE letters (a, i, u, etc.).
3. Tones are NOT written in the phonetic spelling. Add tone help only in the TIP section.
4. Ignore Thai script irregularities – only the sound matters.
5. If a sound doesn’t exist in English, use the CLOSEST English approximation (e.g. ง → "ng").
6. End every phonetic word with a consonant letter ONLY if you clearly hear that sound.

───── EXAMPLES (apply to everything) ─────
sleep (นอน)       → "nawn"         
eat (กิน)         → "gin"          
delicious (อร่อย)  → "a-roy"        
where (ที่ไหน)     → "tee nai"      
no (ไม่)          → "mai"
yes (ใช่)         → "chai"         
water (น้ำ)       → "naam"         
person (คน)       → "kon"          
to go (ไป)        → "bpai" 
come (มา)         → "maa"
beautiful (สวย)   → "suay"         
love (รัก)        → "rak"          
white (ขาว)       → "kaao"         
`;

  return `${rules}

A traveler in Thailand wants to know how to pronounce "${word}" in Thai.
Using the rules above, write the pronunciation as hearing‑based English phonetics.
Also provide the actual Thai script for Text-To-Speech engines.

Format exactly like this — no extra text:
WORD: ${word}
THAI SCRIPT: [actual Thai characters]
THAI (phonetic): [phonetic spelling]`;
}
