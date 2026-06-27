import React, { useEffect, useState } from "react";
import { SafeAreaView, StatusBar, StyleSheet } from "react-native";
import { C } from "../Theme";
import { Tab, Word } from "../Types";
import SettingsScreen from "../screen/Settingsscreen";
import { loadApiKey, loadWords } from "../Storage";
import AIScreen from "../screen/Aiscreen";
import CardsScreen from "../screen/CardScreen";
import NavBar from "../components/Navbar";

export default function App() {
  const [tab, setTab] = useState<Tab>("cards");
  const [words, setWords] = useState<Word[]>([]);
  const [apiKey, setApiKey] = useState("");

  useEffect(() => {
    (async () => {
      setWords(await loadWords());
      setApiKey(await loadApiKey());
    })();
  }, []);

  return (
    <SafeAreaView style={s.safe}>
      <StatusBar barStyle="light-content" backgroundColor={C.surface} />
      <NavBar active={tab} onChange={setTab} />

      {tab === "cards" && (
        <CardsScreen words={words} onWordsChange={setWords} />
      )}

      {tab === "ai" && (
        <AIScreen words={words} apiKey={apiKey} onWordsChange={setWords} />
      )}

      {tab === "settings" && (
        <SettingsScreen
          words={words}
          apiKey={apiKey}
          onApiKeyChange={setApiKey}
          onWordsChange={setWords}
        />
      )}
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  safe: { flex: 1, backgroundColor: C.bg },
});
