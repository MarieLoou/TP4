
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Panel } from "@/components/Panel";
import { BookGrid } from "@/components/BookGrid";
import { CatalogFilters } from "@/components/CatalogFilters";
import { ErrorView } from "@/components/ErrorView";
import { Spinner } from "@/components/Spinner";
import { bookQueries } from "@/api/queries";
import { visibleBooks, type Filters } from "@/domain/filters";

function App() {
  const [filters, setFilters] = useState<Filters>({
    q: "",
    genre: "tous",
    sort: "title",
  });
  const { data, isPending, isError, error, refetch } = useQuery(
    bookQueries.byGenre(filters.genre),
  );
  const books =
    data !== undefined
      ? visibleBooks(data, { ...filters, genre: "tous" })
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
          {isPending && <Spinner />}
          {isError && (
            <ErrorView
              error={error}
              onRetry={() => {
                void refetch();
              }}
            />
          )}
          {data !== undefined && !isError && (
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
