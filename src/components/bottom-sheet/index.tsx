import {
  KeyboardAvoidingView,
  Modal,
  Pressable,
  Text,
  View,
} from "react-native";
import type { IBottomSheetProps } from "./bottom-sheet.interface";
import { bottomSheetStyles } from "./bottom-sheet.styles";

export default function BottomSheet(props: IBottomSheetProps) {
  const { visible, title, onClose, children } = props;

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <KeyboardAvoidingView
        behavior="padding"
        style={bottomSheetStyles.backdrop}
      >
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Close"
          style={bottomSheetStyles.dismissArea}
          onPress={onClose}
        />

        <View style={bottomSheetStyles.sheet}>
          <View style={bottomSheetStyles.handle} />

          <Text accessibilityRole="header" style={bottomSheetStyles.title}>
            {title}
          </Text>

          {children}
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}
