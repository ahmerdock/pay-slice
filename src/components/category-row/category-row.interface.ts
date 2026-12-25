export type RowTone = "default" | "muted" | "warning";

export interface ICategoryRowProps {
  label: string;
  percentText: string;
  amountText: string;
  onPress?: () => void;
  color?: string;
  badge?: string;
  tone?: RowTone;
}
