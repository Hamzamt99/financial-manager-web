"use client";

import { useEffect, useState } from "react";
import { useTheme } from "./ThemeContext";

const ICON_SIZE = "h-5 w-5";

export default function ThemeToggle() {
  const { theme, toggleTheme, isReady } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => setMounted(true), []);

  const label =
    theme === "dark" ? "Switch to light mode" : "Switch to dark mode";

  return (
    <button
      type="button"
      onClick={toggleTheme}
      className="inline-flex items-center gap-2 rounded-full border border-slate-200 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-slate-600 transition hover:border-slate-300 hover:bg-slate-100 hover:text-slate-900 dark:border-slate-700 dark:text-slate-300 dark:hover:border-slate-500 dark:hover:bg-slate-800 dark:hover:text-white"
      aria-label={label}
      title={label}
      disabled={!isReady}
    >
      <span className="sr-only">{label}</span>
      {mounted ? (
        theme === "dark" ? (
          <svg viewBox="0 0 24 24" className={ICON_SIZE} aria-hidden>
            <path
              fill="currentColor"
              d="M12 3a1 1 0 0 1 1 1v1.06A7.002 7.002 0 0 1 19 12h1a1 1 0 1 1 0 2h-1.06A7.002 7.002 0 0 1 13 19.94V21a1 1 0 1 1-2 0v-1.06A7.002 7.002 0 0 1 5 14H4a1 1 0 1 1 0-2h1.06A7.002 7.002 0 0 1 11 5.06V4a1 1 0 0 1 1-1Zm0 4a5 5 0 1 0 0 10a5 5 0 0 0 0-10Z"
            />
          </svg>
        ) : (
          <svg viewBox="0 0 24 24" className={ICON_SIZE} aria-hidden>
            <path
              fill="currentColor"
              d="M12 2a1 1 0 0 1 .86.49l.52.9a1 1 0 1 1-1.73 1l-.51-.9A1 1 0 0 1 12 2Zm5.657 3.343a1 1 0 0 1 0 1.414l-.9.9a1 1 0 0 1-1.414-1.414l.9-.9a1 1 0 0 1 1.414 0ZM12 6.25a5.75 5.75 0 1 1 0 11.5a5.75 5.75 0 0 1 0-11.5ZM4 11a1 1 0 1 1 0 2H3a1 1 0 1 1 0-2h1Zm16 0a1 1 0 1 1 0 2h-1a1 1 0 1 1 0-2h1ZM7.05 17.05a1 1 0 0 1 0 1.414l-.9.9a1 1 0 0 1-1.414-1.414l.9-.9a1 1 0 0 1 1.414 0ZM12 19a1 1 0 0 1 1 1v1.06a1 1 0 1 1-2 0V20a1 1 0 0 1 1-1Zm7.364-1.636a1 1 0 0 1-1.414 0l-.9-.9a1 1 0 0 1 1.414-1.414l.9.9a1 1 0 0 1 0 1.414Z"
            />
          </svg>
        )
      ) : null}
      <span className="hidden sm:inline">
        {theme === "dark" ? "Dark" : "Light"}
      </span>
    </button>
  );
}
