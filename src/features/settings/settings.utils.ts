import { Platform } from "react-native";

export const getPhoneModel = () =>
  Platform.OS === "android" ? Platform.constants.Model : Platform.OS;
