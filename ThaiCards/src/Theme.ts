import { StyleSheet } from "react-native";

export const C = {
  bg: "#0f0f1a",
  surface: "#1a1a2e",
  cardFront: "#16213e",
  cardBack: "#0f3460",
  accent: "#e94560",
  gold: "#f5a623",
  text: "#eaeaea",
  dim: "#8888aa",
  border: "#2a2a4a",
  success: "#4caf6e",
  danger: "#c0392b",
} as const;

export const R = {
  card: 20,
  input: 12,
  pill: 20,
  btn: 14,
} as const;

export const shared = StyleSheet.create({
  label: {
    fontSize: 11,
    fontWeight: "700",
    color: C.dim,
    textTransform: "uppercase",
    letterSpacing: 0.8,
    marginBottom: 8,
  },
  input: {
    backgroundColor: C.bg,
    borderWidth: 1,
    borderColor: C.border,
    borderRadius: R.input,
    color: C.text,
    fontSize: 16,
    paddingHorizontal: 16,
    paddingVertical: 13,
    marginBottom: 14,
  },
  btn: {
    borderRadius: R.btn,
    paddingVertical: 15,
    alignItems: "center" as const,
    justifyContent: "center" as const,
  },
  btnText: {
    fontSize: 16,
    fontWeight: "700" as const,
    color: "white",
  },
  card: {
    backgroundColor: C.surface,
    borderRadius: R.card,
    borderWidth: 1,
    borderColor: C.border,
    padding: 20,
    marginBottom: 16,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: "800" as const,
    color: C.text,
    marginBottom: 6,
  },
  cardDesc: {
    fontSize: 13,
    color: C.dim,
    lineHeight: 20,
    marginBottom: 16,
  },
});
