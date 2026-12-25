import { ICON_STROKE_WIDTH } from "./app-icon.data";
import type { IAppIconProps } from "./app-icon.interface";

export default function AppIcon(props: IAppIconProps) {
  const { icon: Icon, size, color } = props;

  return <Icon size={size} color={color} strokeWidth={ICON_STROKE_WIDTH} />;
}
