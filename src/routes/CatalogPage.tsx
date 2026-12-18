import { useQuery } from "@tanstack/react-query";
import { useSearchParams } from "react-router";
import { bookQueries } from "@/api/queries";
import { BookGrid } from "@/components/BookGrid";
import { CatalogFilters } from "@/components/CatalogFilters";
import { ErrorView } from "@/components/ErrorView";
import { Pagination } from "@/components/Pagination";
import { Panel } from "@/components/Panel";
import { Spinner } from "@/components/Spinner";
import {
  DEFAULT_PARAMS,
  parseCatalogSearch,
  type CatalogSearch,
} from "@/search";

type SearchChanges = Partial<Record<keyof CatalogSearch, string>>;
type SearchOptions = { replace?: boolean };

export function CatalogPage() {
  const [params, setParams] = useSearchParams();
  const search = parseCatalogSearch(params);

  function changeSearch(changes: SearchChanges, options: SearchOptions = {}) {
    setParams(
      (previous) => {
        const next = new URLSearchParams(previous);

        for (const [key, value] of Object.entries(changes)) {
          if (typeof value !== "string") continue;
          if (value.trim() === "" || value === DEFAULT_PARAMS[key]) {
            next.delete(key);
          } else {
            next.set(key, value);
          }
        }

        return next;
      },
      options,
    );
  }

  const { data, isPending, isError, error, refetch, isPlaceholderData } =
    useQuery(bookQueries.list(search));

  return (
    <Panel title="Catalogue">
      <div className="grid gap-4">
        <CatalogFilters
          search={search}
          onChange={(changes, options) =>
            changeSearch({ ...changes, page: "1" }, options)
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
              {data.items} {data.items === 1 ? "livre" : "livres"}
            </p>
            <div className={isPlaceholderData ? "opacity-50" : undefined}>
              <BookGrid books={data.data} />
            </div>
            <Pagination
              page={search.page}
              pages={data.pages}
              onPageChange={(page) => changeSearch({ page: String(page) })}
            />
          </>
        )}
      </div>
    </Panel>
  );
}
