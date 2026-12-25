import type { ReactNode } from "react";

export interface IBottomSheetProps {
  visible: boolean;
  title: string;
  onClose: () => void;
  children: ReactNode;
}
