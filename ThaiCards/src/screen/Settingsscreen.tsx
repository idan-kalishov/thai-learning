import React, { useState } from "react";
import {
  Alert,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { saveApiKey, saveWords, CATEGORIES } from "../Storage";
import { C, shared } from "../Theme";
import { Word } from "../Types";

interface Props {
  words: Word[];
  apiKey: string;
  onApiKeyChange: (key: string) => void;
  onWordsChange: (words: Word[]) => void;
}

export default function SettingsScreen({
  words,
  apiKey,
  onApiKeyChange,
  onWordsChange,
}: Props) {
  const [keyInput, setKeyInput] = useState(apiKey);

  const handleSaveKey = async () => {
    if (!keyInput.trim()) return;
    await saveApiKey(keyInput.trim());
    onApiKeyChange(keyInput.trim());
    Alert.alert("✅ Saved", "Gemini API key saved!");
  };

  const handleReset = () => {
    Alert.alert(
      "Delete everything?",
      "All words will be gone. This cannot be undone.",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete all",
          style: "destructive",
          onPress: async () => {
            await saveWords([]);
            onWordsChange([]);
          },
        },
      ],
    );
  };

  const catStats = CATEGORIES.filter(
    (c) => c.key !== "all" && words.some((w) => w.category === c.key),
  ).map((c) => ({
    label: c.label,
    count: words.filter((w) => w.category === c.key).length,
  }));

  return (
    <ScrollView
      style={{ flex: 1 }}
      contentContainerStyle={{ padding: 16, paddingBottom: 60 }}
    >
      {/* API Key */}
      <View style={shared.card}>
        <Text style={shared.cardTitle}>🔑 Gemini API Key</Text>
        <Text style={shared.cardDesc}>
          Get a free key at aistudio.google.com → "Get API key" → Create → Copy
          it here. Works with your existing Google / Gemini Premium account.
        </Text>
        <TextInput
          style={[
            shared.input,
            { fontFamily: Platform.OS === "ios" ? "Courier" : "monospace" },
          ]}
          value={keyInput}
          onChangeText={setKeyInput}
          placeholder="AIza..."
          placeholderTextColor={C.dim}
          secureTextEntry
          autoCapitalize="none"
          autoCorrect={false}
        />
        <TouchableOpacity
          style={[shared.btn, { backgroundColor: C.success }]}
          onPress={handleSaveKey}
        >
          <Text style={shared.btnText}>Save Key</Text>
        </TouchableOpacity>
        <Text style={[s.keyStatus, { color: apiKey ? C.success : C.dim }]}>
          {apiKey ? "✅ Key saved — AI features ready" : "No key saved yet"}
        </Text>
      </View>

      {/* Stats */}
      <View style={shared.card}>
        <Text style={shared.cardTitle}>📊 My Progress</Text>
        <Text style={[shared.cardDesc, { marginBottom: 8 }]}>
          {words.length} total word{words.length !== 1 ? "s" : ""} across{" "}
          {new Set(words.map((w) => w.category)).size} categories.
        </Text>
        {catStats.map(({ label, count }) => (
          <View key={label} style={s.statRow}>
            <Text style={s.statLabel}>{label}</Text>
            <View style={s.statBarWrap}>
              <View
                style={[
                  s.statBar,
                  { width: `${Math.min((count / words.length) * 100, 100)}%` },
                ]}
              />
            </View>
            <Text style={s.statCount}>{count}</Text>
          </View>
        ))}
      </View>

      {/* Reset */}
      <View style={shared.card}>
        <Text style={shared.cardTitle}>⚠️ Reset All Words</Text>
        <Text style={shared.cardDesc}>
          Delete all your words and start fresh.
        </Text>
        <TouchableOpacity
          style={[shared.btn, { backgroundColor: C.danger }]}
          onPress={handleReset}
        >
          <Text style={shared.btnText}>Reset Everything</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const s = StyleSheet.create({
  keyStatus: { marginTop: 10, fontSize: 13 },
  statRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 8,
    gap: 8,
  },
  statLabel: { fontSize: 12, color: C.dim, width: 80 },
  statBarWrap: {
    flex: 1,
    height: 6,
    backgroundColor: C.border,
    borderRadius: 3,
    overflow: "hidden",
  },
  statBar: { height: "100%", backgroundColor: C.accent, borderRadius: 3 },
  statCount: { fontSize: 12, color: C.dim, width: 20, textAlign: "right" },
});
