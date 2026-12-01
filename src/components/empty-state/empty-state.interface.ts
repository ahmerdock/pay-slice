import type { IAppIcon } from "../app-icon/app-icon.interface";

export interface IEmptyStateProps {
  icon: IAppIcon;
  title: string;
  description: string;
  action?: { label: string; onPress: () => void };
}
