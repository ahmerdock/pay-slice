import type { ReactNode } from "react";
import type { IAppIcon } from "../app-icon/app-icon.interface";

export interface IActionCardProps {
  label: string;
  description: string;
  icon: IAppIcon;
  onPress?: () => void;
  disabled?: boolean;
  accessibilityRole?: "button" | "link";
  trailing?: ReactNode;
  // An arrow at the end, for a card that opens something else.
  showChevron?: boolean;
  highlighted?: boolean;
  // Keeps a label of unknown length, such as an email, on one line with "…".
  singleLineLabel?: boolean;
}
