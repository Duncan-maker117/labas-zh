import { describe, expect, it } from "bun:test";
import { DIFFICULTY_LABELS, getDifficultyBandInfo, getDifficultyLabel } from "../difficulty-mapping";

describe("DIFFICULTY_LABELS", () => {
  it("has entries for all 9 exam types", () => {
    const expected = ["IELTS", "TOEFL", "JLPT", "HSK", "GOETHE", "TOPIK", "TOAFL", "DELE", "CPNS"];
    expect(Object.keys(DIFFICULTY_LABELS)).toEqual(expected);
  });

  it("each exam has exactly 5 difficulty levels", () => {
    for (const [, labels] of Object.entries(DIFFICULTY_LABELS)) {
      expect(labels).toHaveLength(5);
    }
  });
});

describe("getDifficultyLabel", () => {
  it("returns realistic score bands for IELTS level 1 and level 5 (max 9.0)", () => {
    expect(getDifficultyLabel("IELTS", 1)).toBe("Band 4.0–5.0");
    expect(getDifficultyLabel("IELTS", 5)).toBe("Band 8.0–9.0");
  });

  it("returns profile-aware Chinese score range when examProfile is passed", () => {
    expect(getDifficultyLabel("JLPT", 2, "jlpt_n2")).toContain("N2");
    expect(getDifficultyLabel("JLPT", 2, "jlpt_n2")).toContain("90");
    expect(getDifficultyBandInfo("IELTS", 5).rangeZh).toBe("8.0–9.0 分");
  });

  it("returns correct label for JLPT level 3 without profile", () => {
    expect(getDifficultyLabel("JLPT", 3)).toBe("N3");
  });

  it("clamps level below 1 and above 5", () => {
    expect(getDifficultyLabel("IELTS", 0)).toBe("Band 4.0–5.0");
    expect(getDifficultyLabel("IELTS", 99)).toBe("Band 8.0–9.0");
  });

  it("returns fallback for unknown exam types", () => {
    expect(getDifficultyLabel("UNKNOWN", 3)).toBe("Level 3");
    expect(getDifficultyLabel("GRE", 1)).toBe("Level 1");
  });
});
