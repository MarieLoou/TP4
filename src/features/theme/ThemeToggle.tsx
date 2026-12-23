import { useEffect } from "react";
import { Button } from "@/shared/ui/button";
import { useThemeStore } from "./store";

export function ThemeToggle() {
  const theme = useThemeStore((state) => state.theme);
  const toggle = useThemeStore((state) => state.toggle);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", theme === "dark");
  }, [theme]);

  return (
    <Button
      type="button"
      variant="ghost"
      aria-pressed={theme === "dark"}
      onClick={toggle}
    >
      {theme === "dark" ? "Thème clair" : "Thème sombre"}
    </Button>
  );
}
