import { formatPercent } from "@/utils/format";
import { FULL_BASIS_POINTS, toBasisPoints } from "@/utils/percent";
import type { ILimitInput } from "./category-sheet.interface";

// The message that blocks saving, or null when it is fine. A category that does
// not grow can always be saved, so a budget that is already over 100% can still
// be renamed or brought back down.
export const getLimitMessage = (input: ILimitInput): string | null => {
  const percent = toBasisPoints(input.percent);
  const other = toBasisPoints(input.otherPercent);
  const original = toBasisPoints(input.originalPercent);
  const available = FULL_BASIS_POINTS - other;

  if (percent <= available || percent <= original) {
    return null;
  }

  // Alone, there is no other category to lower.
  if (other === 0) {
    return "A category can't be more than 100%.";
  }

  return available > 0
    ? `Only ${formatPercent(available / 100)} is available. Lower another category first.`
    : "Nothing is left to allocate. Lower another category first.";
};
