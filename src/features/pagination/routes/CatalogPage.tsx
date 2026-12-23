import { useCallback } from "react";
import { useQuery } from "@tanstack/react-query";
import { useSearchParams } from "react-router";
import { bookQueries } from "../../books/api/queries";
import { BookGrid } from "../../books/components/BookGrid";
import { CatalogFilters } from "../../books/components/CatalogFilters";
import { Pagination } from "../../books/components/Pagination";
import { ErrorView } from "@/shared/ui/ErrorView";
import { Panel } from "@/shared/ui/Panel";
import { Spinner } from "@/shared/ui/Spinner";
import {
  DEFAULT_PARAMS,
  parseCatalogSearch,
  type CatalogSearch,
} from "../search";

type SearchChanges = Partial<Record<keyof CatalogSearch, string>>;
type SearchOptions = { replace?: boolean };

const bookPluralRules = new Intl.PluralRules("fr");

export function CatalogPage() {
  const [params, setParams] = useSearchParams();
  const search = parseCatalogSearch(params);

  const changeSearch = useCallback(
    (changes: SearchChanges, options: SearchOptions = {}) => {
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
    },
    [setParams],
  );
  const changeFilter = useCallback(
    (changes: SearchChanges, options?: SearchOptions) =>
      changeSearch({ ...changes, page: "1" }, options),
    [changeSearch],
  );

  const { data, isPending, isError, error, refetch, isPlaceholderData } =
    useQuery(bookQueries.list(search));

  return (
    <Panel title="Catalogue">
      <div className="grid gap-4">
        <CatalogFilters
          search={search}
          onChange={changeFilter}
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
              {data.items}{" "}
              {bookPluralRules.select(data.items) === "one" ? "livre" : "livres"}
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
