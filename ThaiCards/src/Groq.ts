// groq.ts - Complete working file with Cloudflare Worker proxy

// Use your Cloudflare Worker URL instead of direct Groq API
const GROQ_API_URL = "https://rough-smoke-afee.xuptre.workers.dev/";

// Llama 3.3 70B is incredibly fast and highly capable for language tasks
const MODEL_NAME = "llama-3.3-70b-versatile";

/**
 * Call Groq API through Cloudflare Worker proxy
 * The API key is now stored securely on Cloudflare, not in the app
 */
export async function callGroq(
  apiKey: string, // Keep for compatibility but it's not used anymore
  prompt: string,
): Promise<string> {
  // We still check for apiKey for backward compatibility
  if (!apiKey) {
    console.warn(
      "API key not provided, but it's handled by the Cloudflare worker",
    );
  }

  try {
    const res = await fetch(GROQ_API_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        // No Authorization header needed - the worker handles it!
      },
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
MEANING: [English translation]
TIP: [one short helpful note about tone or usage]`;
}

/**
 * Build prompt for word lookup
 */
export function buildLookupPrompt(word: string): string {
  const rules = `THAI TO ENGLISH HEARING‑BASED PHONETIC SPELLING RULES
THAI TO ENGLISH HEARING‑BASED PHONETIC SPELLING RULES
=====================================================
Follow these rules strictly. Write EXACTLY what an English speaker would HEAR, using only English letters.
This is NOT academic transliteration – it's a survival tool for a traveler.

───── GENERAL PRINCIPLES ─────
1. Write long vowels with DOUBLE LETTERS (aa, ee, oo, etc.).
2. Write short vowels with SINGLE letters (a, i, u, etc.).
3. Tones are NOT written in the phonetic spelling. Add tone help only in the TIP section.
4. Ignore Thai script irregularities – only the sound matters.
5. If a sound doesn’t exist in English, use the CLOSEST English approximation (e.g. ง → "ng").
6. End every phonetic word with a consonant letter ONLY if you clearly hear that sound. Many Thai final sounds are barely released or turn into other sounds.

───── CONSONANTS (INITIAL POSITION) ─────
- ก → "g" (unaspirated, sounds like a soft 'g' as in "give")
- ข, ค, ฆ → "k" (aspirated, like 'k' in "kite")
- ง → "ng" (like 'ng' in "sing", but can start a word; write it as "ng")
- จ → "j" (like 'j' in "jar", unaspirated)
- ฉ, ช, ฌ → "ch" (like 'ch' in "chop")
- ซ, ส, ศ, ษ → "s" (like 's' in "sand")
- ญ, ย → "y" (like 'y' in "yes")
- ด, ฎ → "d" (unaspirated, like 'd' in "do")
- ต, ฏ → "dt" or "d" (unaspirated; "dt" is safer to show it's not 't', e.g. "dtam" for ตำ)
- ฐ, ฑ, ฒ, ถ, ท, ธ → "t" (aspirated, like 't' in "time")
- ณ, น → "n"
- บ → "b" (unaspirated, like 'b' in "boy")
- ป → "bp" or "b" (unaspirated; "bp" shows it's not a full 'p', e.g. "bpai" for ไป)
- ผ, พ, ภ → "p" (aspirated, like 'p' in "pie")
- ฝ, ฟ → "f"
- ม → "m"
- ร → "r" (lightly rolled or tapped, but write as "r"; in some accents it sounds like "l" – choose "r" when clear)
- ล, ฬ → "l"
- ว → "w"
- ห, ฮ → "h"
- อ (as initial) → silent, don't write anything.

Clusters: When two consonants appear together (e.g. กล, ปล, ตร, ปร) write both, even if they’re tricky for English speakers. For example:
- กลัว → "glua" (not "gloo-a")
- ปลา → "bplaa" or "bpaa" if the 'l' is barely heard
- ตรวจ → "dtruat" (retain the 'r')
If a cluster is impossible in English, simplify to the closest sounds that preserve the number of syllables.

───── CONSONANTS (FINAL POSITION) ─────
Thai final consonants are often unreleased or change sound. Transcribe what you actually HEAR:

- Final ก, ข, ค, ฆ → "k" (unreleased, like a quick stop)
- Final จ, ช, ญ, ฎ, ฏ, ฐ, ฑ, ฒ, ด, ต, ถ, ท, ธ, ศ, ษ, ส → "t" (all become a unreleased 't' sound)
- Final บ, ป, พ, ฟ, ภ → "p" (unreleased)
- Final ง → "ng" (always heard, e.g. "nang")
- Final น, ณ, ญ, ร, ล, ฬ → "n"  (THIS IS CRUCIAL: final ร and ล both sound like 'n' to English ears. Never write final 'r' or 'l' as a consonant unless it's part of the next syllable.)
- Final ม → "m"
- Final ย → sounds like "y" off-glide, part of the vowel; usually written as "i" (e.g. มากมาย → "maak maai")
- Final ว → sounds like "w" off-glide; write as "o" or "u" depending on vowel (e.g. ข้าว → "kaao", ไม่ → "mai")
- Final อ (rare) → usually silent, part of vowel.

───── VOWELS ─────
Represent vowel length and quality with English letters:

Short vowels (single letter or short digraph):
- อะ → "a" (like 'u' in "cup")
- อิ → "i" (like 'i' in "bit")
- อึ → "eu" (like 'i' in "sir" but unrounded; English lacks this – "eu" is the best approximation)
- อุ → "u" (like 'oo' in "foot")
- เอะ → "eh" (like 'e' in "bet")
- แอะ → "aeh" (like 'a' in "cat" but shorter)
- โอะ → "oh" (like 'o' in "hot")
- เอาะ → "aw" (like 'aw' in "saw" but short)
- เออะ → "uh" (like 'a' in "about")

Long vowels (double letter):
- อา → "aa" (like 'a' in "father")
- อี → "ee" (like 'ee' in "see")
- อือ → "eue" (long version of "eu"; write "eue")
- อู → "oo" (like 'oo' in "too")
- เอ → "ay" (like 'ay' in "say", but pure; often written as "ay")
- แอ → "aae" (like 'a' in "cat" but longer; write "aae")
- โอ → "oh" or "o" (long 'o' as in "go", but without the 'w' off-glide; write "oh")
- ออ → "aw" (like 'aw' in "saw" but longer; write "aw")
- เออ → "er" (like 'er' in "her" without the 'r' sound; write "er")

Diphthongs (combinations):
- เอีย → "ia" (ee-a)  — example: เสีย → "sia"
- เอือ → "uea" (eue-a) — example: เกลือ → "gluea"
- อัว → "ua" (oo-a)  — example: ตัว → "dtua"
- อำ → "am" (like 'um' in "sum")
- ใอ, ไอ → "ai" (like 'ai' in "Thai")
- เอา → "ao" (like 'ow' in "now" but without the 'w' at the end; write "ao")
- อาย → "aai" (long a + i)
- ออย → "awy" (aw + y) — example: น้อย → "nawy" or "noi" (simplified as "noi" is acceptable)
- เอย → "oei" or "er-ee" — often just "ee" in rapid speech; use simplest that sounds right.

Special vowel combinations with final consonants:
- When a word ends with a short vowel and a stop final, the vowel sounds even shorter; do not add extra letters. E.g. รัก → "rak", not "raak".
- For อ็ (shortening mark) follow the short vowel rule.

───── SPECIAL SOUND CHANGES ─────
- Silent ห and อ: When ห or อ leads a consonant, they change the tone but are not pronounced. Don't write them.
- ร after another consonant: if not clearly heard, it can become silent or sound like an 'n' at the end of a syllable. At the start of a word, always write 'r'.  Example: กรุงเทพ → "groong tayp" (the ร is heard).  แต่: จริง → "jing" (the ร becomes 'n' because it's a final sound? No, จริง has initial จ + ร = "jr"? Actually it's pronounced "jing" – ร is silent. Rule: ร in initial clusters sometimes vanishes, especially after จ, ซ, ส, ศ. Apply this:  จริง → "jing", สระ → "sa" not "sra", ศรี → "si", etc.)
- Initial ทร → "s" (e.g. ทราบ → "saap")
- Initial บร, ปร, ตร, กร: often the 'r' is pronounced. But if a native speaker would drop it, you may write both or a simplified version. Prefer the most common tourist phrasebook spelling.

───── SYLLABLE STRESS AND SOUND MERGERS ─────
- All syllables have roughly equal stress. Do not reduce vowels to schwa unless it's clearly a very unstressed syllable.
- When two words combine, sometimes sounds merge (e.g. น้ำแข็ง → "nam kaeng", not "nam khaeng" because initial ข after a syllable softens? No, still "kaeng". Just be consistent.)
- If you hear a glottal stop between syllables (common in short vowels), you may insert a dash or nothing. Do not use the apostrophe. Example: สะอาด → "sa-aat".

───── EXAMPLES (apply to everything) ─────
sleep (นอน)       → "nawn"         (final ร → n)
eat (กิน)         → "gin"          (initial ก = g)
delicious (อร่อย)  → "a-roy"        (อ silent, ร initial, ย final → y off-glide = "oy")
where (ที่ไหน)     → "tee nai"      (final ่ = falling tone, not written)
no (ไม่)          → "mai"
yes (ใช่)         → "chai"         (ใ = ai)
water (น้ำ)       → "naam"         (long vowel)
person (คน)       → "kon"          (final ร → n)
to go (ไป)        → "bpai" or "pai"
come (มา)         → "maa"
beautiful (สวย)   → "suay"         (ว as 'uay')
love (รัก)        → "rak"          (short vowel, final ก = k)
white (ขาว)       → "kaao"         (ข aspirated = k, าว = aao)
eat already (กินแล้ว) → "gin laaeo" (แล้ว = "laaeo": ล initial, แ = aae, ว = o, falling tone omitted)
`;

  return `${rules}

A traveler in Thailand wants to know how to pronounce "${word}" in Thai.
Using the rules above, write the pronunciation as hearing‑based English phonetics.
Format exactly like this — no extra text:
WORD: ${word}
THAI (phonetic): [phonetic spelling]`;
}
