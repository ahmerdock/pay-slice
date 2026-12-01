import { useState } from "react";
import { Alert, Keyboard } from "react-native";
import { mmkvStorage } from "@/theme/unistyles";
import { formatAmount } from "@/utils/format";
import { showInfo } from "@/utils/toast";
import { successHaptic, warningHaptic } from "@/utils/haptics";
import {
  parsePositiveNumber,
  sanitizeDecimalInput,
} from "@/utils/number-input";
import { BUDGET_STORAGE_KEY } from "./home.data";
import { IBudget } from "./home.interface";
import {
  computeBreakdown,
  createCategoryId,
  getNextColorIndex,
  getInitialPercent,
  parseStoredBudget,
} from "./home.utils";

const saveBudget = (budget: IBudget) => {
  mmkvStorage.set(BUDGET_STORAGE_KEY, JSON.stringify(budget));
};

export default function useHome(onSheetChange?: (visible: boolean) => void) {
  const [budget, setBudget] = useState<IBudget>(() =>
    parseStoredBudget(mmkvStorage.getString(BUDGET_STORAGE_KEY)),
  );
  const [isIncomeFocused, setIsIncomeFocused] = useState(false);
  const [isSheetVisible, setIsSheetVisible] = useState(false);
  const [sheetKey, setSheetKey] = useState(0);
  const [editingId, setEditingId] = useState<string | null>(null);

  const income = parsePositiveNumber(budget.income);
  const breakdown = computeBreakdown(income, budget.categories);

  const editingCategory = budget.categories.find(
    (category) => category.id === editingId,
  );
  const otherPercent = breakdown.totalPercent - (editingCategory?.percent ?? 0);

  const update = (next: IBudget) => {
    setBudget(next);
    saveBudget(next);
  };

  const changeIncome = (text: string) => {
    const sanitized = sanitizeDecimalInput(text);

    if (sanitized !== budget.income) {
      update({ ...budget, income: sanitized });
    }
  };

  const incomeText =
    isIncomeFocused || budget.income === ""
      ? budget.income
      : formatAmount(income);

  const openSheet = (id: string | null) => {
    // Otherwise the income field takes focus back, and its keyboard with it,
    // when the sheet closes.
    Keyboard.dismiss();
    setEditingId(id);
    setSheetKey((key) => key + 1);
    setIsSheetVisible(true);
    onSheetChange?.(true);
  };

  const addCategory = () => {
    // The form could not be saved, so say why instead of opening it.
    if (breakdown.remainingPercent <= 0) {
      warningHaptic();
      showInfo("You've allocated 100%", "Lower a category to make room");
      return;
    }

    openSheet(null);
  };

  const closeSheet = () => {
    setIsSheetVisible(false);
    onSheetChange?.(false);
  };

  const saveCategory = (label: string, percent: number, isSavings: boolean) => {
    if (!isSheetVisible) {
      return;
    }

    // Only one category counts as savings, so turning it on here turns it off
    // everywhere else.
    const others = budget.categories.map((category) =>
      isSavings && category.id !== editingCategory?.id
        ? { ...category, isSavings: false }
        : category,
    );

    const categories = editingCategory
      ? others.map((category) =>
          category.id === editingCategory.id
            ? { ...category, label, percent, isSavings }
            : category,
        )
      : [
          ...others,
          {
            id: createCategoryId(),
            label,
            percent,
            isSavings,
            colorIndex: getNextColorIndex(budget.categories),
          },
        ];

    update({ ...budget, categories });
    successHaptic();
    closeSheet();
  };

  const deleteCategory = () => {
    if (!isSheetVisible || !editingCategory) {
      return;
    }

    Alert.alert("Delete category", `Delete "${editingCategory.label}"?`, [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: () => {
          update({
            ...budget,
            categories: budget.categories.filter(
              (category) => category.id !== editingCategory.id,
            ),
          });
          successHaptic();
          closeSheet();
        },
      },
    ]);
  };

  return {
    breakdown,
    incomeText,
    hasCategories: budget.categories.length > 0,
    isSheetVisible,
    sheetKey,
    isEditing: !!editingCategory,
    sheetInitialLabel: editingCategory?.label ?? "",
    sheetInitialIsSavings: editingCategory?.isSavings === true,
    savingsElsewhere:
      budget.categories.find(
        (category) => category.isSavings && category.id !== editingId,
      )?.label ?? null,
    sheetInitialPercent: getInitialPercent(
      editingCategory?.percent,
      breakdown.remainingPercent,
    ),
    otherPercent,
    changeIncome,
    focusIncome: () => setIsIncomeFocused(true),
    blurIncome: () => setIsIncomeFocused(false),
    openSheet,
    addCategory,
    closeSheet,
    saveCategory,
    deleteCategory,
  };
}
