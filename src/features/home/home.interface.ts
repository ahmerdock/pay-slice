export interface ICategory {
  id: string;
  label: string;
  percent: number;
  colorIndex?: number;
  isSavings?: boolean;
}

export interface IBudget {
  income: string;
  categories: ICategory[];
}

export interface IHomeProps {
  onSheetChange?: (visible: boolean) => void;
}

interface IBreakdownRow extends ICategory {
  amount: number;
}

export interface IBreakdown {
  rows: IBreakdownRow[];
  totalPercent: number;
  remainingPercent: number;
  remainingAmount: number;
  isOver: boolean;
}
