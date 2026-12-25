import type { ReactNode } from "react";
import type { IScreenTitleProps } from "@/components/screen-title/screen-title.interface";

export interface IDetailLayoutProps {
  children?: ReactNode;
  titleProps: IScreenTitleProps;
}
