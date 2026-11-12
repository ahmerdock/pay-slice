import { getSegmentWidthPercent } from "./allocation-bar.utils";

describe("getSegmentWidthPercent", () => {
  it("is the plain percent up to 100% allocated", () => {
    expect(getSegmentWidthPercent(30, 30)).toBe(30);
    expect(getSegmentWidthPercent(40, 100)).toBe(40);
  });

  it("shares the track in proportion past 100%", () => {
    expect(getSegmentWidthPercent(60, 120)).toBe(50);
    expect(
      getSegmentWidthPercent(30, 120) + getSegmentWidthPercent(90, 120),
    ).toBe(100);
  });
});
