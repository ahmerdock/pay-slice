export interface ICategoryRowProps {
  label: string;
  percentText: string;
  amountText: string;
  onPress?: () => void;
  color?: string;
  badge?: string;
  tone?: "default" | "muted" | "warning";
}
