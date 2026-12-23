import { useInfiniteQuery } from "@tanstack/react-query";
import { fetchBooks } from "../api/books";
import { BookGrid } from "../components/BookGrid";
import { ErrorView } from "@/shared/ui/ErrorView";
import { Button } from "@/shared/ui/button";
import { Spinner } from "@/shared/ui/Spinner";

const PAGE_SIZE = "8";

export function NewReleasesPage() {
  const query = useInfiniteQuery({
    queryKey: ["books", "new-releases"],
    queryFn: ({ pageParam }) =>
      fetchBooks(
        { q: "", genre: "tous", sort: "-year", page: pageParam },
        PAGE_SIZE,
      ),
    initialPageParam: 1,
    getNextPageParam: (lastPage, _pages, lastPageParam) =>
      lastPageParam < lastPage.pages ? lastPageParam + 1 : undefined,
  });

  if (query.isPending) return <Spinner />;
  if (query.isError && !query.data) {
    return (
      <ErrorView
        error={query.error}
        onRetry={() => {
          void query.refetch();
        }}
      />
    );
  }

  const books = query.data.pages.flatMap((page) => page.data);

  return (
    <section className="grid gap-4">
      <h1>Nouveautés</h1>
      <BookGrid books={books} />
      {query.isFetchNextPageError && (
        <ErrorView
          error={query.error}
          onRetry={() => {
            void query.fetchNextPage();
          }}
        />
      )}
      {query.hasNextPage && (
        <Button
          type="button"
          disabled={query.isFetchingNextPage}
          onClick={() => void query.fetchNextPage()}
        >
          {query.isFetchingNextPage ? "Chargement…" : "Charger plus"}
        </Button>
      )}
    </section>
  );
}
