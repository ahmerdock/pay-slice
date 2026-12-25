import { mmkvStorage } from "@/lib/storage/storage";
import { trySet } from "@/lib/storage/try-set";
import { BUDGET_STORAGE_KEY } from "./home.data";
import type { IBudget } from "./home.interface";
import { parseStoredBudget } from "./home.utils";

export const loadBudget = (): IBudget =>
  parseStoredBudget(mmkvStorage.getString(BUDGET_STORAGE_KEY));

// Returns false when the budget could not be saved.
export const saveBudget = (budget: IBudget) =>
  trySet(BUDGET_STORAGE_KEY, JSON.stringify(budget));
