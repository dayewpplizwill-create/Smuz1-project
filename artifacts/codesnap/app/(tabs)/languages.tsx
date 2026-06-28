import React, { useMemo } from "react";
import {
  FlatList,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { router } from "expo-router";
import * as Haptics from "expo-haptics";
import { useSnippets } from "@/contexts/SnippetsContext";
import { useColors } from "@/hooks/useColors";
import LanguageBadge, { getLanguageMeta, LanguageFullName } from "@/components/LanguageBadge";
import { Feather } from "@expo/vector-icons";

export default function LanguagesScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { snippets } = useSnippets();

  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const bottomPad = Platform.OS === "web" ? 34 : 0;

  const grouped = useMemo(() => {
    const map: Record<string, number> = {};
    for (const s of snippets) {
      map[s.language] = (map[s.language] ?? 0) + 1;
    }
    return Object.entries(map)
      .sort((a, b) => b[1] - a[1])
      .map(([lang, count]) => ({ lang, count }));
  }, [snippets]);

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={[styles.header, { paddingTop: topPad + 12, borderBottomColor: colors.border }]}>
        <Text style={[styles.title, { color: colors.foreground }]}>Languages</Text>
        <Text style={[styles.sub, { color: colors.mutedForeground }]}>
          {grouped.length} language{grouped.length !== 1 ? "s" : ""} · {snippets.length} snippet{snippets.length !== 1 ? "s" : ""}
        </Text>
      </View>

      {grouped.length === 0 ? (
        <View style={styles.center}>
          <Feather name="layers" size={40} color={colors.mutedForeground} />
          <Text style={[styles.emptyTitle, { color: colors.foreground }]}>No snippets yet</Text>
          <Text style={[styles.emptyText, { color: colors.mutedForeground }]}>
            Add snippets to see them grouped by language
          </Text>
        </View>
      ) : (
        <FlatList
          data={grouped}
          keyExtractor={(item) => item.lang}
          contentContainerStyle={[styles.list, { paddingBottom: bottomPad + 100 }]}
          showsVerticalScrollIndicator={false}
          renderItem={({ item }) => {
            const meta = getLanguageMeta(item.lang);
            return (
              <Pressable
                onPress={() => {
                  Haptics.selectionAsync();
                  router.push({ pathname: "/(tabs)/", params: { filter: item.lang } });
                }}
                style={({ pressed }) => [
                  styles.row,
                  {
                    backgroundColor: colors.card,
                    borderColor: colors.border,
                    opacity: pressed ? 0.75 : 1,
                    transform: [{ scale: pressed ? 0.985 : 1 }],
                  },
                ]}
              >
                <View style={[styles.dot, { backgroundColor: meta.bg }]} />
                <View style={styles.rowContent}>
                  <Text style={[styles.langName, { color: colors.foreground }]}>
                    <LanguageFullName language={item.lang} />
                  </Text>
                  <Text style={[styles.count, { color: colors.mutedForeground }]}>
                    {item.count} snippet{item.count !== 1 ? "s" : ""}
                  </Text>
                </View>
                <LanguageBadge language={item.lang} size="sm" />
                <Feather name="chevron-right" size={16} color={colors.mutedForeground} style={{ marginLeft: 4 }} />
              </Pressable>
            );
          }}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    paddingHorizontal: 16,
    paddingBottom: 14,
    borderBottomWidth: 1,
    gap: 4,
  },
  title: {
    fontSize: 28,
    fontWeight: "700",
    fontFamily: "Inter_700Bold",
  },
  sub: {
    fontSize: 13,
  },
  list: {
    paddingHorizontal: 16,
    paddingTop: 14,
    gap: 8,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 12,
    borderWidth: 1,
    padding: 14,
    gap: 12,
    marginBottom: 8,
  },
  dot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  rowContent: { flex: 1 },
  langName: {
    fontSize: 15,
    fontWeight: "600",
  },
  count: {
    fontSize: 13,
    marginTop: 2,
  },
  center: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    paddingHorizontal: 32,
  },
  emptyTitle: { fontSize: 18, fontWeight: "600", marginTop: 8 },
  emptyText: { fontSize: 14, textAlign: "center" },
});
