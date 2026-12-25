// A whole number from 0 up, such as a counter or a list position.
export const isCount = (value: unknown): value is number =>
  typeof value === "number" && Number.isInteger(value) && value >= 0;
