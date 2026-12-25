import CalendarClock from "lucide-react-native/icons/calendar-clock";
import { useUnistyles } from "react-native-unistyles";
import { EmptyState, MonthCard } from "@/components";
import { getCategoryColor } from "@/features/home/home.utils";
import { PAGE_TITLES } from "@/constants/routes";
import { DetailLayout } from "@/layouts";
import { formatAmount, formatPercent } from "@/utils/format";
import { getRemainingPercent } from "@/utils/percent";
import {
  formatMonthLabel,
  getTotalPercent,
  toMonthCardRows,
} from "./history.utils";
import useHistory from "./use-history";

export default function History() {
  const { theme } = useUnistyles();
  const { months, expandedMonth, toggleMonth } = useHistory();

  return (
    <DetailLayout titleProps={{ title: PAGE_TITLES.HISTORY }}>
      {months.length === 0 ? (
        <EmptyState
          icon={CalendarClock}
          title="No past months yet"
          description="When a month ends, your plan is saved here automatically so you can look back."
        />
      ) : null}

      {months.map((entry) => {
        const isExpanded = expandedMonth === entry.month;
        const palette = theme.colors.categoryPalette;
        const totalPercent = getTotalPercent(entry.categories);
        const remainingPercent = getRemainingPercent(totalPercent);

        return (
          <MonthCard
            key={entry.month}
            monthLabel={formatMonthLabel(entry.month)}
            incomeText={formatAmount(entry.income)}
            savedText={entry.saved === null ? null : formatAmount(entry.saved)}
            segments={entry.categories.map((category) => ({
              id: category.id,
              percent: category.percent,
              color: getCategoryColor(category.colorIndex, palette),
            }))}
            totalPercent={totalPercent}
            remainingPercent={remainingPercent}
            overText={
              remainingPercent < 0
                ? `Plan went over by ${formatPercent(-remainingPercent)}`
                : null
            }
            // A closed month shows no rows, so they are only built for the open one.
            rows={
              isExpanded
                ? toMonthCardRows(entry, {
                    palette,
                    neutral: theme.colors.track,
                  })
                : []
            }
            expanded={isExpanded}
            onToggle={() => toggleMonth(entry.month)}
          />
        );
      })}
    </DetailLayout>
  );
}
