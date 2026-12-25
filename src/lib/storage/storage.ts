import { createMMKV } from "react-native-mmkv";

// The one MMKV store. Each feature reads and writes it in its own storage file.
export const mmkvStorage = createMMKV();
