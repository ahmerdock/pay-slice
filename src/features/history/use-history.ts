import { useState } from "react";
import { tapHaptic } from "@/utils/haptics";
import type { IUseHistoryReturn } from "./history.interface";
import { loadHistory } from "./history.storage";

export default function useHistory(): IUseHistoryReturn {
  // Read once when the screen opens. Months are only added when the app opens
  // in a new month, so nothing changes while this screen is showing.
  const [months] = useState(() => loadHistory().months);
  const [expandedMonth, setExpandedMonth] = useState<string | null>(null);

  // One month open at a time keeps the list short and easy to scan.
  const toggleMonth = (month: string) => {
    tapHaptic();
    setExpandedMonth((current) => (current === month ? null : month));
  };

  return { months, expandedMonth, toggleMonth };
}
