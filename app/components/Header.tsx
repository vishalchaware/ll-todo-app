"use client";

import { useTodoStore } from "@/app/lib/store/StoreProvider";

export function Header() {
  const search = useTodoStore((state) => state.search);
  const setSearch = useTodoStore((state) => state.setSearch);

  return (
    <header>
      <h1 className="text-4xl font-bold text-foreground mb-8 text-center">
        Todo App
      </h1>
      <div className="flex gap-2 mb-6">
        <input
          type="text"
          aria-label="Search todos"
          placeholder="Search todos..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="flex-1 min-w-0 px-4 py-2 border border-border rounded focus:outline-none focus:ring-2 focus:ring-black"
        />
        <button
          type="button"
          onClick={() => setSearch("")}
          className="px-6 py-2 border border-border rounded hover:bg-black hover:text-white transition-colors"
        >
          Clear search
        </button>
      </div>
    </header>
  );
}
