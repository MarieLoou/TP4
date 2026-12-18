
import { useState } from "react";
import { Panel } from "@/components/Panel";
import { BookGrid } from "@/components/BookGrid";
import { CatalogFilters } from "@/components/CatalogFilters";
import { ErrorView } from "@/components/ErrorView";
import { Spinner } from "@/components/Spinner";
import { useBooks } from "@/hooks/useBooks";
import { visibleBooks, type Filters } from "@/domain/filters";

function App() {
  const [filters, setFilters] = useState<Filters>({
    q: "",
    genre: "tous",
    sort: "title",
  });
  const { state, retry } = useBooks(filters.genre);
  const books =
    state.status === "success"
      ? visibleBooks(state.books, { ...filters, genre: "tous" })
      : [];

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
          {state.status === "loading" && <Spinner />}
          {state.status === "error" && (
            <ErrorView error={state.error} onRetry={retry} />
          )}
          {state.status === "success" && (
            <>
              <p>
                {books.length} {books.length === 1 ? "livre" : "livres"}
              </p>
              <BookGrid books={books} />
            </>
          )}
        </div>
      </Panel>
    </main>
  );
}

export default App
