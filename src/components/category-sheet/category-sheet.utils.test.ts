import { getLimitMessage } from "./category-sheet.utils";

const message = (percent: number, otherPercent: number, originalPercent = 0) =>
  getLimitMessage({ percent, otherPercent, originalPercent });

describe("getLimitMessage", () => {
  it("allows a total of up to exactly 100%", () => {
    expect(message(100, 0)).toBeNull();
    expect(message(20, 80)).toBeNull();
    expect(message(0.01, 99.99)).toBeNull();
  });

  it("is not fooled by floating point sums", () => {
    expect(message(0.3, 99.6 + 0.1)).toBeNull();
    expect(message(33.33, 33.33 + 33.34)).toBeNull();
  });

  it("blocks a new category that would go over, and says what is left", () => {
    expect(message(30, 80)).toBe(
      "Only 20% is available. Lower another category first.",
    );
    expect(message(20.01, 80)).toContain("Only 20%");
  });

  it("does not mention other categories when there are none", () => {
    expect(message(10030, 0)).toBe("A category can't be more than 100%.");
    expect(message(110, 0, 105)).toBe("A category can't be more than 100%.");
  });

  it("says when nothing is left", () => {
    expect(message(1, 100)).toBe(
      "Nothing is left to allocate. Lower another category first.",
    );
    expect(message(1, 120)).toContain("Nothing is left");
  });

  it("blocks raising a category past 100%", () => {
    expect(message(60, 50, 40)).not.toBeNull();
    expect(message(50, 50, 40)).toBeNull();
  });

  it("never traps a budget that is already over", () => {
    // Renaming, lowering but still over, and bringing it back to 100%.
    expect(message(150, 0, 150)).toBeNull();
    expect(message(120, 0, 150)).toBeNull();
    expect(message(60, 60, 60)).toBeNull();
    expect(message(40, 60, 60)).toBeNull();
    expect(message(61, 60, 60)).not.toBeNull();
  });
});
