// Width of one segment as a percent of the track. Past 100% the segments share
// the track in proportion to the total, so nothing overflows.
export const getSegmentWidthPercent = (percent: number, totalPercent: number) =>
  (percent / Math.max(totalPercent, 100)) * 100;
