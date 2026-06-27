import React from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import { C } from "../Theme";
import { Tab } from "../Types";

interface Props {
  active: Tab;
  onChange: (tab: Tab) => void;
}

const TABS: { key: Tab; label: string }[] = [
  { key: "cards", label: "Cards" },
  { key: "ai", label: "AI ✨" },
  { key: "settings", label: "Setup" },
];

export default function NavBar({ active, onChange }: Props) {
  return (
    <View style={s.nav}>
      <Text style={s.logo}>
        Thai<Text style={{ color: C.accent }}>Cards</Text>
      </Text>
      <View style={s.tabs}>
        {TABS.map(({ key, label }) => (
          <TouchableOpacity
            key={key}
            style={[s.tab, active === key && s.tabActive]}
            onPress={() => onChange(key)}
          >
            <Text style={[s.tabText, active === key && s.tabTextActive]}>
              {label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  nav: {
    backgroundColor: C.surface,
    paddingHorizontal: 16,
    paddingVertical: 12,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderBottomWidth: 1,
    borderBottomColor: C.border,
  },
  logo: {
    fontSize: 20,
    fontWeight: "900",
    color: C.text,
  },
  tabs: {
    flexDirection: "row",
    backgroundColor: C.bg,
    borderRadius: 12,
    padding: 4,
    gap: 2,
  },
  tab: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 9,
  },
  tabActive: {
    backgroundColor: C.accent,
  },
  tabText: {
    fontSize: 12,
    fontWeight: "700",
    color: C.dim,
  },
  tabTextActive: {
    color: "white",
  },
});
