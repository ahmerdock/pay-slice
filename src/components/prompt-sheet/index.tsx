import { Text, TouchableOpacity } from "react-native";
import BottomSheet from "../bottom-sheet";
import type { IPromptSheetProps } from "./prompt-sheet.interface";
import { promptSheetStyles } from "./prompt-sheet.styles";

export default function PromptSheet(props: IPromptSheetProps) {
  const {
    visible,
    title,
    description,
    note,
    actionLabel,
    onAction,
    onDismiss,
    onStop,
  } = props;

  return (
    <BottomSheet visible={visible} title={title} onClose={onDismiss}>
      <Text style={promptSheetStyles.description}>{description}</Text>

      <TouchableOpacity
        accessibilityRole="button"
        activeOpacity={0.7}
        onPress={onAction}
        style={promptSheetStyles.button("primary")}
      >
        <Text style={promptSheetStyles.buttonText("primary")}>
          {actionLabel}
        </Text>
      </TouchableOpacity>

      <TouchableOpacity
        accessibilityRole="button"
        activeOpacity={0.7}
        onPress={onDismiss}
        style={promptSheetStyles.button("secondary")}
      >
        <Text style={promptSheetStyles.buttonText("secondary")}>Not now</Text>
      </TouchableOpacity>

      <Text style={promptSheetStyles.note}>{note}</Text>

      {onStop ? (
        <TouchableOpacity
          accessibilityRole="button"
          activeOpacity={0.7}
          onPress={onStop}
          style={promptSheetStyles.stopButton}
        >
          <Text style={promptSheetStyles.stopText}>Don&apos;t ask again</Text>
        </TouchableOpacity>
      ) : null}
    </BottomSheet>
  );
}
