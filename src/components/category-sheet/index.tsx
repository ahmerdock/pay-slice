import {
  KeyboardAvoidingView,
  Modal,
  Pressable,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { useUnistyles } from "react-native-unistyles";
import CustomSwitch from "../custom-switch";
import { ICategorySheetProps } from "./category-sheet.interface";
import { categorySheetStyles } from "./category-sheet.styles";
import useCategorySheet from "./use-category-sheet";

export default function CategorySheet(props: ICategorySheetProps) {
  const { visible, isEdit, savingsElsewhere, onDelete, onClose } = props;

  const { theme } = useUnistyles();
  const {
    percentInputRef,
    focusPercentInput,
    label,
    percentText,
    canSave,
    warning,
    isSavings,
    setIsSavings,
    setLabel,
    setPercentText,
    save,
  } = useCategorySheet(props);

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <KeyboardAvoidingView
        behavior="padding"
        style={categorySheetStyles.backdrop}
      >
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Close"
          style={categorySheetStyles.dismissArea}
          onPress={onClose}
        />

        <View style={categorySheetStyles.sheet}>
          <View style={categorySheetStyles.handle} />

          <Text accessibilityRole="header" style={categorySheetStyles.title}>
            {isEdit ? "Edit category" : "New category"}
          </Text>

          <Text style={categorySheetStyles.fieldLabel}>Label</Text>
          <TextInput
            accessibilityLabel="Category label"
            value={label}
            onChangeText={setLabel}
            placeholder="Savings"
            placeholderTextColor={theme.colors.textSecondary}
            maxLength={40}
            returnKeyType="next"
            submitBehavior="submit"
            onSubmitEditing={focusPercentInput}
            style={categorySheetStyles.input}
          />

          <Text style={categorySheetStyles.fieldLabel}>Percentage</Text>
          <TextInput
            ref={percentInputRef}
            accessibilityLabel="Percentage"
            value={percentText}
            onChangeText={setPercentText}
            placeholder="14"
            placeholderTextColor={theme.colors.textSecondary}
            keyboardType="decimal-pad"
            maxLength={6}
            style={categorySheetStyles.input}
          />

          <View style={categorySheetStyles.switchRow}>
            <View style={categorySheetStyles.switchText}>
              <Text style={categorySheetStyles.switchLabel}>
                Counts as savings
              </Text>
              <Text style={categorySheetStyles.switchHint}>
                {isSavings && savingsElsewhere
                  ? `Moves the savings tag from "${savingsElsewhere}"`
                  : "Shown as saved in your past months"}
              </Text>
            </View>
            <CustomSwitch
              value={isSavings}
              onValueChange={setIsSavings}
              accessibilityLabel="Counts as savings"
            />
          </View>

          {warning ? (
            <Text
              accessibilityLiveRegion="polite"
              style={categorySheetStyles.warning}
            >
              {warning}
            </Text>
          ) : null}

          <View style={categorySheetStyles.actions}>
            <TouchableOpacity
              accessibilityRole="button"
              activeOpacity={0.7}
              onPress={onClose}
              style={categorySheetStyles.button("secondary", false)}
            >
              <Text style={categorySheetStyles.buttonText("secondary")}>
                Cancel
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              accessibilityRole="button"
              activeOpacity={0.7}
              disabled={!canSave}
              accessibilityState={{ disabled: !canSave }}
              onPress={save}
              style={categorySheetStyles.button("primary", !canSave)}
            >
              <Text style={categorySheetStyles.buttonText("primary")}>
                Save
              </Text>
            </TouchableOpacity>
          </View>

          {isEdit ? (
            <TouchableOpacity
              accessibilityRole="button"
              activeOpacity={0.7}
              onPress={onDelete}
              style={categorySheetStyles.deleteButton}
            >
              <Text style={categorySheetStyles.deleteText}>
                Delete category
              </Text>
            </TouchableOpacity>
          ) : null}
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}
