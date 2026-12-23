export type Theme = "light" | "dark";

export const THEME_STORAGE_KEY = "reel-good-theme";
export const DARK_SCHEME_QUERY = "(prefers-color-scheme: dark)";

export function resolveTheme(stored: string | null, prefersDark: boolean): Theme {
  if (stored === "light" || stored === "dark") return stored;
  return prefersDark ? "dark" : "light";
}

// Storage is passed as a getter because reading window.localStorage itself throws when a
// browser blocks site data.
export function readStoredTheme(getStorage: () => Pick<Storage, "getItem">): string | null {
  try {
    return getStorage().getItem(THEME_STORAGE_KEY);
  } catch {
    return null;
  }
}

export function persistTheme(theme: Theme, getStorage: () => Pick<Storage, "setItem">): void {
  try {
    getStorage().setItem(THEME_STORAGE_KEY, theme);
  } catch {
    // The choice still applies to the current page.
  }
}

// Inlined in <head> so the theme is set before first paint. It cannot import the functions
// above, so theme.test.ts runs both against the same cases.
export const themeInitScript = `(function(){var t=null;try{t=window.localStorage.getItem("${THEME_STORAGE_KEY}")}catch(e){}if(t!=="light"&&t!=="dark")t=window.matchMedia("${DARK_SCHEME_QUERY}").matches?"dark":"light";document.documentElement.dataset.theme=t})()`;
