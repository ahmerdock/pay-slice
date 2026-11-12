export interface IAllocationSegment {
  id: string;
  percent: number;
  color: string;
}

export interface IAllocationBarProps {
  segments: IAllocationSegment[];
  totalPercent: number;
  remainingPercent: number;
}
