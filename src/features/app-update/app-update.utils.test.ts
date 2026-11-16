import { shouldShowUpdateBanner } from "./app-update.utils";

const pending = {
  isEnabled: true,
  isUpdatePending: true,
  updateId: "update-2",
  dismissedId: null,
};

describe("shouldShowUpdateBanner", () => {
  it("hides the banner when updates are disabled", () => {
    expect(shouldShowUpdateBanner({ ...pending, isEnabled: false })).toBe(
      false,
    );
  });

  it("hides the banner when nothing is pending", () => {
    expect(shouldShowUpdateBanner({ ...pending, isUpdatePending: false })).toBe(
      false,
    );
  });

  it("shows the banner for a pending update that was never dismissed", () => {
    expect(shouldShowUpdateBanner(pending)).toBe(true);
  });

  it("hides the banner for an update the user already dismissed", () => {
    expect(shouldShowUpdateBanner({ ...pending, dismissedId: "update-2" })).toBe(
      false,
    );
  });

  it("shows the banner again for a newer update after a dismissal", () => {
    expect(shouldShowUpdateBanner({ ...pending, dismissedId: "update-1" })).toBe(
      true,
    );
  });

  it("never matches a stored dismissal when the update has no id", () => {
    expect(
      shouldShowUpdateBanner({
        ...pending,
        updateId: undefined,
        dismissedId: "update-1",
      }),
    ).toBe(true);
  });
});
