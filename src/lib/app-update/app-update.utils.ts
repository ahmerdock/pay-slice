import type { IUpdateVisibilityInput } from "./app-update.interface";

// The banner shows only for a downloaded update the user has not dismissed.
// An update with no id can never match a stored dismissal.
export const shouldShowUpdateBanner = (input: IUpdateVisibilityInput) => {
  const { isEnabled, isUpdatePending, updateId, dismissedId } = input;

  if (!isEnabled || !isUpdatePending) {
    return false;
  }

  return updateId === undefined || updateId !== dismissedId;
};
