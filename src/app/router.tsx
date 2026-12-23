import { lazy, Suspense } from "react";
import {
  createBrowserRouter,
  data,
  Navigate,
  type RouteObject,
} from "react-router";
import type { QueryClient } from "@tanstack/react-query";
import { LoginPage, RequireAuth } from "@/features/auth";
import {
  bookLoader,
  loadAdminPage,
  NewReleasesPage,
} from "@/features/books";
import { LoansPage } from "@/features/loans";
import { BookPage, CatalogPage } from "@/features/pagination";
import { Spinner } from "@/shared/ui/Spinner";
import { RootLayout } from "./RootLayout";
import { RouteError } from "./RouteError";

const AdminPage = lazy(loadAdminPage);

export function createRoutes(queryClient: QueryClient): RouteObject[] {
  return [
    {
      path: "/",
      element: <RootLayout />,
      children: [
        {
          errorElement: <RouteError />,
          children: [
            { index: true, element: <Navigate to="/catalogue" replace /> },
            { path: "catalogue", element: <CatalogPage /> },
            { path: "nouveautes", element: <NewReleasesPage /> },
            { path: "login", element: <LoginPage /> },
            {
              path: "emprunts",
              element: <RequireAuth role="member" />,
              children: [{ index: true, element: <LoansPage /> }],
            },
            {
              path: "admin",
              element: <RequireAuth role="admin" />,
              children: [
                {
                  index: true,
                  element: (
                    <Suspense fallback={<Spinner />}>
                      <AdminPage />
                    </Suspense>
                  ),
                },
              ],
            },
            {
              path: "catalogue/:bookId",
              loader: bookLoader(queryClient),
              element: <BookPage />,
            },
            {
              path: "*",
              loader: () => {
                throw data("Cette adresse ne mène nulle part.", {
                  status: 404,
                });
              },
            },
          ],
        },
      ],
    },
  ];
}

export function createAppRouter(queryClient: QueryClient) {
  return createBrowserRouter(createRoutes(queryClient));
}
