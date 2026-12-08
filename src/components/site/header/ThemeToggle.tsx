import { Moon, Sun } from "lucide-react";
import { useEffect, useState } from "react";

export type SiteTheme = "light" | "dark";
const STORAGE_KEY = "enice-site-theme";

function currentTheme(): SiteTheme {
  return document.documentElement.classList.contains("theme-light") ? "light" : "dark";
}

/** Persistent, accessible public-site theme control. The CMS deliberately does not use it. */
export function ThemeToggle({
  compact = false,
  onToggle,
}: {
  compact?: boolean;
  onToggle?: () => void;
}) {
  const [theme, setTheme] = useState<SiteTheme>("light");

  useEffect(() => {
    setTheme(currentTheme());
  }, []);

  function toggleTheme() {
    const next: SiteTheme = theme === "light" ? "dark" : "light";
    document.documentElement.classList.toggle("theme-light", next === "light");
    document.documentElement.style.colorScheme = next;
    document
      .querySelector('meta[name="theme-color"]')
      ?.setAttribute("content", next === "light" ? "#ffffff" : "#05070d");
    window.localStorage.setItem(STORAGE_KEY, next);
    setTheme(next);
    onToggle?.();
  }

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={`Switch to ${theme === "light" ? "dark" : "light"} mode`}
      title={`Switch to ${theme === "light" ? "dark" : "light"} mode`}
      className={`inline-flex h-10 items-center justify-center gap-2 rounded-md border border-border text-foreground transition-colors hover:bg-surface-2 ${compact ? "w-10" : "px-3"}`}
    >
      {theme === "light" ? (
        <Moon aria-hidden className="h-4 w-4" />
      ) : (
        <Sun aria-hidden className="h-4 w-4" />
      )}
      {!compact && (
        <span className="text-xs font-medium">
          {theme === "light" ? "Dark mode" : "Light mode"}
        </span>
      )}
    </button>
  );
}
