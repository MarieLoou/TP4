import { useEffect, useState } from "react";
import { fetchBooksByGenre } from "@/api/books";
import type { Book, Genre } from "@/domain/book";

type BooksState =
  | { status: "loading" }
  | { status: "error"; error: unknown }
  | { status: "success"; books: Book[] };

type BooksResult = {
  genre: Genre | "tous";
  attempt: number;
  state: Exclude<BooksState, { status: "loading" }>;
};

export function useBooks(genre: Genre | "tous") {
  const [attempt, setAttempt] = useState(0);
  const [result, setResult] = useState<BooksResult | null>(null);
  const state: BooksState =
    result?.genre === genre && result.attempt === attempt
      ? result.state
      : { status: "loading" };

  useEffect(() => {
    let ignore = false;

    fetchBooksByGenre(genre)
      .then((books) => {
        if (!ignore) {
          setResult({
            genre,
            attempt,
            state: { status: "success", books },
          });
        }
      })
      .catch((error: unknown) => {
        if (!ignore) {
          setResult({
            genre,
            attempt,
            state: { status: "error", error },
          });
        }
      });

    return () => {
      ignore = true;
    };
  }, [genre, attempt]);

  return {
    state,
    retry: () => setAttempt((previous) => previous + 1),
  };
}
