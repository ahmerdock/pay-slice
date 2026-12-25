export interface ICategorySheetProps {
  visible: boolean;
  isEdit: boolean;
  initialLabel: string;
  initialPercent: string;
  initialIsSavings: boolean;
  // Label of another category that already counts as savings, if any.
  savingsElsewhere: string | null;
  otherPercent: number;
  onSave: (label: string, percent: number, isSavings: boolean) => void;
  onDelete: () => void;
  onClose: () => void;
}

export type IUseCategorySheetProps = Pick<
  ICategorySheetProps,
  | "isEdit"
  | "initialLabel"
  | "initialPercent"
  | "initialIsSavings"
  | "otherPercent"
  | "onSave"
>;

export interface ILimitInput {
  percent: number;
  otherPercent: number;
  // The saved percentage, or 0 for a new category.
  originalPercent: number;
}
