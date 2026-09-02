export type Category =
  | "general"
  | "food"
  | "travel"
  | "numbers"
  | "people"
  | "feelings"
  | "places"
  | "time";

export interface Word {
  id: string;
  word: string;
  pronun: string;
  category: Category;
  note?: string;
  thai?: string;
}

export type Tab = "cards" | "ai" | "settings";

export interface CategoryMeta {
  key: Category | "all";
  label: string;
}
