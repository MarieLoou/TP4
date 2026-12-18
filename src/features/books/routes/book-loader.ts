import { data, type LoaderFunctionArgs } from "react-router";
import type { QueryClient } from "@tanstack/react-query";
import { HttpError } from "@/shared/api/http";
import { bookQueries } from "../api/queries";

export function bookLoader(queryClient: QueryClient) {
  return async ({ params }: LoaderFunctionArgs) => {
    const id = params.bookId;
    if (!id) throw data("Ce livre n'existe pas.", { status: 404 });

    try {
      await queryClient.ensureQueryData(bookQueries.detail(id));
    } catch (error) {
      if (error instanceof HttpError && error.status === 404) {
        throw data("Ce livre n'existe pas.", { status: 404 });
      }
      throw error;
    }

    return null;
  };
}
