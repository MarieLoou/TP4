import { Suspense } from "react";
import { Link, NavLink, Outlet, useNavigation } from "react-router";
import { Spinner } from "@/shared/ui/Spinner";

export function RootLayout() {
  const navigation = useNavigation();

  return (
    <>
      {navigation.state === "loading" && (
        <div className="h-0.5 bg-primary" aria-hidden="true" />
      )}
      <header className="flex items-center justify-between border-b p-4">
        <Link to="/" className="font-semibold">
          Médiathèque
        </Link>
        <nav>
          <NavLink
            to="/catalogue"
            className={({ isActive }) =>
              isActive ? "font-semibold text-blue-700" : "text-muted-foreground"
            }
          >
            Catalogue
          </NavLink>
        </nav>
      </header>
      <main className="mx-auto max-w-7xl p-4">
        <Suspense fallback={<Spinner />}>
          <Outlet />
        </Suspense>
      </main>
    </>
  );
}
