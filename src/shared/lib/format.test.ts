import { describe, expect, it } from "vitest";
import {
  addDays,
  daysUntil,
  formatDate,
  formatDueIn,
  toIsoDate,
} from "./format";

describe("format dates", () => {
  it("formats API dates and calculates remaining days", () => {
    expect(formatDate("2026-12-09")).toBe("9 décembre 2026");
    expect(daysUntil("2026-12-09", new Date(2026, 11, 9))).toBe(0);
    expect(formatDueIn("2026-12-10", new Date(2026, 11, 9))).toBe("demain");
    expect(formatDueIn("2026-12-06", new Date(2026, 11, 9))).toBe(
      "il y a 3 jours",
    );
  });

  it("adds days without mutating the original date", () => {
    const date = new Date(2026, 11, 9);
    const result = addDays(date, 21);

    expect(result).not.toBe(date);
    expect(toIsoDate(date)).toBe("2026-12-09");
    expect(toIsoDate(result)).toBe("2026-12-30");
  });

  it("formats a local date shortly after midnight without a UTC shift", () => {
    expect(toIsoDate(new Date(2026, 0, 1, 0, 30))).toBe("2026-01-01");
  });
});
