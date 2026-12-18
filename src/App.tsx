
import { useState } from "react";
import { Panel } from "@/components/Panel";
import { BookGrid } from "@/components/BookGrid";
import { CatalogFilters } from "@/components/CatalogFilters";
import { SAMPLE_BOOKS } from "@/data/sample";
import { visibleBooks, type Filters } from "@/domain/filters";

function App() {
  const [filters, setFilters] = useState<Filters>({
    q: "",
    genre: "tous",
    sort: "title",
  });
  const books = visibleBooks(SAMPLE_BOOKS, filters);

  return (
    <main className="mx-auto max-w-7xl p-4">
      <Panel title="Catalogue">
        <div className="grid gap-4">
          <CatalogFilters
            filters={filters}
            onChange={(changes) =>
              setFilters((previous) => ({ ...previous, ...changes }))
            }
          />
          <p>
            {books.length} {books.length === 1 ? "livre" : "livres"}
          </p>
          <BookGrid books={books} />
        </div>
      </Panel>
    </main>
  );
}

export default App
