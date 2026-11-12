import { ReactNode } from "react";
import { IScreenTitleProps } from "@/components/screen-title/screen-title.interface";

export interface IDetailLayoutProps {
  children?: ReactNode;
  titleProps: IScreenTitleProps;
}
