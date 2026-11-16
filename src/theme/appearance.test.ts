import { applyThemeMode, parseThemeMode } from "./appearance";

describe("parseThemeMode", () => {
  it("defaults to system when nothing is stored", () => {
    expect(parseThemeMode(undefined)).toBe("system");
  });

  it("defaults to system for empty and unknown values", () => {
    expect(parseThemeMode("")).toBe("system");
    expect(parseThemeMode("purple")).toBe("system");
  });

  it.each(["system", "light", "dark"] as const)("keeps %s", (value) => {
    expect(parseThemeMode(value)).toBe(value);
  });
});

describe("applyThemeMode", () => {
  const createRuntime = () => ({
    setAdaptiveThemes: jest.fn(),
    setTheme: jest.fn(),
  });

  it("turns adaptive themes on for System", () => {
    const runtime = createRuntime();

    applyThemeMode("system", runtime);

    expect(runtime.setAdaptiveThemes).toHaveBeenCalledWith(true);
    expect(runtime.setTheme).not.toHaveBeenCalled();
  });

  it.each(["light", "dark"] as const)(
    "turns adaptive themes off and sets %s",
    (value) => {
      const runtime = createRuntime();

      applyThemeMode(value, runtime);

      expect(runtime.setAdaptiveThemes).toHaveBeenCalledWith(false);
      expect(runtime.setTheme).toHaveBeenCalledWith(value);
    },
  );

  it("turns adaptive themes off before setting the theme", () => {
    const runtime = createRuntime();

    applyThemeMode("dark", runtime);

    expect(runtime.setAdaptiveThemes.mock.invocationCallOrder[0]).toBeLessThan(
      runtime.setTheme.mock.invocationCallOrder[0],
    );
  });
});
