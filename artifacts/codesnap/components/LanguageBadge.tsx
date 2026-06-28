import React from "react";
import { StyleSheet, Text, View } from "react-native";

const LANGUAGE_META: Record<string, { label: string; color: string; bg: string }> = {
  javascript: { label: "JS", color: "#000000", bg: "#F7DF1E" },
  typescript: { label: "TS", color: "#FFFFFF", bg: "#3178C6" },
  python: { label: "PY", color: "#FFFFFF", bg: "#3572A5" },
  swift: { label: "SW", color: "#FFFFFF", bg: "#F05138" },
  go: { label: "GO", color: "#FFFFFF", bg: "#00ADD8" },
  rust: { label: "RS", color: "#FFFFFF", bg: "#DEA584" },
  java: { label: "JV", color: "#FFFFFF", bg: "#B07219" },
  cpp: { label: "C++", color: "#FFFFFF", bg: "#F34B7D" },
  css: { label: "CSS", color: "#FFFFFF", bg: "#563D7C" },
  html: { label: "HTML", color: "#FFFFFF", bg: "#E34C26" },
  bash: { label: "SH", color: "#FFFFFF", bg: "#4EAA25" },
  json: { label: "JSON", color: "#FFFFFF", bg: "#292929" },
  markdown: { label: "MD", color: "#FFFFFF", bg: "#083FA1" },
  kotlin: { label: "KT", color: "#FFFFFF", bg: "#7F52FF" },
  ruby: { label: "RB", color: "#FFFFFF", bg: "#701516" },
  php: { label: "PHP", color: "#FFFFFF", bg: "#4F5D95" },
};

export function getLanguageMeta(lang: string) {
  return LANGUAGE_META[lang.toLowerCase()] ?? { label: lang.slice(0, 3).toUpperCase(), color: "#FFFFFF", bg: "#444D56" };
}

export const SUPPORTED_LANGUAGES = Object.keys(LANGUAGE_META);

interface Props {
  language: string;
  size?: "sm" | "md";
}

export default function LanguageBadge({ language, size = "md" }: Props) {
  const meta = getLanguageMeta(language);
  const isSmall = size === "sm";

  return (
    <View style={[styles.badge, { backgroundColor: meta.bg }, isSmall && styles.badgeSm]}>
      <Text style={[styles.label, { color: meta.color }, isSmall && styles.labelSm]}>
        {meta.label}
      </Text>
    </View>
  );
}

export function LanguageFullName({ language }: { language: string }) {
  const map: Record<string, string> = {
    javascript: "JavaScript",
    typescript: "TypeScript",
    python: "Python",
    swift: "Swift",
    go: "Go",
    rust: "Rust",
    java: "Java",
    cpp: "C++",
    css: "CSS",
    html: "HTML",
    bash: "Shell",
    json: "JSON",
    markdown: "Markdown",
    kotlin: "Kotlin",
    ruby: "Ruby",
    php: "PHP",
  };
  return map[language.toLowerCase()] ?? language;
}

const styles = StyleSheet.create({
  badge: {
    borderRadius: 5,
    paddingHorizontal: 7,
    paddingVertical: 3,
    alignSelf: "flex-start",
  },
  badgeSm: {
    paddingHorizontal: 5,
    paddingVertical: 2,
    borderRadius: 4,
  },
  label: {
    fontSize: 11,
    fontWeight: "700",
    fontFamily: "Courier",
    letterSpacing: 0.3,
  },
  labelSm: {
    fontSize: 10,
  },
});
