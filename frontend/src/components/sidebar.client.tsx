"use client";

import { useTheme } from "next-themes";

export default function Sidebar() {
  const { theme, setTheme } = useTheme();

  return (
    <>
      {/* Mobile Header Navigation */}
      <header className="sticky top-0 z-50 flex h-16 items-center justify-between border-[var(--outline-variant)] border-b bg-[var(--surface-container-lowest)] px-4 md:hidden">
        <div className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[var(--primary)] font-bold font-display text-[var(--on-primary)] text-lg">
            iE
          </div>
          <h1 className="font-bold font-display text-[var(--primary)] text-xl">
            InsightED
          </h1>
        </div>
        <button
          onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
          className="rounded-full p-2 text-[var(--on-surface-variant)] transition-colors hover:bg-[var(--surface-variant)]"
        >
          <span className="material-symbols-outlined">
            {theme === "dark" ? "light_mode" : "dark_mode"}
          </span>
        </button>
      </header>

      {/* Desktop Sidebar Navigation */}
      <aside className="fixed top-0 left-0 z-40 hidden h-screen w-64 flex-col border-[var(--outline-variant)] border-r bg-[var(--surface-container-low)] p-4 md:flex">
        <div className="mb-6 flex items-center gap-3 px-2 pt-2">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-tr from-[var(--primary)] to-[var(--tertiary)] font-bold font-display text-white text-xl shadow-md">
            iE
          </div>
          <div>
            <h1 className="font-bold font-display text-[var(--primary)] text-xl leading-none">
              InsightED
            </h1>
            <p className="mt-1 font-semibold text-[10px] text-[var(--on-surface-variant)] uppercase tracking-widest">
              Classroom Intelligence
            </p>
          </div>
        </div>

        <nav className="flex flex-grow flex-col gap-1.5">
          <a
            href="#"
            className="flex items-center gap-3 rounded-xl bg-[var(--primary-container)] px-4 py-3 font-bold text-[var(--on-primary-container)] text-sm transition-all"
          >
            <span className="material-symbols-outlined fill">dashboard</span>
            <span>Dashboard</span>
          </a>
        </nav>

        <div className="mt-auto flex flex-col gap-1 border-[var(--outline-variant)] border-t pt-4">
          <button
            onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
            className="flex items-center gap-3 rounded-xl px-4 py-3 font-medium text-[var(--on-surface-variant)] text-sm transition-all hover:bg-[var(--surface-variant)]"
          >
            <span className="material-symbols-outlined">
              {theme === "dark" ? "light_mode" : "dark_mode"}
            </span>
            <span>{theme === "dark" ? "Light Mode" : "Dark Mode"}</span>
          </button>
        </div>
      </aside>
    </>
  );
}
