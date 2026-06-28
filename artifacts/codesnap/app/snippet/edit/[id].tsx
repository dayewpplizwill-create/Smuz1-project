import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { router, useLocalSearchParams } from "expo-router";
import React, { useState } from "react";
import {
  ActivityIndicator,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useSnippets } from "@/contexts/SnippetsContext";
import { useColors } from "@/hooks/useColors";
import { SUPPORTED_LANGUAGES, LanguageFullName } from "@/components/LanguageBadge";

export default function EditSnippetScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { getSnippet, updateSnippet } = useSnippets();
  const snippet = getSnippet(id);

  const [title, setTitle] = useState(snippet?.title ?? "");
  const [language, setLanguage] = useState(snippet?.language ?? "typescript");
  const [code, setCode] = useState(snippet?.code ?? "");
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState<{ title?: string; code?: string }>({});

  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const bottomPad = Platform.OS === "web" ? 34 : insets.bottom;

  if (!snippet) {
    return (
      <View style={[styles.center, { backgroundColor: colors.background }]}>
        <Text style={{ color: colors.mutedForeground }}>Snippet not found</Text>
        <Pressable onPress={() => router.back()}>
          <Text style={{ color: colors.primary, marginTop: 8 }}>Go back</Text>
        </Pressable>
      </View>
    );
  }

  const validate = () => {
    const errs: { title?: string; code?: string } = {};
    if (!title.trim()) errs.title = "Title is required";
    if (!code.trim()) errs.code = "Code is required";
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSave = async () => {
    if (!validate()) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      return;
    }
    setSaving(true);
    try {
      await updateSnippet(id, { title: title.trim(), language, code: code.trim() });
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      router.back();
    } finally {
      setSaving(false);
    }
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={[styles.header, { paddingTop: topPad + 4, borderBottomColor: colors.border }]}>
        <Pressable
          onPress={() => router.back()}
          style={({ pressed }) => [styles.navBtn, { opacity: pressed ? 0.6 : 1 }]}
          hitSlop={8}
        >
          <Feather name="x" size={22} color={colors.foreground} />
        </Pressable>
        <Text style={[styles.headerTitle, { color: colors.foreground }]}>Edit Snippet</Text>
        <Pressable
          onPress={handleSave}
          disabled={saving}
          style={({ pressed }) => [
            styles.saveBtn,
            { backgroundColor: colors.primary, opacity: pressed || saving ? 0.7 : 1 },
          ]}
        >
          {saving ? (
            <ActivityIndicator color={colors.primaryForeground} size="small" />
          ) : (
            <Text style={[styles.saveBtnText, { color: colors.primaryForeground }]}>Save</Text>
          )}
        </Pressable>
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[styles.scrollContent, { paddingBottom: bottomPad + 40 }]}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.field}>
          <Text style={[styles.label, { color: colors.mutedForeground }]}>TITLE</Text>
          <TextInput
            value={title}
            onChangeText={(t) => {
              setTitle(t);
              if (errors.title) setErrors((e) => ({ ...e, title: undefined }));
            }}
            placeholder="Snippet title"
            placeholderTextColor={colors.mutedForeground}
            style={[
              styles.input,
              {
                color: colors.foreground,
                backgroundColor: colors.secondary,
                borderColor: errors.title ? colors.destructive : colors.border,
              },
            ]}
          />
          {errors.title && (
            <Text style={[styles.error, { color: colors.destructive }]}>{errors.title}</Text>
          )}
        </View>

        <View style={styles.field}>
          <Text style={[styles.label, { color: colors.mutedForeground }]}>LANGUAGE</Text>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.langScroll}
          >
            {SUPPORTED_LANGUAGES.map((lang) => {
              const active = lang === language;
              return (
                <Pressable
                  key={lang}
                  onPress={() => {
                    setLanguage(lang);
                    Haptics.selectionAsync();
                  }}
                  style={({ pressed }) => [
                    styles.langChip,
                    {
                      backgroundColor: active ? colors.primary : colors.secondary,
                      borderColor: active ? colors.primary : colors.border,
                      opacity: pressed ? 0.7 : 1,
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.langChipText,
                      { color: active ? colors.primaryForeground : colors.foreground },
                    ]}
                  >
                    <LanguageFullName language={lang} />
                  </Text>
                </Pressable>
              );
            })}
          </ScrollView>
        </View>

        <View style={styles.field}>
          <Text style={[styles.label, { color: colors.mutedForeground }]}>CODE</Text>
          <TextInput
            value={code}
            onChangeText={(t) => {
              setCode(t);
              if (errors.code) setErrors((e) => ({ ...e, code: undefined }));
            }}
            placeholder="// Your code..."
            placeholderTextColor={colors.mutedForeground}
            style={[
              styles.codeInput,
              {
                color: colors.syntaxPlain ?? "#D4D4D4",
                backgroundColor: colors.syntaxBackground ?? "#1E1E1E",
                borderColor: errors.code ? colors.destructive : colors.border,
                fontFamily: "Courier",
              },
            ]}
            multiline
            autoCapitalize="none"
            autoCorrect={false}
            spellCheck={false}
            textAlignVertical="top"
          />
          {errors.code && (
            <Text style={[styles.error, { color: colors.destructive }]}>{errors.code}</Text>
          )}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  center: { flex: 1, alignItems: "center", justifyContent: "center" },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingBottom: 12,
    borderBottomWidth: 1,
  },
  navBtn: { padding: 6 },
  headerTitle: { fontSize: 17, fontWeight: "600", fontFamily: "Inter_600SemiBold" },
  saveBtn: {
    paddingHorizontal: 18,
    paddingVertical: 8,
    borderRadius: 20,
    minWidth: 64,
    alignItems: "center",
  },
  saveBtnText: { fontSize: 15, fontWeight: "600" },
  scroll: { flex: 1 },
  scrollContent: { padding: 16, gap: 20 },
  field: { gap: 8 },
  label: { fontSize: 11, fontWeight: "600", letterSpacing: 0.8 },
  input: {
    borderRadius: 10,
    borderWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 15,
  },
  error: { fontSize: 12 },
  langScroll: { gap: 8 },
  langChip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
  },
  langChipText: { fontSize: 14, fontWeight: "500" },
  codeInput: {
    borderRadius: 10,
    borderWidth: 1,
    padding: 14,
    fontSize: 13,
    lineHeight: 20,
    minHeight: 220,
  },
});
