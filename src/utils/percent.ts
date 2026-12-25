// Hundredths of a percent, so sums never pick up floating point drift.
export const toBasisPoints = (percent: number) => Math.round(percent * 100);

export const FULL_BASIS_POINTS = 10000;

// Negative when the total is over 100%.
export const getRemainingPercent = (totalPercent: number) =>
  (FULL_BASIS_POINTS - toBasisPoints(totalPercent)) / 100;
