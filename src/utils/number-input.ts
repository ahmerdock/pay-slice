const MAX_DECIMALS = 2;

export const sanitizeDecimalInput = (text: string) => {
  const cleaned = text.replace(/,/g, ".").replace(/[^0-9.]/g, "");
  const [whole, ...rest] = cleaned.split(".");

  if (rest.length === 0) {
    return whole;
  }

  return `${whole}.${rest.join("").slice(0, MAX_DECIMALS)}`;
};

export const parsePositiveNumber = (text: string) => {
  const value = parseFloat(text);

  return Number.isFinite(value) && value > 0 ? value : 0;
};
