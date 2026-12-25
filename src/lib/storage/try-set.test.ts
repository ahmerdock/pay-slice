import { mmkvStorage } from "./storage";
import { trySet } from "./try-set";

jest.mock("./storage", () => ({ mmkvStorage: { set: jest.fn() } }));

it("saves the value", () => {
  expect(trySet("key", "value")).toBe(true);
  expect(mmkvStorage.set).toHaveBeenCalledWith("key", "value");
});

it("returns false when the write fails", () => {
  jest.mocked(mmkvStorage.set).mockImplementationOnce(() => {
    throw new Error("disk full");
  });

  expect(trySet("key", "value")).toBe(false);
});
