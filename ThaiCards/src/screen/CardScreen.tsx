import React, { useState } from "react";
import {
  Alert,
  FlatList,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import FlipCard from "../components/FlipCard";
import WordModal from "../components/WordModal";
import { CATEGORIES, saveWords, uid } from "../Storage";
import { C, R } from "../Theme";
import { Category, Word } from "../Types";

interface Props {
  words: Word[];
  onWordsChange: (words: Word[]) => void;
}

export default function CardsScreen({ words, onWordsChange }: Props) {
  const [search, setSearch] = useState("");
  const [activeCat, setActiveCat] = useState<Category | "all">("all");
  const [modalOpen, setModalOpen] = useState(false);
  const [editWord, setEditWord] = useState<Word | null>(null);

  const filtered = words.filter(
    (w) =>
      (activeCat === "all" || w.category === activeCat) &&
      (!search ||
        w.word.toLowerCase().includes(search.toLowerCase()) ||
        w.pronun.toLowerCase().includes(search.toLowerCase())),
  );

  const persist = async (updated: Word[]) => {
    onWordsChange(updated);
    await saveWords(updated);
  };

  const handleSave = async (data: Omit<Word, "id">) => {
    const updated = editWord
      ? words.map((w) => (w.id === editWord.id ? { ...w, ...data } : w))
      : [...words, { id: uid(), ...data }];
    await persist(updated);
    setModalOpen(false);
    setEditWord(null);
  };

  const handleDelete = (id: string) => {
    Alert.alert("Delete word?", "This cannot be undone.", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: () => persist(words.filter((w) => w.id !== id)),
      },
    ]);
  };

  const openEdit = (word: Word) => {
    setEditWord(word);
    setModalOpen(true);
  };

  const openAdd = () => {
    setEditWord(null);
    setModalOpen(true);
  };

  return (
    <View style={{ flex: 1 }}>
      {/* Search */}
      <View style={s.searchWrap}>
        <Text style={s.searchIcon}>🔍</Text>
        <TextInput
          style={s.searchInput}
          value={search}
          onChangeText={setSearch}
          placeholder="Search words..."
          placeholderTextColor={C.dim}
        />
        {search.length > 0 && (
          <TouchableOpacity onPress={() => setSearch("")}>
            <Text style={{ color: C.dim, fontSize: 18, paddingRight: 4 }}>
              ✕
            </Text>
          </TouchableOpacity>
        )}
      </View>

      {/* Category pills */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={s.catScroll}
        contentContainerStyle={s.catScrollContent}
      >
        {CATEGORIES.map((c) => (
          <TouchableOpacity
            key={c.key}
            style={[s.catPill, activeCat === c.key && s.catPillActive]}
            onPress={() => setActiveCat(c.key as Category | "all")}
          >
            <Text
              style={[
                s.catPillText,
                activeCat === c.key && s.catPillTextActive,
              ]}
              numberOfLines={1}
            >
              {c.label}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* Header row */}
      <View style={s.header}>
        <Text style={s.headerTitle}>MY WORDS</Text>
        <View style={s.badge}>
          <Text style={s.badgeText}>{filtered.length} words</Text>
        </View>
      </View>

      {/* Cards or empty state */}
      {filtered.length === 0 ? (
        <View style={s.empty}>
          <Text style={{ fontSize: 48, marginBottom: 12 }}>🇹🇭</Text>
          <Text style={s.emptyTitle}>No words yet!</Text>
          <Text style={s.emptyText}>
            Tap the + button to add your first Thai word.
          </Text>
        </View>
      ) : (
        <FlatList
          data={filtered}
          keyExtractor={(i) => i.id}
          numColumns={2}
          columnWrapperStyle={{
            gap: 14,
            paddingHorizontal: 16,
            marginBottom: 14,
          }}
          renderItem={({ item }) => (
            <FlipCard item={item} onEdit={openEdit} onDelete={handleDelete} />
          )}
          contentContainerStyle={{ paddingBottom: 100 }}
          showsVerticalScrollIndicator={false}
        />
      )}

      {/* FAB */}
      <TouchableOpacity style={s.fab} onPress={openAdd}>
        <Text style={s.fabText}>+</Text>
      </TouchableOpacity>

      <WordModal
        visible={modalOpen}
        word={editWord}
        onSave={handleSave}
        onClose={() => {
          setModalOpen(false);
          setEditWord(null);
        }}
      />
    </View>
  );
}

const s = StyleSheet.create({
  searchWrap: {
    flexDirection: "row",
    alignItems: "center",
    margin: 16,
    marginBottom: 10,
    backgroundColor: C.surface,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: C.border,
    paddingHorizontal: 14,
  },
  searchIcon: {
    fontSize: 16,
    marginRight: 8,
  },
  searchInput: {
    flex: 1,
    color: C.text,
    fontSize: 15,
    paddingVertical: 13,
  },

  catScroll: {
    maxHeight: 44,
    marginBottom: 12,
  },
  catScrollContent: {
    gap: 8,
    paddingHorizontal: 16,
    paddingVertical: 4,
    alignItems: "center",
  },
  catPill: {
    backgroundColor: C.surface,
    borderWidth: 1,
    borderColor: C.border,
    borderRadius: R.pill,
    paddingHorizontal: 16,
    paddingVertical: 10,
    minWidth: 50,
    flexShrink: 0,
    alignItems: "center",
    justifyContent: "center",
  },
  catPillActive: {
    backgroundColor: C.accent,
    borderColor: C.accent,
  },
  catPillText: {
    fontSize: 13,
    fontWeight: "600",
    color: C.dim,
    textAlign: "center",
  },
  catPillTextActive: {
    color: "white",
  },

  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    marginBottom: 14,
  },
  headerTitle: {
    fontSize: 11,
    fontWeight: "700",
    color: C.dim,
    letterSpacing: 1,
  },
  badge: {
    backgroundColor: C.border,
    borderRadius: 20,
    paddingHorizontal: 10,
    paddingVertical: 3,
  },
  badgeText: {
    fontSize: 11,
    fontWeight: "700",
    color: C.dim,
  },

  empty: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 40,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: "800",
    color: C.text,
    marginBottom: 8,
  },
  emptyText: {
    fontSize: 14,
    color: C.dim,
    textAlign: "center",
    lineHeight: 22,
  },

  fab: {
    position: "absolute",
    bottom: 28,
    right: 20,
    width: 62,
    height: 62,
    borderRadius: 31,
    backgroundColor: C.accent,
    alignItems: "center",
    justifyContent: "center",
    elevation: 8,
    shadowColor: C.accent,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.5,
    shadowRadius: 12,
  },
  fabText: {
    fontSize: 30,
    color: "white",
    lineHeight: 34,
  },
});
