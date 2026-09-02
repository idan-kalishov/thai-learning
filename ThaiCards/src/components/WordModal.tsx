import React, { useEffect, useState } from "react";
import {
  Alert,
  KeyboardAvoidingView,
  Modal,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { C, R, shared } from "../Theme";
import { Category, Word } from "../Types";
import { CATEGORIES } from "../Storage";

interface Props {
  visible: boolean;
  word: Word | null;
  onSave: (data: Omit<Word, "id">) => void;
  onClose: () => void;
}

const CATEGORY_OPTIONS = CATEGORIES.filter((c) => c.key !== "all") as {
  key: Category;
  label: string;
}[];

export default function WordModal({ visible, word, onSave, onClose }: Props) {
  const [text, setText] = useState("");
  const [pronun, setPronun] = useState("");
  const [thai, setThai] = useState(""); // Added Thai state
  const [cat, setCat] = useState<Category>("general");
  const [note, setNote] = useState("");

  useEffect(() => {
    if (word) {
      setText(word.word);
      setPronun(word.pronun);
      setThai(word.thai || ""); // Load Thai
      setCat(word.category);
      setNote(word.note || "");
    } else {
      setText("");
      setPronun("");
      setThai("");
      setCat("general");
      setNote("");
    }
  }, [word, visible]);

  const handleSave = () => {
    if (!text.trim() || !pronun.trim()) {
      Alert.alert("Missing info", "Fill in the word and how to say it!");
      return;
    }
    onSave({
      word: text.trim(),
      pronun: pronun.trim(),
      thai: thai.trim(), // Save Thai
      category: cat,
      note: note.trim(),
    });
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent
      onRequestClose={onClose}
    >
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={s.overlay}
      >
        <TouchableOpacity style={StyleSheet.absoluteFill} onPress={onClose} />

        <View style={s.box}>
          <View style={s.handle} />
          <Text style={s.title}>{word ? "Edit Word" : "Add New Word"}</Text>

          <Text style={shared.label}>English Word</Text>
          <TextInput
            style={shared.input}
            value={text}
            onChangeText={setText}
            placeholder="sleep"
            placeholderTextColor={C.dim}
            autoFocus={!word}
          />

          <Text style={shared.label}>Thai Script (for Audio)</Text>
          <TextInput
            style={shared.input}
            value={thai}
            onChangeText={setThai}
            placeholder="นอน"
            placeholderTextColor={C.dim}
          />

          <Text style={shared.label}>How to Say It (Phonetic)</Text>
          <TextInput
            style={shared.input}
            value={pronun}
            onChangeText={setPronun}
            placeholder="nawn"
            placeholderTextColor={C.dim}
          />

          <Text style={shared.label}>Category</Text>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            style={{ marginBottom: 14, height: 44 }}
          >
            <View style={{ flexDirection: "row", gap: 8 }}>
              {CATEGORY_OPTIONS.map((c) => (
                <TouchableOpacity
                  key={c.key}
                  style={[s.catPill, cat === c.key && s.catPillActive]}
                  onPress={() => setCat(c.key)}
                >
                  <Text
                    style={[s.catPillText, cat === c.key && { color: "white" }]}
                  >
                    {c.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </ScrollView>

          <Text style={shared.label}>Note (optional)</Text>
          <TextInput
            style={shared.input}
            value={note}
            onChangeText={setNote}
            placeholder="e.g. use falling tone"
            placeholderTextColor={C.dim}
          />

          <View style={{ flexDirection: "row", gap: 12, marginTop: 8 }}>
            <TouchableOpacity
              style={[shared.btn, { backgroundColor: C.border, flex: 1 }]}
              onPress={onClose}
            >
              <Text style={[shared.btnText, { color: C.text }]}>Cancel</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[shared.btn, { backgroundColor: C.accent, flex: 1 }]}
              onPress={handleSave}
            >
              <Text style={shared.btnText}>Save Word</Text>
            </TouchableOpacity>
          </View>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const s = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: "flex-end",
    backgroundColor: "rgba(0,0,0,0.7)",
  },
  box: {
    backgroundColor: C.surface,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    padding: 24,
    paddingBottom: 36,
    borderTopWidth: 1,
    borderTopColor: C.border,
  },
  handle: {
    width: 40,
    height: 4,
    backgroundColor: C.border,
    borderRadius: 2,
    alignSelf: "center",
    marginBottom: 20,
  },
  title: { fontSize: 18, fontWeight: "900", color: C.text, marginBottom: 18 },
  catPill: {
    backgroundColor: C.bg,
    borderWidth: 1,
    borderColor: C.border,
    borderRadius: R.pill,
    paddingHorizontal: 14,
    paddingVertical: 7,
  },
  catPillActive: { backgroundColor: C.accent, borderColor: C.accent },
  catPillText: { fontSize: 12, fontWeight: "600", color: C.dim },
});
