import { queryOptions } from "@tanstack/react-query";
import { fetchBookById, fetchBooksByGenre } from "@/api/books";
import type { Genre } from "@/domain/book";

export const bookQueries = {
  all: () => ["books"] as const,
  byGenre: (genre: Genre | "tous") =>
    queryOptions({
      queryKey: [...bookQueries.all(), "list", genre],
      queryFn: () => fetchBooksByGenre(genre),
    }),
  detail: (id: string) =>
    queryOptions({
      queryKey: [...bookQueries.all(), "detail", id],
      queryFn: () => fetchBookById(id),
    }),
};
