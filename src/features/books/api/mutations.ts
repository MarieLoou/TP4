import { useMutation, useQueryClient } from "@tanstack/react-query";
import type { Book } from "./schemas";
import { bookQueries } from "./queries";
import { borrowBook, returnBook } from "./books";

type BorrowInput = {
  id: string;
  userId: string;
};

export function useBorrowBook() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, userId }: BorrowInput) => borrowBook(id, userId),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: bookQueries.all() }),
  });
}

export function useReturnBook(userId: string) {
  const queryClient = useQueryClient();
  const queryKey = bookQueries.borrowedBy(userId).queryKey;

  return useMutation({
    mutationFn: (id: string) => returnBook(id),
    onMutate: async (id) => {
      await queryClient.cancelQueries({ queryKey });
      const previous = queryClient.getQueryData<Book[]>(queryKey);
      if (previous !== undefined) {
        queryClient.setQueryData<Book[]>(
          queryKey,
          previous.filter((book) => book.id !== id),
        );
      }
      return { previous };
    },
    onError: (_error, _id, context) => {
      if (context?.previous !== undefined) {
        queryClient.setQueryData(queryKey, context.previous);
      }
    },
    onSettled: () =>
      queryClient.invalidateQueries({ queryKey: bookQueries.all() }),
  });
}
