"use client";

import { useEffect, useState } from "react";
import { Sun, Moon } from "lucide-react";

export default function ThemeToggle() {
  const [theme, setTheme] = useState<"light" | "dark">("light");
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    const savedTheme = localStorage.getItem("theme") as "light" | "dark" | null;
    const systemTheme = window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
    const initialTheme = savedTheme || systemTheme;
    
    setTheme(initialTheme);
    if (initialTheme === "dark") {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
    setMounted(true);
  }, []);

  const toggleTheme = () => {
    const nextTheme = theme === "light" ? "dark" : "light";
    setTheme(nextTheme);
    localStorage.setItem("theme", nextTheme);
    if (nextTheme === "dark") {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
  };

  if (!mounted) {
    return (
      <div className="w-9 h-9 rounded-xl bg-white/[0.04] dark:bg-slate-900/50 animate-pulse shrink-0 border border-transparent" />
    );
  }

  return (
    <button
      onClick={toggleTheme}
      className="p-2 rounded-xl text-[var(--text-muted)] hover:text-[var(--text-secondary)] dark:hover:text-slate-200 hover:bg-white/[0.04] dark:hover:bg-slate-900 transition-colors btn-premium flex items-center justify-center shrink-0 border border-transparent hover:border-[var(--glass-border)] dark:hover:border-slate-800"
      title={theme === "light" ? "Beralih ke Mode Gelap" : "Beralih ke Mode Terang"}
    >
      {theme === "light" ? (
        <Moon className="h-5 w-5 text-[var(--text-muted)] dark:text-slate-400" />
      ) : (
        <Sun className="h-5 w-5 text-[var(--accent-warning)]" />
      )}
    </button>
  );
}
