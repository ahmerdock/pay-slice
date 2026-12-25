import { mmkvStorage } from "./storage";

// MMKV throws when a write fails, for example on a full phone, and an uncaught
// error crashes a release build. Returns false instead.
export const trySet = (key: string, value: string): boolean => {
  try {
    mmkvStorage.set(key, value);
    return true;
  } catch {
    return false;
  }
};
