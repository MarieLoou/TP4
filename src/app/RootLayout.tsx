import { Suspense } from "react";
import { Link, NavLink, Outlet, useNavigation } from "react-router";
import { cn } from "cn";
import { useAuthStore, UserMenu } from "@/features/auth";
import { LoanCount } from "@/features/loans";
import { ThemeToggle } from "@/features/theme";
import { Spinner } from "@/shared/ui/Spinner";
import { Toaster } from "@/shared/ui/sonner";

export function RootLayout() {
  const navigation = useNavigation();
  const user = useAuthStore((state) => state.user);

  return (
    <>
      {navigation.state === "loading" && (
        <div className="h-0.5 bg-primary" aria-hidden="true" />
      )}
      <header className="flex items-center justify-between border-b p-4">
        <Link to="/" className="font-semibold">
          Médiathèque
        </Link>
        <nav className="flex items-center gap-4">
          <NavLink
            to="/catalogue"
            className={({ isActive }) =>
              cn(
                "transition-colors",
                isActive ? "font-semibold text-blue-700" : "text-muted-foreground",
              )
            }
          >
            Catalogue
          </NavLink>
          <NavLink
            to="/nouveautes"
            className={({ isActive }) =>
              cn(
                "transition-colors",
                isActive ? "font-semibold text-blue-700" : "text-muted-foreground",
              )
            }
          >
            Nouveautés
          </NavLink>
          {user && (
            <NavLink
              to="/emprunts"
              className={({ isActive }) =>
                cn(
                  "transition-colors",
                  isActive ? "font-semibold text-blue-700" : "text-muted-foreground",
                )
              }
            >
              Mes emprunts <LoanCount userId={user.id} />
            </NavLink>
          )}
          {user?.role === "admin" && (
            <NavLink
              to="/admin"
              className={({ isActive }) =>
                cn(
                  "transition-colors",
                  isActive ? "font-semibold text-blue-700" : "text-muted-foreground",
                )
              }
            >
              Administration
            </NavLink>
          )}
          <Toaster />
          <UserMenu />
          <ThemeToggle />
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
