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

export interface IUseHomeReturn {
  breakdown: IBreakdown;
  incomeText: string;
  hasCategories: boolean;
  isSheetVisible: boolean;
  sheetKey: number;
  isEditing: boolean;
  sheetInitialLabel: string;
  sheetInitialPercent: string;
  sheetInitialIsSavings: boolean;
  savingsElsewhere: string | null;
  otherPercent: number;
  changeIncome: (text: string) => void;
  focusIncome: () => void;
  blurIncome: () => void;
  openSheet: (id: string | null) => void;
  addCategory: () => void;
  closeSheet: () => void;
  saveCategory: (label: string, percent: number, isSavings: boolean) => void;
  deleteCategory: () => void;
}
