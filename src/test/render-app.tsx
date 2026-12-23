import { QueryClient } from "@tanstack/react-query";
import { render } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createMemoryRouter } from "react-router";
import { App } from "@/app/App";
import { createRoutes } from "@/app/router";
import { useAuthStore } from "@/features/auth";
import type { User } from "@/features/auth";

export function renderApp(
  url: string,
  { user }: { user?: User | null } = {},
) {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false, gcTime: Infinity } },
  });
  useAuthStore.setState({ user: user ?? null });
  const router = createMemoryRouter(createRoutes(queryClient), {
    initialEntries: [url],
  });

  render(<App queryClient={queryClient} router={router} />);

  return { router, queryClient, user: userEvent.setup() };
}
