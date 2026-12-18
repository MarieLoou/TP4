import { GENRES, GENRE_LABELS } from "@/domain/book";
import {
  parseGenre,
  parseSort,
  SORTS,
  type Filters,
} from "@/domain/filters";

type CatalogFiltersProps = {
  filters: Filters;
  onChange: (changes: Partial<Filters>) => void;
};

export function CatalogFilters({ filters, onChange }: CatalogFiltersProps) {
  return (
    <div className="grid gap-4 sm:grid-cols-3">
      <label className="grid gap-1">
        Titre
        <input
          type="search"
          value={filters.q}
          onChange={(event) => onChange({ q: event.currentTarget.value })}
          className="rounded-md border px-3 py-2"
        />
      </label>

      <label className="grid gap-1">
        Genre
        <select
          value={filters.genre}
          onChange={(event) =>
            onChange({ genre: parseGenre(event.currentTarget.value) })
          }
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
          value={filters.sort}
          onChange={(event) =>
            onChange({ sort: parseSort(event.currentTarget.value) })
          }
          className="rounded-md border px-3 py-2"
        >
          <option value={SORTS[0]}>Titre (A → Z)</option>
          <option value={SORTS[1]}>Plus récents</option>
        </select>
      </label>
    </div>
  );
}
