import { Modal, Pressable, Text, TouchableOpacity, View } from "react-native";
import { IPromptSheetProps } from "./prompt-sheet.interface";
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
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onDismiss}
    >
      <View style={promptSheetStyles.backdrop}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Close"
          style={promptSheetStyles.dismissArea}
          onPress={onDismiss}
        />

        <View style={promptSheetStyles.sheet}>
          <View style={promptSheetStyles.handle} />

          <Text accessibilityRole="header" style={promptSheetStyles.title}>
            {title}
          </Text>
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
            <Text style={promptSheetStyles.buttonText("secondary")}>
              Not now
            </Text>
          </TouchableOpacity>

          <Text style={promptSheetStyles.note}>{note}</Text>

          {onStop ? (
            <TouchableOpacity
              accessibilityRole="button"
              activeOpacity={0.7}
              onPress={onStop}
              style={promptSheetStyles.stopButton}
            >
              <Text style={promptSheetStyles.stopText}>
                Don&apos;t ask again
              </Text>
            </TouchableOpacity>
          ) : null}
        </View>
      </View>
    </Modal>
  );
}
