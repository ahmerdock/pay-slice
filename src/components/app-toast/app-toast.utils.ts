import type { IToastStripeColors, ToastKind } from "./app-toast.interface";

export const getToastStripeColor = (
  type: ToastKind,
  colors: IToastStripeColors,
): string => {
  switch (type) {
    case "success":
      return colors.primary;
    case "error":
      return colors.danger;
    case "info":
      return colors.warning;
  }
};
