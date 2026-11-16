import { getToastStripeColor } from "@/components/app-toast/app-toast.utils";
import { darkColors, lightColors } from "./colors";

const channel = (value: number) => {
  const c = value / 255;
  return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
};

const parse = (hex: string) => {
  const h = hex.replace("#", "");
  const rgb = [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16));
  const alpha = h.length === 8 ? parseInt(h.slice(6, 8), 16) / 255 : 1;
  return { rgb, alpha };
};

const blend = (fg: string, bg: string) => {
  const f = parse(fg);
  const b = parse(bg);
  return f.rgb.map((v, i) =>
    Math.round(f.alpha * v + (1 - f.alpha) * b.rgb[i]),
  );
};

const luminance = (rgb: number[]) =>
  0.2126 * channel(rgb[0]) +
  0.7152 * channel(rgb[1]) +
  0.0722 * channel(rgb[2]);

const ratio = (fg: string, bg: string) => {
  const a = luminance(blend(fg, bg));
  const b = luminance(parse(bg).rgb);
  return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
};

describe.each([
  ["light", lightColors],
  ["dark", darkColors],
])("%s palette contrast", (_name, colors) => {
  it("keeps the primary button label at 4.5:1", () => {
    expect(ratio(colors.onPrimary, colors.primary)).toBeGreaterThanOrEqual(4.5);
  });

  it.each(["pill", "pillEnd"] as const)(
    "keeps the tab label readable on the %s end of the pill",
    (key) => {
      expect(ratio(colors.onPill, colors[key])).toBeGreaterThanOrEqual(4.5);
    },
  );

  it.each(["primary", "warning", "danger", "textSecondary", "text"] as const)(
    "keeps %s text at 4.5:1 on cards",
    (key) => {
      expect(
        ratio(colors[key], colors.backgroundSecondary),
      ).toBeGreaterThanOrEqual(4.5);
    },
  );

  it("keeps secondary text readable on the page background", () => {
    expect(
      ratio(colors.textSecondary, colors.background),
    ).toBeGreaterThanOrEqual(4.5);
  });

  it.each(["success", "error", "info"] as const)(
    "keeps the %s toast stripe visible against the toast background",
    (kind) => {
      const stripe = getToastStripeColor(kind, colors);

      expect(ratio(stripe, colors.backgroundSecondary)).toBeGreaterThanOrEqual(
        3,
      );
    },
  );

  it("keeps every category color visible on the card", () => {
    for (const color of colors.categoryPalette) {
      expect(ratio(color, colors.backgroundSecondary)).toBeGreaterThanOrEqual(
        3,
      );
    }
  });

  it("keeps the card border visibly apart from the card", () => {
    expect(
      ratio(colors.border, colors.backgroundSecondary),
    ).toBeGreaterThanOrEqual(1.1);
  });
});

describe("palette parity", () => {
  it("defines the same color tokens in light and dark", () => {
    expect(Object.keys(lightColors).sort()).toEqual(
      Object.keys(darkColors).sort(),
    );
  });

  it("defines the same number of category colors in light and dark", () => {
    expect(lightColors.categoryPalette).toHaveLength(
      darkColors.categoryPalette.length,
    );
  });
});

describe("toast stripe colors", () => {
  it("maps each toast type to its own token", () => {
    expect(getToastStripeColor("success", lightColors)).toBe(
      lightColors.primary,
    );
    expect(getToastStripeColor("error", lightColors)).toBe(lightColors.danger);
    expect(getToastStripeColor("info", lightColors)).toBe(lightColors.warning);
  });
});
