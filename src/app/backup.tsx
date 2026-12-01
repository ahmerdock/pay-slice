import { Platform } from "react-native";
import { Redirect } from "expo-router";
import Backup from "@/features/backup";

export default function BackupScreen() {
  return Platform.OS === "android" ? <Backup /> : <Redirect href="/" />;
}
