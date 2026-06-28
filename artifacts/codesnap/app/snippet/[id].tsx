import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { router, useLocalSearchParams } from "expo-router";
import React, { useCallback, useState } from "react";
import {
  Alert,
  Platform,
  Pressable,
  ScrollView,
  Share,
  StyleSheet,
  Text,
  View,
} from "react-native";
import * as Clipboard from "expo-clipboard";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import CodeViewer from "@/components/CodeViewer";
import LanguageBadge, { LanguageFullName } from "@/components/LanguageBadge";
import { useSnippets } from "@/contexts/SnippetsContext";
import { useColors } from "@/hooks/useColors";

export default function SnippetDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { getSnippet, deleteSnippet } = useSnippets();
  const [copied, setCopied] = useState(false);

  const snippet = getSnippet(id);

  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const bottomPad = Platform.OS === "web" ? 34 : insets.bottom;

  const handleCopy = useCallback(async () => {
    if (!snippet) return;
    await Clipboard.setStringAsync(snippet.code);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }, [snippet]);

  const handleShare = useCallback(async () => {
    if (!snippet) return;
    try {
      await Share.share({ message: snippet.code, title: snippet.title });
    } catch {}
  }, [snippet]);

  const handleDelete = useCallback(() => {
    if (!snippet) return;
    Alert.alert("Delete Snippet", `Delete "${snippet.title}"?`, [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: async () => {
          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
          await deleteSnippet(snippet.id);
          router.back();
        },
      },
    ]);
  }, [snippet, deleteSnippet]);

  if (!snippet) {
    return (
      <View style={[styles.center, { backgroundColor: colors.background }]}>
        <Feather name="alert-circle" size={32} color={colors.mutedForeground} />
        <Text style={[styles.notFoundText, { color: colors.mutedForeground }]}>
          Snippet not found
        </Text>
        <Pressable onPress={() => router.back()}>
          <Text style={{ color: colors.primary, marginTop: 8 }}>Go back</Text>
        </Pressable>
      </View>
    );
  }

  const lineCount = snippet.code.split("\n").length;
  const charCount = snippet.code.length;

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Header */}
      <View
        style={[
          styles.header,
          { paddingTop: topPad + 4, borderBottomColor: colors.border },
        ]}
      >
        <View style={styles.navRow}>
          <Pressable
            onPress={() => router.back()}
            style={({ pressed }) => [styles.navBtn, { opacity: pressed ? 0.6 : 1 }]}
            hitSlop={8}
          >
            <Feather name="arrow-left" size={22} color={colors.foreground} />
          </Pressable>
          <View style={styles.navActions}>
            <Pressable
              onPress={handleShare}
              style={({ pressed }) => [styles.navBtn, { opacity: pressed ? 0.6 : 1 }]}
              hitSlop={8}
            >
              <Feather name="share" size={20} color={colors.foreground} />
            </Pressable>
            <Pressable
              onPress={() => router.push(`/snippet/edit/${snippet.id}`)}
              style={({ pressed }) => [styles.navBtn, { opacity: pressed ? 0.6 : 1 }]}
              hitSlop={8}
            >
              <Feather name="edit-2" size={20} color={colors.foreground} />
            </Pressable>
            <Pressable
              onPress={handleDelete}
              style={({ pressed }) => [styles.navBtn, { opacity: pressed ? 0.6 : 1 }]}
              hitSlop={8}
            >
              <Feather name="trash-2" size={20} color={colors.destructive} />
            </Pressable>
          </View>
        </View>

        <Text style={[styles.title, { color: colors.foreground }]} numberOfLines={2}>
          {snippet.title}
        </Text>

        <View style={styles.metaRow}>
          <LanguageBadge language={snippet.language} />
          <Text style={[styles.metaText, { color: colors.mutedForeground }]}>
            {lineCount} lines · {charCount} chars
          </Text>
        </View>
      </View>

      {/* Code area */}
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[styles.scrollContent, { paddingBottom: bottomPad + 80 }]}
        showsVerticalScrollIndicator={false}
      >
        <CodeViewer code={snippet.code} language={snippet.language} fontSize={13} />
      </ScrollView>

      {/* Copy button */}
      <View
        style={[
          styles.copyBar,
          {
            paddingBottom: bottomPad + 16,
            borderTopColor: colors.border,
            backgroundColor: colors.background,
          },
        ]}
      >
        <Pressable
          onPress={handleCopy}
          style={({ pressed }) => [
            styles.copyBtn,
            {
              backgroundColor: copied ? colors.muted : colors.primary,
              opacity: pressed ? 0.85 : 1,
            },
          ]}
        >
          <Feather
            name={copied ? "check" : "copy"}
            size={16}
            color={copied ? colors.foreground : colors.primaryForeground}
          />
          <Text
            style={[
              styles.copyLabel,
              { color: copied ? colors.foreground : colors.primaryForeground },
            ]}
          >
            {copied ? "Copied!" : "Copy code"}
          </Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  center: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  notFoundText: { fontSize: 16 },
  header: {
    paddingHorizontal: 16,
    paddingBottom: 14,
    borderBottomWidth: 1,
    gap: 10,
  },
  navRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  navActions: {
    flexDirection: "row",
    gap: 4,
  },
  navBtn: {
    padding: 8,
  },
  title: {
    fontSize: 20,
    fontWeight: "700",
    fontFamily: "Inter_700Bold",
    lineHeight: 26,
  },
  metaRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  metaText: {
    fontSize: 13,
  },
  scroll: { flex: 1 },
  scrollContent: {
    padding: 16,
  },
  copyBar: {
    paddingHorizontal: 16,
    paddingTop: 12,
    borderTopWidth: 1,
  },
  copyBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingVertical: 14,
    borderRadius: 12,
  },
  copyLabel: {
    fontSize: 15,
    fontWeight: "600",
  },
});
