import { useEffect } from "react";
import { useThemeStore } from "./store";

export function ThemeToggle() {
  const theme = useThemeStore((state) => state.theme);
  const toggle = useThemeStore((state) => state.toggle);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", theme === "dark");
  }, [theme]);

  return (
    <button
      type="button"
      aria-pressed={theme === "dark"}
      onClick={toggle}
    >
      {theme === "dark" ? "Thème clair" : "Thème sombre"}
    </button>
  );
}
