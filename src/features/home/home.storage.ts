import { mmkvStorage } from "@/lib/storage/storage";
import { BUDGET_STORAGE_KEY } from "./home.data";
import type { IBudget } from "./home.interface";
import { parseStoredBudget } from "./home.utils";

export const loadBudget = (): IBudget =>
  parseStoredBudget(mmkvStorage.getString(BUDGET_STORAGE_KEY));

export const saveBudget = (budget: IBudget) =>
  mmkvStorage.set(BUDGET_STORAGE_KEY, JSON.stringify(budget));
