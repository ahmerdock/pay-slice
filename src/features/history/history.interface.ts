export interface IMonthCategory {
  id: string;
  label: string;
  percent: number;
  colorIndex: number;
  amount: number;
  isSavings: boolean;
}

// A finished month. It keeps its own copy of the categories and amounts, so
// editing the live budget later never changes history.
export interface IMonthSnapshot {
  // "YYYY-MM", in the phone's local time.
  month: string;
  income: number;
  allocated: number;
  // Amount of the category marked as savings, or null when none was.
  saved: number | null;
  categories: IMonthCategory[];
}

export interface IHistory {
  // The month the app was last opened in, or null before the first open.
  lastMonth: string | null;
  // Newest first.
  months: IMonthSnapshot[];
}

export interface IUseHistoryReturn {
  months: IMonthSnapshot[];
  expandedMonth: string | null;
  toggleMonth: (month: string) => void;
}

export interface IRowColors {
  palette: readonly string[];
  neutral: string;
}
