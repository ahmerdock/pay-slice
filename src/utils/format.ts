// Built once: toLocaleString would build a new formatter for every number.
const amountFormatter = new Intl.NumberFormat("en-US", {
  maximumFractionDigits: 2,
});

export const formatAmount = (value: number) => amountFormatter.format(value);

export const formatPercent = (value: number) => `${formatAmount(value)}%`;
