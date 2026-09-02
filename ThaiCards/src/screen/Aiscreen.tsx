import React, { useState } from "react";
import {
  ActivityIndicator,
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { callGroq, buildSentencePrompt, buildLookupPrompt } from "@/Groq";
import { saveWords, uid } from "../Storage";
import { C, shared } from "../Theme";
import { Word } from "../Types";

interface Props {
  words: Word[];
  apiKey: string;
  onWordsChange: (words: Word[]) => void;
}

export default function AIScreen({ words, apiKey, onWordsChange }: Props) {
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [sentencePrompt, setSentencePrompt] = useState("");
  const [sentenceResult, setSentenceResult] = useState("");
  const [sentenceLoading, setSentenceLoading] = useState(false);

  const [lookupText, setLookupText] = useState("");
  const [lookupResult, setLookupResult] = useState("");
  const [lookupLoading, setLookupLoading] = useState(false);

  const toggleChip = (id: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  };

  const handleBuildSentence = async () => {
    const chipWords = [...selectedIds]
      .map((id) => words.find((w) => w.id === id))
      .filter(Boolean)
      .map((w) => `${w!.word} (say: ${w!.pronun})`)
      .join(", ");

    if (!chipWords && !sentencePrompt.trim()) {
      Alert.alert("Pick some words or type what you want to say!");
      return;
    }
    if (!apiKey) {
      Alert.alert("No API key", "Add your API key in the Setup tab first!");
      return;
    }

    setSentenceLoading(true);
    setSentenceResult("");
    try {
      const wordList = words
        .map((w) => `- ${w.word} → "${w.pronun}"`)
        .join("\n");
      const prompt = buildSentencePrompt(wordList, chipWords, sentencePrompt);
      setSentenceResult(await callGroq(apiKey, prompt));
    } catch (e: any) {
      setSentenceResult("Error: " + e.message);
    }
    setSentenceLoading(false);
  };

  const handleLookup = async () => {
    if (!lookupText.trim()) return;
    if (!apiKey) {
      Alert.alert("No API key", "Add your API key in the Setup tab first!");
      return;
    }
    setLookupLoading(true);
    setLookupResult("");
    try {
      setLookupResult(
        await callGroq(apiKey, buildLookupPrompt(lookupText.trim())),
      );
    } catch (e: any) {
      setLookupResult("Error: " + e.message);
    }
    setLookupLoading(false);
  };

  const addLookupToCards = async () => {
    const lines = lookupResult.split("\n");
    const w = lines
      .find((l) => l.startsWith("WORD:"))
      ?.replace("WORD:", "")
      .trim();
    const ph = lines
      .find((l) => l.startsWith("THAI (phonetic):"))
      ?.replace("THAI (phonetic):", "")
      .trim();
    const script = lines
      .find((l) => l.startsWith("THAI SCRIPT:"))
      ?.replace("THAI SCRIPT:", "")
      .trim();
    if (!w || !ph) return;
    const updated = [
      ...words,
      {
        id: uid(),
        word: w,
        pronun: ph,
        thai: script || "",
        category: "general" as const,
        note: "from AI lookup",
      },
    ];
    onWordsChange(updated);
    await saveWords(updated);
    Alert.alert("Added!", `"${w}" → "${ph}" added to your cards.`);
  };

  return (
    <ScrollView
      style={{ flex: 1 }}
      contentContainerStyle={{ padding: 16, paddingBottom: 60 }}
      keyboardShouldPersistTaps="handled"
    >
      {/* ── Sentence builder ── */}
      <View style={shared.card}>
        <Text style={shared.cardTitle}>🤖 Build a Sentence</Text>
        <Text style={shared.cardDesc}>
          Tap words from your list, then hit Go. The AI builds a Thai sentence
          in your phonetic style.
        </Text>

        {/* Word chips */}
        <View style={s.chips}>
          {words.slice(0, 20).map((w) => (
            <TouchableOpacity
              key={w.id}
              style={[s.chip, selectedIds.has(w.id) && s.chipActive]}
              onPress={() => toggleChip(w.id)}
            >
              <Text
                style={[s.chipText, selectedIds.has(w.id) && s.chipTextActive]}
              >
                {w.word}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <Text style={shared.label}>Or describe what you want to say:</Text>
        <TextInput
          style={[shared.input, { marginBottom: 12 }]}
          value={sentencePrompt}
          onChangeText={setSentencePrompt}
          placeholder="e.g. I want to eat pad thai..."
          placeholderTextColor={C.dim}
        />

        <TouchableOpacity
          style={[shared.btn, { backgroundColor: C.gold }]}
          onPress={handleBuildSentence}
          disabled={sentenceLoading}
        >
          {sentenceLoading ? (
            <ActivityIndicator color="#0f0f1a" />
          ) : (
            <Text style={[shared.btnText, { color: "#0f0f1a" }]}>Go ✨</Text>
          )}
        </TouchableOpacity>

        {sentenceResult ? (
          <View style={s.result}>
            <Text style={s.resultText}>{sentenceResult}</Text>
          </View>
        ) : null}
      </View>

      {/* ── Word lookup ── */}
      <View style={shared.card}>
        <Text style={shared.cardTitle}>🔎 Look Up a Word</Text>
        <Text style={shared.cardDesc}>
          Type any English word and get how to say it in Thai, written in your
          phonetic style.
        </Text>

        <TextInput
          style={[shared.input, { marginBottom: 12 }]}
          value={lookupText}
          onChangeText={setLookupText}
          placeholder="e.g. motorcycle, beautiful..."
          placeholderTextColor={C.dim}
        />

        <TouchableOpacity
          style={[shared.btn, { backgroundColor: C.gold }]}
          onPress={handleLookup}
          disabled={lookupLoading}
        >
          {lookupLoading ? (
            <ActivityIndicator color="#0f0f1a" />
          ) : (
            <Text style={[shared.btnText, { color: "#0f0f1a" }]}>Find</Text>
          )}
        </TouchableOpacity>

        {lookupResult ? (
          <View style={s.result}>
            <Text style={s.resultText}>{lookupResult}</Text>
            <TouchableOpacity
              style={[
                shared.btn,
                { backgroundColor: C.success, marginTop: 12 },
              ]}
              onPress={addLookupToCards}
            >
              <Text style={shared.btnText}>+ Add to My Cards</Text>
            </TouchableOpacity>
          </View>
        ) : null}
      </View>
    </ScrollView>
  );
}

const s = StyleSheet.create({
  chips: { flexDirection: "row", flexWrap: "wrap", gap: 8, marginBottom: 14 },
  chip: {
    backgroundColor: C.bg,
    borderWidth: 1,
    borderColor: C.border,
    borderRadius: 20,
    paddingHorizontal: 14,
    paddingVertical: 7,
  },
  chipActive: { backgroundColor: C.gold, borderColor: C.gold },
  chipText: { fontSize: 13, color: C.dim },
  chipTextActive: { color: "#0f0f1a", fontWeight: "700" },

  result: {
    marginTop: 16,
    backgroundColor: C.bg,
    borderRadius: 12,
    borderLeftWidth: 3,
    borderLeftColor: C.gold,
    padding: 16,
  },
  resultText: { color: C.text, fontSize: 14, lineHeight: 24 },
});
