import { describe, it, expect } from "vitest";
import {
  classifyPerformanceMr,
  computeMarks,
  formatDuration,
} from "../src/utils/format";

describe("Frontend formatting & display helpers", () => {
  it("formats durations cleanly", () => {
    expect(formatDuration(25_000)).toBe("0:25");
    expect(formatDuration(2_250_000)).toBe("37:30");
    expect(formatDuration(0)).toBe("0:00");
  });

  it("computes preview marks accurately", () => {
    expect(computeMarks(40, 12, 38)).toBe(37);
    expect(computeMarks(0, 0, 90)).toBe(0);
  });

  it("returns exact Marathi performance level", () => {
    expect(classifyPerformanceMr(92)).toBe("उत्कृष्ट");
    expect(classifyPerformanceMr(76)).toBe("अतिशय चांगले");
    expect(classifyPerformanceMr(60)).toBe("चांगले");
    expect(classifyPerformanceMr(45)).toBe("अधिक सराव आवश्यक");
    expect(classifyPerformanceMr(20)).toBe("मूलभूत अभ्यास आवश्यक");
  });
});
