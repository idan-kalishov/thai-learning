import React, { useRef, useState } from "react";
import {
  Alert,
  Animated,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import * as Speech from "expo-speech";
import { C, R } from "../Theme";
import { Word } from "../Types";
import { CATEGORIES } from "../Storage";

interface Props {
  item: Word;
  onEdit: (word: Word) => void;
  onDelete: (id: string) => void;
}

export default function FlipCard({ item, onEdit, onDelete }: Props) {
  const anim = useRef(new Animated.Value(0)).current;
  const [flipped, setFlipped] = useState(false);

  const flip = () => {
    Animated.spring(anim, {
      toValue: flipped ? 0 : 1,
      friction: 8,
      tension: 10,
      useNativeDriver: true,
    }).start();
    setFlipped((f) => !f);
  };

  const speakThai = (e: any) => {
    e.stopPropagation(); // stops the card flipping when you tap the speaker
    if (item.thai) {
      // Uses the Thai voice you installed on Android
      Speech.speak(item.thai, { language: "th-TH", rate: 0.9 });
    } else {
      Alert.alert(
        "No Thai script yet",
        `Tap the ✏️ button and fill in the "Thai Script" field so the app can say "${item.word}" out loud.`,
      );
    }
  };

  const frontRotate = anim.interpolate({
    inputRange: [0, 1],
    outputRange: ["0deg", "180deg"],
  });
  const backRotate = anim.interpolate({
    inputRange: [0, 1],
    outputRange: ["180deg", "360deg"],
  });
  const frontOpacity = anim.interpolate({
    inputRange: [0.4, 0.5],
    outputRange: [1, 0],
  });
  const backOpacity = anim.interpolate({
    inputRange: [0.4, 0.5],
    outputRange: [0, 1],
  });

  const catLabel =
    CATEGORIES.find((c) => c.key === item.category)?.label ?? item.category;

  return (
    <TouchableOpacity onPress={flip} activeOpacity={0.9} style={s.wrap}>
      {/* FRONT */}
      <Animated.View
        pointerEvents={flipped ? "none" : "auto"}
        style={[
          s.face,
          s.front,
          { opacity: frontOpacity, transform: [{ rotateY: frontRotate }] },
        ]}
      >
        <View style={s.actions}>
          <TouchableOpacity
            style={s.speakBtn}
            hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
            onPress={speakThai}
          >
            <Text style={s.speakIcon}>🔊</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={s.actionBtn}
            hitSlop={{ top: 15, bottom: 15, left: 15, right: 15 }}
            onPress={(e) => {
              e.stopPropagation();
              onEdit(item);
            }}
          >
            <Text>✏️</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[s.actionBtn, s.actionBtnDanger]}
            hitSlop={{ top: 15, bottom: 15, left: 15, right: 15 }}
            onPress={(e) => {
              e.stopPropagation();
              onDelete(item.id);
            }}
          >
            <Text>🗑</Text>
          </TouchableOpacity>
        </View>
        <Text style={s.word}>{item.word}</Text>
        <Text style={s.hint}>tap to flip</Text>
        <Text style={s.cat}>{catLabel}</Text>
      </Animated.View>

      {/* BACK */}
      <Animated.View
        pointerEvents={flipped ? "auto" : "none"}
        style={[
          s.face,
          s.back,
          { opacity: backOpacity, transform: [{ rotateY: backRotate }] },
        ]}
      >
        <View style={s.actions}>
          <TouchableOpacity
            style={s.speakBtn}
            hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
            onPress={speakThai}
          >
            <Text style={s.speakIcon}>🔊</Text>
          </TouchableOpacity>
        </View>
        <Text style={s.pronun}>{item.pronun}</Text>
        {item.note ? <Text style={s.note}>{item.note}</Text> : null}
        <Text style={s.hint}>tap to flip back</Text>
      </Animated.View>
    </TouchableOpacity>
  );
}

const s = StyleSheet.create({
  wrap: {
    flex: 1,
    height: 160,
  },
  face: {
    position: "absolute",
    width: "100%",
    height: "100%",
    borderRadius: R.card,
    alignItems: "center",
    justifyContent: "center",
    padding: 16,
    backfaceVisibility: "hidden",
  },
  front: {
    backgroundColor: C.cardFront,
    borderWidth: 1,
    borderColor: C.border,
  },
  back: {
    backgroundColor: C.cardBack,
    borderWidth: 1,
    borderColor: "#1a4a80",
  },
  actions: {
    position: "absolute",
    top: 10,
    right: 10,
    flexDirection: "row",
    gap: 6,
    zIndex: 10,
    elevation: 10,
  },
  actionBtn: {
    backgroundColor: "rgba(255,255,255,0.1)",
    width: 28,
    height: 28,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
  },
  actionBtnDanger: {
    backgroundColor: "rgba(192,57,43,0.3)",
  },
  speakBtn: {
    backgroundColor: C.gold,
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
  },
  speakIcon: {
    fontSize: 16,
  },
  word: {
    fontSize: 18,
    fontWeight: "900",
    color: C.text,
    textAlign: "center",
    marginBottom: 6,
  },
  hint: {
    fontSize: 10,
    color: C.dim,
    textTransform: "uppercase",
    letterSpacing: 1,
  },
  cat: {
    fontSize: 11,
    color: C.dim,
    backgroundColor: "rgba(255,255,255,0.07)",
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 20,
    marginTop: 8,
  },
  pronun: {
    fontSize: 24,
    fontWeight: "900",
    color: C.gold,
    textAlign: "center",
    marginBottom: 6,
  },
  note: {
    fontSize: 11,
    color: C.dim,
    textAlign: "center",
    marginBottom: 4,
  },
});
