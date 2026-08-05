"use client";

import Link from "next/link";
import { useTheme } from "next-themes";

export default function Sidebar() {
  const { theme, setTheme } = useTheme();

  return (
    <>
      <header className="sticky top-0 z-50 flex h-16 items-center justify-between border-(--outline-variant) border-b bg-(--surface-container-lowest) px-4 md:hidden">
        <div className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-(--primary) font-bold font-display text-(--on-primary) text-lg">
            iE
          </div>
          <h1 className="font-bold font-display text-(--primary) text-xl">
            InsightED
          </h1>
        </div>
        <button
          type="button"
          onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
          className="rounded-full p-2 text-(--on-surface-variant) transition-colors hover:bg-(--surface-variant)"
        >
          <span className="material-symbols-outlined">
            {theme === "dark" ? "light_mode" : "dark_mode"}
          </span>
        </button>
      </header>

      {/* Desktop Sidebar Navigation */}
      <aside className="fixed top-0 left-0 z-40 hidden h-screen w-64 flex-col border-(--outline-variant) border-r bg-(--surface-container-low) p-4 md:flex">
        <div className="mb-6 flex items-center gap-3 px-2 pt-2">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-linear-to-tr from-(--primary) to-(--tertiary) font-bold font-display text-white text-xl shadow-md">
            iE
          </div>
          <div>
            <h1 className="font-bold font-display text-(--primary) text-xl leading-none">
              InsightED
            </h1>
            <p className="mt-1 font-semibold text-(--on-surface-variant) text-[10px] uppercase tracking-widest">
              Classroom Intelligence
            </p>
          </div>
        </div>

        <nav className="flex grow flex-col gap-1.5">
          <Link
            href="/"
            className="flex items-center gap-3 rounded-xl bg-(--primary-container) px-4 py-3 font-bold text-(--on-primary-container) text-sm transition-all"
          >
            <span className="material-symbols-outlined fill">dashboard</span>
            <span>Dashboard</span>
          </Link>
        </nav>

        <div className="mt-auto flex flex-col gap-1 border-(--outline-variant) border-t pt-4">
          <button
            type="button"
            onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
            className="flex items-center gap-3 rounded-xl px-4 py-3 font-medium text-(--on-surface-variant) text-sm transition-all hover:bg-(--surface-variant)"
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
