import React, { useMemo } from "react";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { useColors } from "@/hooks/useColors";

type TokenType = "keyword" | "string" | "comment" | "number" | "function" | "type" | "plain";

interface Token {
  type: TokenType;
  value: string;
}

const KEYWORDS: Record<string, string[]> = {
  javascript: ["const", "let", "var", "function", "return", "if", "else", "for", "while", "class", "import", "export", "default", "async", "await", "new", "this", "true", "false", "null", "undefined", "typeof", "instanceof", "try", "catch", "finally", "throw", "switch", "case", "break", "continue", "of", "in", "from", "extends", "yield", "delete", "void"],
  typescript: ["const", "let", "var", "function", "return", "if", "else", "for", "while", "class", "import", "export", "default", "async", "await", "new", "this", "true", "false", "null", "undefined", "typeof", "instanceof", "try", "catch", "finally", "throw", "switch", "case", "break", "continue", "of", "in", "from", "extends", "interface", "type", "enum", "implements", "readonly", "private", "public", "protected", "abstract", "as", "keyof", "infer", "yield", "delete", "void", "namespace", "declare", "module", "satisfies"],
  python: ["def", "class", "import", "from", "return", "if", "elif", "else", "for", "while", "with", "as", "try", "except", "finally", "raise", "and", "or", "not", "in", "is", "None", "True", "False", "lambda", "yield", "async", "await", "global", "nonlocal", "pass", "break", "continue", "del", "print", "self"],
  swift: ["let", "var", "func", "class", "struct", "enum", "protocol", "import", "return", "if", "else", "for", "while", "switch", "case", "default", "break", "continue", "guard", "in", "where", "as", "is", "self", "Self", "super", "init", "deinit", "true", "false", "nil", "async", "await", "throws", "try", "catch", "throw", "public", "private", "internal", "fileprivate", "open", "final", "override", "static", "mutating", "lazy", "typealias", "extension", "some", "any"],
  go: ["func", "var", "const", "type", "struct", "interface", "import", "package", "return", "if", "else", "for", "range", "switch", "case", "default", "break", "continue", "go", "defer", "select", "chan", "map", "make", "new", "nil", "true", "false", "error", "string", "int", "bool", "float64", "append", "len"],
  rust: ["fn", "let", "mut", "const", "static", "struct", "enum", "impl", "trait", "use", "mod", "pub", "return", "if", "else", "for", "while", "loop", "match", "in", "where", "as", "self", "Self", "super", "crate", "true", "false", "None", "Some", "Ok", "Err", "async", "await", "move", "ref", "type", "dyn", "box", "unsafe", "extern"],
  java: ["public", "private", "protected", "class", "interface", "extends", "implements", "import", "package", "return", "if", "else", "for", "while", "switch", "case", "default", "break", "continue", "new", "this", "super", "static", "final", "abstract", "void", "true", "false", "null", "try", "catch", "finally", "throw", "throws", "instanceof", "int", "long", "double", "boolean", "String"],
  bash: ["if", "then", "else", "elif", "fi", "for", "do", "done", "while", "case", "esac", "function", "return", "export", "echo", "cd", "ls", "grep", "sed", "awk", "local", "source", "exit"],
};

const TYPE_PATTERNS: Record<string, RegExp> = {
  typescript: /\b(string|number|boolean|object|any|void|never|unknown|Array|Promise|Record|Partial|Required|Pick|Omit|Readonly|Map|Set|Date|Error|Event)\b/,
  swift: /\b(String|Int|Double|Float|Bool|Void|Array|Dictionary|Set|Optional|Error|Data|URL|Date|UUID|Character|UInt|NSString|UIView|UIViewController)\b/,
  java: /\b(String|Integer|Long|Double|Boolean|Object|List|Map|Set|Optional|Stream|Exception|Thread|Runnable|Comparable|Iterable|Iterator|Collection|ArrayList|HashMap|HashSet)\b/,
};

function tokenizeLine(line: string, language: string): Token[] {
  const tokens: Token[] = [];
  let remaining = line;

  const keywords = new Set(KEYWORDS[language] ?? KEYWORDS["javascript"]);
  const typePattern = TYPE_PATTERNS[language];

  const commentPrefixes: Record<string, string[]> = {
    javascript: ["//"],
    typescript: ["//"],
    swift: ["//"],
    go: ["//"],
    rust: ["//"],
    java: ["//"],
    python: ["#"],
    bash: ["#"],
    css: [],
    html: [],
    json: [],
  };
  const lineCommentPrefixes = commentPrefixes[language] ?? ["//"];

  while (remaining.length > 0) {
    // Line comment
    for (const prefix of lineCommentPrefixes) {
      if (remaining.startsWith(prefix)) {
        tokens.push({ type: "comment", value: remaining });
        remaining = "";
        break;
      }
    }
    if (remaining.length === 0) break;

    // String (double quote)
    if (remaining[0] === '"' || remaining[0] === "'") {
      const quote = remaining[0];
      let i = 1;
      while (i < remaining.length) {
        if (remaining[i] === "\\" && i + 1 < remaining.length) {
          i += 2;
        } else if (remaining[i] === quote) {
          i++;
          break;
        } else {
          i++;
        }
      }
      tokens.push({ type: "string", value: remaining.slice(0, i) });
      remaining = remaining.slice(i);
      continue;
    }

    // Template literal
    if (remaining[0] === "`") {
      let i = 1;
      while (i < remaining.length) {
        if (remaining[i] === "\\" && i + 1 < remaining.length) {
          i += 2;
        } else if (remaining[i] === "`") {
          i++;
          break;
        } else {
          i++;
        }
      }
      tokens.push({ type: "string", value: remaining.slice(0, i) });
      remaining = remaining.slice(i);
      continue;
    }

    // Number
    const numMatch = remaining.match(/^-?\d+(\.\d+)?([eE][+-]?\d+)?/);
    if (numMatch) {
      tokens.push({ type: "number", value: numMatch[0] });
      remaining = remaining.slice(numMatch[0].length);
      continue;
    }

    // Word (keyword, type, function, or plain)
    const wordMatch = remaining.match(/^[a-zA-Z_$][a-zA-Z0-9_$]*/);
    if (wordMatch) {
      const word = wordMatch[0];
      let type: TokenType = "plain";

      if (keywords.has(word)) {
        type = "keyword";
      } else if (typePattern && typePattern.test(word)) {
        type = "type";
      } else {
        const afterWord = remaining.slice(word.length).trimStart();
        if (afterWord.startsWith("(")) {
          type = "function";
        }
      }

      tokens.push({ type, value: word });
      remaining = remaining.slice(word.length);
      continue;
    }

    // Single char
    tokens.push({ type: "plain", value: remaining[0] });
    remaining = remaining.slice(1);
  }

  return tokens;
}

interface Props {
  code: string;
  language: string;
  fontSize?: number;
  maxHeight?: number;
}

export default function CodeViewer({ code, language, fontSize = 13, maxHeight }: Props) {
  const colors = useColors();

  const tokenColors: Record<TokenType, string> = {
    keyword: colors.syntaxKeyword ?? "#569CD6",
    string: colors.syntaxString ?? "#CE9178",
    comment: colors.syntaxComment ?? "#6A9955",
    number: colors.syntaxNumber ?? "#B5CEA8",
    function: colors.syntaxFunction ?? "#DCDCAA",
    type: colors.syntaxType ?? "#4EC9B0",
    plain: colors.syntaxPlain ?? "#D4D4D4",
  };

  const lines = useMemo(() => code.split("\n"), [code]);
  const lineCount = lines.length;
  const lineNumWidth = lineCount >= 100 ? 36 : lineCount >= 10 ? 28 : 20;

  return (
    <ScrollView
      horizontal
      style={[styles.container, { backgroundColor: colors.syntaxBackground ?? "#1E1E1E", maxHeight }]}
      contentContainerStyle={styles.content}
      showsHorizontalScrollIndicator={false}
    >
      <View style={styles.lineNumbers}>
        {lines.map((_, i) => (
          <Text
            key={i}
            style={[styles.lineNum, { color: "#495057", fontSize, width: lineNumWidth }]}
          >
            {i + 1}
          </Text>
        ))}
      </View>
      <View style={styles.codeArea}>
        {lines.map((line, i) => {
          const tokens = tokenizeLine(line, language);
          return (
            <View key={i} style={styles.codeLine}>
              {tokens.map((token, j) => (
                <Text
                  key={j}
                  style={{
                    color: tokenColors[token.type],
                    fontSize,
                    fontFamily: "Courier",
                    lineHeight: fontSize * 1.6,
                  }}
                >
                  {token.value}
                </Text>
              ))}
              {tokens.length === 0 && (
                <Text style={{ fontSize, lineHeight: fontSize * 1.6 }}> </Text>
              )}
            </View>
          );
        })}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    borderRadius: 10,
  },
  content: {
    flexDirection: "row",
    padding: 16,
  },
  lineNumbers: {
    marginRight: 12,
    alignItems: "flex-end",
  },
  lineNum: {
    fontFamily: "Courier",
    lineHeight: 13 * 1.6,
    textAlign: "right",
  },
  codeArea: {
    flex: 1,
  },
  codeLine: {
    flexDirection: "row",
    flexWrap: "wrap",
  },
});
