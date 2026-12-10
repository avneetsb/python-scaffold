import "@testing-library/jest-dom/vitest";
import { cleanup } from "@testing-library/react";
import { afterEach, vi } from "vitest";

// jsdom has no fetch; stub it so pages that call the API on mount do not crash.
// Returns an empty array, which is safe for both list endpoints and health.
// SAFETY: the stub returns exactly the subset of the fetch Response the API
// client reads (ok/status/statusText/json/text); jsdom ships no real fetch.
globalThis.fetch = vi.fn(async () => ({
  ok: true,
  status: 200,
  statusText: "OK",
  json: async () => [],
  text: async () => "",
})) as unknown as typeof fetch;


// Unmount between tests so renders do not accumulate in the document.
afterEach(() => {
  cleanup();
});
