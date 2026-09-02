import { Platform } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import * as SecureStore from "expo-secure-store";
import { Word, Category } from "./Types";

export const STORAGE_KEY = "thai_cards_v1";
export const APIKEY_KEY = "thai_gemini_key";

export const uid = (): string => Math.random().toString(36).slice(2, 10);

export const CATEGORIES: { key: Category | "all"; label: string }[] = [
  { key: "all", label: "All" },
  { key: "general", label: "General" },
  { key: "food", label: "Food 🍜" },
  { key: "travel", label: "Travel ✈️" },
  { key: "numbers", label: "Numbers 🔢" },
  { key: "people", label: "People 👥" },
  { key: "feelings", label: "Feelings 💭" },
  { key: "places", label: "Places 📍" },
  { key: "time", label: "Time ⏰" },
];

export const DEMO_WORDS: Word[] = [
  {
    id: uid(),
    word: "sleep",
    pronun: "noon",
    thai: "นอน",
    category: "general",
    note: "",
  },
  {
    id: uid(),
    word: "no / not",
    pronun: "mai",
    thai: "ไม่",
    category: "general",
    note: "very common",
  },
  {
    id: uid(),
    word: "yes",
    pronun: "chai",
    thai: "ใช่",
    category: "general",
    note: "",
  },
  {
    id: uid(),
    word: "water",
    pronun: "naam",
    thai: "น้ำ",
    category: "food",
    note: "",
  },
  {
    id: uid(),
    word: "delicious",
    pronun: "aroy",
    thai: "อร่อย",
    category: "food",
    note: "",
  },
  {
    id: uid(),
    word: "thank you",
    pronun: "kop-khun",
    thai: "ขอบคุณ",
    category: "general",
    note: "add krap (M) or ka (F)",
  },
  {
    id: uid(),
    word: "where",
    pronun: "tee-nai",
    thai: "ที่ไหน",
    category: "travel",
    note: "",
  },
  {
    id: uid(),
    word: "how much",
    pronun: "tao-rai",
    thai: "เท่าไร",
    category: "travel",
    note: "",
  },
];

export async function loadWords(): Promise<Word[]> {
  const raw = await AsyncStorage.getItem(STORAGE_KEY);
  if (!raw) return DEMO_WORDS;

  const parsed = JSON.parse(raw) as Word[];
  return parsed.map((w) => ({ ...w, thai: w.thai ?? "" }));
}

export async function saveWords(words: Word[]): Promise<void> {
  await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(words));
}

export async function loadApiKey(): Promise<string> {
  if (Platform.OS === "web") {
    return (await AsyncStorage.getItem(APIKEY_KEY)) ?? "";
  } else {
    return (await SecureStore.getItemAsync(APIKEY_KEY)) ?? "";
  }
}

export async function saveApiKey(key: string): Promise<void> {
  if (Platform.OS === "web") {
    await AsyncStorage.setItem(APIKEY_KEY, key);
  } else {
    await SecureStore.setItemAsync(APIKEY_KEY, key);
  }
}
