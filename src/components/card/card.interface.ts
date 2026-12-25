import type { ReactNode } from "react";

export interface ICardProps {
  children: ReactNode;
  highlighted?: boolean;
  // Lays the content out top to bottom instead of in one row.
  stacked?: boolean;
}
