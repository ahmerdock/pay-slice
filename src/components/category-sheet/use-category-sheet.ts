import { useRef, useState } from "react";
import type { TextInputInstance } from "react-native";
import {
  parsePositiveNumber,
  sanitizeDecimalInput,
} from "@/utils/number-input";
import type { IUseCategorySheetProps } from "./category-sheet.interface";
import { getLimitMessage } from "./category-sheet.utils";

export default function useCategorySheet(props: IUseCategorySheetProps) {
  const {
    isEdit,
    initialLabel,
    initialPercent,
    initialIsSavings,
    otherPercent,
    onSave,
  } = props;

  const percentInputRef = useRef<TextInputInstance>(null);

  const [label, setLabel] = useState(initialLabel);
  const [percentText, setPercentText] = useState(initialPercent);
  const [isSavings, setIsSavings] = useState(initialIsSavings);

  const percent = parsePositiveNumber(percentText);
  const trimmedLabel = label.trim();

  const warning = getLimitMessage({
    percent,
    otherPercent,
    originalPercent: isEdit ? parsePositiveNumber(initialPercent) : 0,
  });
  const canSave = trimmedLabel.length > 0 && percent > 0 && warning === null;

  const save = () => {
    if (canSave) {
      onSave(trimmedLabel, percent, isSavings);
    }
  };

  const focusPercentInput = () => percentInputRef.current?.focus();

  return {
    percentInputRef,
    focusPercentInput,
    label,
    percentText,
    canSave,
    warning,
    isSavings,
    setIsSavings,
    setLabel,
    setPercentText: (text: string) =>
      setPercentText(sanitizeDecimalInput(text)),
    save,
  };
}
