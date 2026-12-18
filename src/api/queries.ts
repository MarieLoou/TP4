import { queryOptions } from "@tanstack/react-query";
import { fetchBooksByGenre } from "@/api/books";
import type { Genre } from "@/domain/book";

export const bookQueries = {
  all: () => ["books"] as const,
  byGenre: (genre: Genre | "tous") =>
    queryOptions({
      queryKey: [...bookQueries.all(), "list", genre],
      queryFn: () => fetchBooksByGenre(genre),
    }),
};
