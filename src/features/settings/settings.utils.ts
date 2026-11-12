import { Platform } from "react-native";

export const getPhoneModel = () => {
  const constants = Platform.constants as { Model?: string } | undefined;

  return constants?.Model ?? Platform.OS;
};
