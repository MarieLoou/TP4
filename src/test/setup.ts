import "@testing-library/jest-dom/vitest";
import { cleanup } from "@testing-library/react";
import { afterAll, afterEach, beforeAll } from "vitest";
import { useAuthStore } from "@/features/auth";
import { server } from "./server";
import { resetBooks } from "./handlers";

beforeAll(() => {
  server.listen({ onUnhandledRequest: "error" });
  const interceptedFetch = globalThis.fetch.bind(globalThis);
  globalThis.fetch = (input, init) => {
    const requestUrl =
      typeof input === "string" && input.startsWith("/")
        ? new URL(input, window.location.origin)
        : input;
    return interceptedFetch(requestUrl, init);
  };
});

afterEach(() => {
  cleanup();
  server.resetHandlers();
  resetBooks();
  useAuthStore.setState({ user: null });
  localStorage.clear();
});

afterAll(() => {
  server.close();
});
