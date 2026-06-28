import AsyncStorage from "@react-native-async-storage/async-storage";
import React, { createContext, useCallback, useContext, useEffect, useState } from "react";

export interface Snippet {
  id: string;
  title: string;
  language: string;
  code: string;
  createdAt: number;
  updatedAt: number;
}

interface SnippetsContextType {
  snippets: Snippet[];
  addSnippet: (data: Omit<Snippet, "id" | "createdAt" | "updatedAt">) => Promise<Snippet>;
  updateSnippet: (id: string, data: Partial<Omit<Snippet, "id" | "createdAt" | "updatedAt">>) => Promise<void>;
  deleteSnippet: (id: string) => Promise<void>;
  getSnippet: (id: string) => Snippet | undefined;
  loading: boolean;
}

const SnippetsContext = createContext<SnippetsContextType | null>(null);

const STORAGE_KEY = "codesnap_snippets_v2";

const SAMPLE_SNIPPETS: Snippet[] = [
  {
    id: "sample1",
    title: "Async fetch with error handling",
    language: "typescript",
    code: `async function fetchUser(id: string): Promise<User | null> {
  try {
    const response = await fetch(\`/api/users/\${id}\`);
    if (!response.ok) {
      throw new Error(\`HTTP error: \${response.status}\`);
    }
    const data: User = await response.json();
    return data;
  } catch (error) {
    console.error("Failed to fetch user:", error);
    return null;
  }
}`,
    createdAt: Date.now() - 86400000 * 2,
    updatedAt: Date.now() - 86400000 * 2,
  },
  {
    id: "sample2",
    title: "SwiftUI view with state",
    language: "swift",
    code: `struct CounterView: View {
  @State private var count = 0

  var body: some View {
    VStack(spacing: 20) {
      Text("Count: \\(count)")
        .font(.largeTitle)
        .fontWeight(.bold)

      Button("Increment") {
        count += 1
      }
      .buttonStyle(.borderedProminent)
    }
    .padding()
  }
}`,
    createdAt: Date.now() - 86400000,
    updatedAt: Date.now() - 86400000,
  },
  {
    id: "sample3",
    title: "Python list comprehension",
    language: "python",
    code: `def filter_evens(numbers):
    """Return only even numbers from a list."""
    return [n for n in numbers if n % 2 == 0]

# Usage
nums = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]
evens = filter_evens(nums)
print(f"Even numbers: {evens}")  # [2, 4, 6, 8, 10]`,
    createdAt: Date.now() - 3600000,
    updatedAt: Date.now() - 3600000,
  },
  {
    id: "sample4",
    title: "Generic Stack implementation",
    language: "java",
    code: `import java.util.ArrayList;
import java.util.EmptyStackException;

public class Stack<T> {
    private final ArrayList<T> items = new ArrayList<>();

    public void push(T item) {
        items.add(item);
    }

    public T pop() {
        if (isEmpty()) throw new EmptyStackException();
        return items.remove(items.size() - 1);
    }

    public T peek() {
        if (isEmpty()) throw new EmptyStackException();
        return items.get(items.size() - 1);
    }

    public boolean isEmpty() {
        return items.isEmpty();
    }

    public int size() {
        return items.size();
    }
}`,
    createdAt: Date.now() - 1800000,
    updatedAt: Date.now() - 1800000,
  },
];

export function SnippetsProvider({ children }: { children: React.ReactNode }) {
  const [snippets, setSnippets] = useState<Snippet[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const stored = await AsyncStorage.getItem(STORAGE_KEY);
        if (stored) {
          setSnippets(JSON.parse(stored));
        } else {
          setSnippets(SAMPLE_SNIPPETS);
          await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(SAMPLE_SNIPPETS));
        }
      } catch {
        setSnippets(SAMPLE_SNIPPETS);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const persist = useCallback(async (updated: Snippet[]) => {
    setSnippets(updated);
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  }, []);

  const addSnippet = useCallback(
    async (data: Omit<Snippet, "id" | "createdAt" | "updatedAt">): Promise<Snippet> => {
      const now = Date.now();
      const snippet: Snippet = {
        ...data,
        id: now.toString() + Math.random().toString(36).substring(2, 9),
        createdAt: now,
        updatedAt: now,
      };
      await persist([snippet, ...snippets]);
      return snippet;
    },
    [snippets, persist]
  );

  const updateSnippet = useCallback(
    async (id: string, data: Partial<Omit<Snippet, "id" | "createdAt" | "updatedAt">>) => {
      const updated = snippets.map((s) =>
        s.id === id ? { ...s, ...data, updatedAt: Date.now() } : s
      );
      await persist(updated);
    },
    [snippets, persist]
  );

  const deleteSnippet = useCallback(
    async (id: string) => {
      await persist(snippets.filter((s) => s.id !== id));
    },
    [snippets, persist]
  );

  const getSnippet = useCallback(
    (id: string) => snippets.find((s) => s.id === id),
    [snippets]
  );

  return (
    <SnippetsContext.Provider
      value={{ snippets, addSnippet, updateSnippet, deleteSnippet, getSnippet, loading }}
    >
      {children}
    </SnippetsContext.Provider>
  );
}

export function useSnippets() {
  const ctx = useContext(SnippetsContext);
  if (!ctx) throw new Error("useSnippets must be used within SnippetsProvider");
  return ctx;
}
