import { Text } from "react-native";
import Cloud from "lucide-react-native/icons/cloud";
import CloudDownload from "lucide-react-native/icons/cloud-download";
import CloudUpload from "lucide-react-native/icons/cloud-upload";
import LogOut from "lucide-react-native/icons/log-out";
import Trash from "lucide-react-native/icons/trash";
import { ActionCard, ShortHeading } from "@/components";
import { PAGE_TITLES } from "@/constants/routes";
import { DetailLayout } from "@/layouts";
import { backupStyles } from "./backup.styles";
import { formatSavedAt } from "./backup.utils";
import useBackup from "./use-backup";

export default function Backup() {
  const { state, task, connect, backUp, restore, deleteBackup, disconnect } =
    useBackup();

  const isBusy = task !== null;

  if (!state) {
    return (
      <DetailLayout titleProps={{ title: PAGE_TITLES.BACKUP }}>
        <ActionCard
          label="Connect Google Drive"
          description={
            task === "connect" ? "Connecting…" : "Back up and restore your data"
          }
          icon={Cloud}
          disabled={isBusy}
          onPress={connect}
        />

        <Text style={backupStyles.note}>
          Optional. Your budget and past months are saved in a private folder in
          your own Google Drive that only Pay Slice can use. We never receive
          them, and Pay Slice can&apos;t see your other files.
        </Text>
      </DetailLayout>
    );
  }

  return (
    <DetailLayout titleProps={{ title: PAGE_TITLES.BACKUP }}>
      <ShortHeading heading="GOOGLE DRIVE" />

      <ActionCard
        label={state.email || "Connected"}
        singleLineLabel
        description={
          state.lastSavedAt
            ? `Last backup: ${formatSavedAt(state.lastSavedAt)}`
            : "Not backed up from this phone yet"
        }
        icon={Cloud}
      />

      <ActionCard
        label="Back up now"
        description={
          task === "backup" ? "Backing up…" : "Save your budget and past months"
        }
        icon={CloudUpload}
        disabled={isBusy}
        onPress={backUp}
      />

      <ActionCard
        label="Restore"
        description={
          task === "restore" ? "Restoring…" : "Bring back your last backup"
        }
        icon={CloudDownload}
        disabled={isBusy}
        onPress={restore}
      />

      <ShortHeading heading="MANAGE" style={backupStyles.section} />

      <ActionCard
        label="Delete backup"
        description={
          task === "delete" ? "Deleting…" : "Remove it from your Google Drive"
        }
        icon={Trash}
        disabled={isBusy}
        onPress={deleteBackup}
      />

      <ActionCard
        label="Disconnect"
        description="Your backup stays in your Google Drive"
        icon={LogOut}
        disabled={isBusy}
        onPress={disconnect}
      />

      <Text style={backupStyles.note}>
        Backups happen only when you tap Back up now. Theme and tips are not
        included.
      </Text>
    </DetailLayout>
  );
}
