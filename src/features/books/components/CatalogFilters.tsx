import { useEffect, useState } from "react";
import { GENRES, GENRE_LABELS } from "../api/schemas";
import { SORTS, type CatalogSearch } from "../../pagination/search";

type CatalogFiltersProps = {
  search: CatalogSearch;
  onChange: (
    changes: Partial<Record<keyof CatalogSearch, string>>,
    options?: { replace?: boolean },
  ) => void;
};

export function CatalogFilters({ search, onChange }: CatalogFiltersProps) {
  const [query, setQuery] = useState(search.q);

  useEffect(() => {
    setQuery(search.q);
  }, [search.q]);

  useEffect(() => {
    if (query === search.q) return;

    const timeout = setTimeout(() => {
      onChange({ q: query }, { replace: true });
    }, 300);

    return () => clearTimeout(timeout);
  }, [onChange, query, search.q]);

  return (
    <div className="grid gap-4 sm:grid-cols-3">
      <label className="grid gap-1">
        Titre
        <input
          type="search"
          value={query}
          onChange={(event) => setQuery(event.currentTarget.value)}
          className="rounded-md border px-3 py-2"
        />
      </label>

      <label className="grid gap-1">
        Genre
        <select
          value={search.genre}
          onChange={(event) => onChange({ genre: event.currentTarget.value })}
          className="rounded-md border px-3 py-2"
        >
          <option value="tous">Tous les genres</option>
          {GENRES.map((genre) => (
            <option key={genre} value={genre}>
              {GENRE_LABELS[genre]}
            </option>
          ))}
        </select>
      </label>

      <label className="grid gap-1">
        Tri
        <select
          value={search.sort}
          onChange={(event) => onChange({ sort: event.currentTarget.value })}
          className="rounded-md border px-3 py-2"
        >
          <option value={SORTS[0]}>Titre (A → Z)</option>
          <option value={SORTS[1]}>Plus récents</option>
        </select>
      </label>
    </div>
  );
}
