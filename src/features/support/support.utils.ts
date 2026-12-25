import { ErrorCode } from "expo-iap";
import { showInfo, showSuccess } from "@/utils/toast";
import { SUPPORT_PRODUCT_IDS, SUPPORT_PRODUCTS } from "./support.data";

export const SUPPORT_SKUS = Object.values(SUPPORT_PRODUCT_IDS);

const SUPPORT_SKU_SET = new Set<string>(SUPPORT_SKUS);

export const isSupportProductId = (productId: string): boolean =>
  SUPPORT_SKU_SET.has(productId);

const hasErrorCode = (error: unknown, code: ErrorCode): boolean =>
  !!error &&
  typeof error === "object" &&
  "code" in error &&
  error.code === code;

export const isUserCancelledError = (error: unknown): boolean =>
  hasErrorCode(error, ErrorCode.UserCancelled);

export const isPendingError = (error: unknown): boolean =>
  hasErrorCode(error, ErrorCode.Pending);

const UNKNOWN_ERROR_MESSAGE = "An unexpected error occurred";

export const getErrorMessage = (error: unknown): string => {
  if (error instanceof Error) {
    return error.message;
  }

  if (error && typeof error === "object" && "message" in error) {
    if (typeof error.message === "string") {
      return error.message;
    }
  }

  return UNKNOWN_ERROR_MESSAGE;
};

export const showThanks = (productId: string) => {
  const tier = SUPPORT_PRODUCTS.find((product) => product.id === productId);

  showSuccess(tier?.successMessage ?? "Thank you for your support!");
};

export const showPending = () =>
  showInfo("Your payment is pending. It will complete once approved.");
