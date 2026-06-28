import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { router } from "expo-router";
import React from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { useColors } from "@/hooks/useColors";
import type { Snippet } from "@/contexts/SnippetsContext";
import LanguageBadge from "@/components/LanguageBadge";

function timeAgo(ts: number): string {
  const diff = Date.now() - ts;
  const m = Math.floor(diff / 60000);
  if (m < 1) return "just now";
  if (m < 60) return `${m}m ago`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h ago`;
  const d = Math.floor(h / 24);
  if (d < 30) return `${d}d ago`;
  const mo = Math.floor(d / 30);
  return `${mo}mo ago`;
}

interface Props {
  snippet: Snippet;
}

export default function SnippetCard({ snippet }: Props) {
  const colors = useColors();

  const preview = snippet.code
    .split("\n")
    .slice(0, 3)
    .join("\n")
    .trim();

  return (
    <Pressable
      onPress={() => {
        Haptics.selectionAsync();
        router.push(`/snippet/${snippet.id}`);
      }}
      style={({ pressed }) => [
        styles.card,
        {
          backgroundColor: colors.card,
          borderColor: colors.border,
          opacity: pressed ? 0.75 : 1,
          transform: [{ scale: pressed ? 0.985 : 1 }],
        },
      ]}
    >
      <View style={styles.header}>
        <LanguageBadge language={snippet.language} size="sm" />
        <Text style={[styles.time, { color: colors.mutedForeground }]}>
          {timeAgo(snippet.updatedAt)}
        </Text>
      </View>

      <Text style={[styles.title, { color: colors.foreground }]} numberOfLines={1}>
        {snippet.title}
      </Text>

      <View style={[styles.preview, { backgroundColor: colors.syntaxBackground ?? "#1E1E1E" }]}>
        <Text
          style={[styles.previewText, { color: colors.syntaxPlain ?? "#D4D4D4" }]}
          numberOfLines={3}
        >
          {preview}
        </Text>
      </View>

      <View style={styles.footer}>
        <Text style={[styles.lineCount, { color: colors.mutedForeground }]}>
          {snippet.code.split("\n").length} lines
        </Text>
        <Feather name="chevron-right" size={14} color={colors.mutedForeground} />
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 12,
    borderWidth: 1,
    padding: 14,
    gap: 10,
    marginBottom: 10,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  time: {
    fontSize: 12,
  },
  title: {
    fontSize: 15,
    fontWeight: "600",
  },
  preview: {
    borderRadius: 8,
    padding: 10,
  },
  previewText: {
    fontFamily: "Courier",
    fontSize: 12,
    lineHeight: 18,
  },
  footer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  lineCount: {
    fontSize: 12,
  },
});
