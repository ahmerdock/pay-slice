import { isRecord } from "./is-record";

it("accepts plain objects only", () => {
  expect(isRecord({})).toBe(true);
  expect(isRecord(null)).toBe(false);
  expect(isRecord([])).toBe(false);
  expect(isRecord("text")).toBe(false);
});
