import { describe, expect, it } from "vitest";
import { persistTheme, readStoredTheme, resolveTheme, THEME_STORAGE_KEY, themeInitScript } from "./theme";

function memoryStorage(initial?: string) {
  const values = new Map<string, string>();
  if (initial !== undefined) values.set(THEME_STORAGE_KEY, initial);
  return {
    getItem: (key: string) => values.get(key) ?? null,
    setItem: (key: string, value: string) => void values.set(key, value),
  };
}

function blockedStorage(): never {
  throw new Error("storage is blocked");
}

// Runs the real pre-paint script against fake browser globals.
function runInitScript(getStorage: () => ReturnType<typeof memoryStorage>, prefersDark: boolean) {
  const dataset: { theme?: string } = {};
  const fakeWindow = {
    get localStorage() {
      return getStorage();
    },
    matchMedia: (query: string) => ({ matches: query === "(prefers-color-scheme: dark)" && prefersDark }),
  };
  new Function("window", "document", themeInitScript)(fakeWindow, { documentElement: { dataset } });
  return dataset.theme;
}

const cases = [
  { stored: undefined, prefersDark: true, expected: "dark" },
  { stored: undefined, prefersDark: false, expected: "light" },
  { stored: "sepia", prefersDark: true, expected: "dark" },
  { stored: "", prefersDark: false, expected: "light" },
  { stored: "light", prefersDark: true, expected: "light" },
  { stored: "dark", prefersDark: false, expected: "dark" },
];

describe("theme resolution", () => {
  it.each(cases)("resolves stored=$stored prefersDark=$prefersDark to $expected", ({ stored, prefersDark, expected }) => {
    const storage = memoryStorage(stored);
    expect(resolveTheme(readStoredTheme(() => storage), prefersDark)).toBe(expected);
  });

  it.each(cases)("pre-paint script agrees for stored=$stored prefersDark=$prefersDark", ({ stored, prefersDark, expected }) => {
    expect(runInitScript(() => memoryStorage(stored), prefersDark)).toBe(expected);
  });

  it("uses the system preference when storage is blocked", () => {
    expect(resolveTheme(readStoredTheme(blockedStorage), true)).toBe("dark");
    expect(runInitScript(blockedStorage, true)).toBe("dark");
  });
});

describe("theme persistence", () => {
  it.each(["light", "dark"] as const)("persists an explicit %s choice over the opposite system preference", (choice) => {
    const storage = memoryStorage();
    persistTheme(choice, () => storage);

    expect(storage.getItem(THEME_STORAGE_KEY)).toBe(choice);
    expect(resolveTheme(readStoredTheme(() => storage), choice === "light")).toBe(choice);
  });

  it("does not throw when storage is blocked", () => {
    expect(() => persistTheme("dark", blockedStorage)).not.toThrow();
  });
});
