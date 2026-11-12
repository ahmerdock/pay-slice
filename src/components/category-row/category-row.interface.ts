export interface ICategoryRowProps {
  label: string;
  percentText: string;
  amountText: string;
  onPress?: () => void;
  color?: string;
  tone?: "default" | "muted" | "warning";
}
