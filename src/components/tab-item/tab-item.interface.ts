import type { IAppIcon } from "../app-icon/app-icon.interface";

export interface ITabItemProps {
  icon: IAppIcon;
  label: string;
  isFocused: boolean;
  onPress: () => void;
}
