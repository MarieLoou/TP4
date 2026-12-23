import type { CatalogSearch } from "@/features/pagination/search";
import { useDebounced } from "@/shared/hooks/useDebounced";
import { useEffect, useState } from "react";
import type { CatalogFiltersProps } from "./CatalogFilters";

type SearchFilterProps = {
  search: CatalogSearch;
  onChange: CatalogFiltersProps["onChange"];
};

export default function SearchFilter({ search, onChange }: SearchFilterProps) {
  const [query, setQuery] = useState(search.q);
  const debouncedQuery = useDebounced(query, 300);

  useEffect(() => {
    if (debouncedQuery !== search.q) {
      onChange({ q: debouncedQuery }, { replace: true });
    }
  }, [debouncedQuery, onChange, search.q]);

  return (
    <label className="grid gap-1">
      Titre
      <input
        type="search"
        value={query}
        onChange={(event) => setQuery(event.currentTarget.value)}
        className="rounded-md border px-3 py-2"
      />
    </label>
  );
}