"use client";

import { useLayoutEffect } from "react";
import { DARK_SCHEME_QUERY, persistTheme, readStoredTheme, resolveTheme } from "@/lib/theme";

const getStorage = () => window.localStorage;

export function ThemeToggle() {
  // Follow system changes while no choice is stored. The initial sync also restores the
  // attribute that React's development remount clears from <html>.
  useLayoutEffect(() => {
    const systemDark = window.matchMedia(DARK_SCHEME_QUERY);
    const sync = () => {
      document.documentElement.dataset.theme = resolveTheme(readStoredTheme(getStorage), systemDark.matches);
    };
    sync();
    systemDark.addEventListener("change", sync);
    return () => systemDark.removeEventListener("change", sync);
  }, []);

  function toggle() {
    const next = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
    document.documentElement.dataset.theme = next;
    persistTheme(next, getStorage);
  }

  // Both labels are rendered and CSS shows the one for the active theme, so the server
  // markup is correct before hydration.
  return (
    <button className="theme-toggle" type="button" onClick={toggle}>
      <span className="theme-to-dark" role="img" aria-label="Switch to dark theme">☾</span>
      <span className="theme-to-light" role="img" aria-label="Switch to light theme">☀</span>
    </button>
  );
}
