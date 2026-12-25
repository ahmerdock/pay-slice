import { getRemainingPercent, toBasisPoints } from "./percent";

describe("toBasisPoints", () => {
  it("removes floating point drift", () => {
    expect(toBasisPoints(0.1 + 0.2)).toBe(30);
  });
});

describe("getRemainingPercent", () => {
  it("returns what is left, negative when over 100%", () => {
    expect(getRemainingPercent(99.9)).toBe(0.1);
    expect(getRemainingPercent(100)).toBe(0);
    expect(getRemainingPercent(120.5)).toBe(-20.5);
  });
});
