import {
  QueryClientProvider,
  type QueryClient,
} from "@tanstack/react-query";
import { ReactQueryDevtools } from "@tanstack/react-query-devtools";
import { RouterProvider } from "react-router/dom";
import type { ComponentProps } from "react";

type AppProps = {
  queryClient: QueryClient;
  router: ComponentProps<typeof RouterProvider>["router"];
};

export function App({ queryClient, router }: AppProps) {


  return (
    <QueryClientProvider client={queryClient}>
      <RouterProvider router={router} />
      <ReactQueryDevtools buttonPosition="bottom-left" />
    </QueryClientProvider>
  );
}
