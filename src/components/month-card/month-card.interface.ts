import type { IAllocationSegment } from "../allocation-bar/allocation-bar.interface";
import type { RowTone } from "../category-row/category-row.interface";

export interface IMonthCardRow {
  id: string;
  label: string;
  percentText: string;
  amountText: string;
  color?: string;
  isSavings?: boolean;
  tone?: RowTone;
}

export interface IMonthCardProps {
  monthLabel: string;
  incomeText: string;
  // Amount saved that month, or null when no category counted as savings.
  savedText: string | null;
  // Shown when the plan added up to more than 100%, otherwise null.
  overText: string | null;
  segments: IAllocationSegment[];
  totalPercent: number;
  remainingPercent: number;
  rows: IMonthCardRow[];
  expanded: boolean;
  onToggle: () => void;
}
