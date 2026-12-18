import { Link, NavLink, Outlet } from "react-router";

export function RootLayout() {
  return (
    <>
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
        <Outlet />
      </main>
    </>
  );
}
