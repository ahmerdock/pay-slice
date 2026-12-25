import { isCount } from "./is-count";

it("accepts whole numbers from 0 up", () => {
  expect(isCount(0)).toBe(true);
  expect(isCount(7)).toBe(true);
  expect(isCount(-1)).toBe(false);
  expect(isCount(1.5)).toBe(false);
  expect(isCount("1")).toBe(false);
  expect(isCount(undefined)).toBe(false);
});
