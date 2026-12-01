import { Platform, Text, TextInput } from "react-native";
import Animated, {
  FadeIn,
  FadeOut,
  LinearTransition,
} from "react-native-reanimated";
import { router } from "expo-router";
import CalendarClock from "lucide-react-native/icons/calendar-clock";
import Plus from "lucide-react-native/icons/plus";
import PieChart from "lucide-react-native/icons/chart-pie";
import ChevronRight from "lucide-react-native/icons/chevron-right";
import { useUnistyles } from "react-native-unistyles";
import {
  ActionCard,
  AllocationBar,
  AppIcon,
  CategoryRow,
  CategorySheet,
  EmptyState,
  ShortHeading,
} from "@/components";
import { PAGE_TITLES, ROUTE_PATHS } from "@/constants/routes";
import { TabsLayout } from "@/layouts";
import { formatAmount, formatPercent } from "@/utils/format";
import { IHomeProps } from "./home.interface";
import { homeStyles } from "./home.styles";
import { getCategoryColor, getCategoryColorIndex } from "./home.utils";
import useHome from "./use-home";

export default function Home({ onSheetChange }: IHomeProps) {
  const { theme } = useUnistyles();
  const {
    breakdown,
    incomeText,
    hasCategories,
    isSheetVisible,
    sheetKey,
    isEditing,
    sheetInitialLabel,
    sheetInitialPercent,
    sheetInitialIsSavings,
    savingsElsewhere,
    otherPercent,
    changeIncome,
    focusIncome,
    blurIncome,
    openSheet,
    addCategory,
    closeSheet,
    saveCategory,
    deleteCategory,
  } = useHome(onSheetChange);

  const { rows, totalPercent, remainingPercent, remainingAmount, isOver } =
    breakdown;

  const chevron = (
    <AppIcon icon={ChevronRight} size={20} color={theme.colors.textSecondary} />
  );

  const rowColors = rows.map((row, index) =>
    getCategoryColor(
      getCategoryColorIndex(row, index),
      theme.colors.categoryPalette,
    ),
  );
  const segments = rows.map((row, index) => ({
    id: row.id,
    percent: row.percent,
    color: rowColors[index],
  }));

  return (
    <TabsLayout titleProps={{ title: PAGE_TITLES.HOME }}>
      <ShortHeading heading="MONTHLY INCOME" />

      <TextInput
        accessibilityLabel="Monthly income"
        value={incomeText}
        onChangeText={changeIncome}
        onFocus={focusIncome}
        onBlur={blurIncome}
        placeholder="0"
        placeholderTextColor={theme.colors.textSecondary}
        keyboardType="decimal-pad"
        maxLength={15}
        style={homeStyles.incomeInput}
      />

      {hasCategories ? (
        <>
          <Text
            accessibilityLiveRegion="polite"
            style={homeStyles.headline(isOver)}
          >
            {isOver
              ? `Over by ${formatAmount(Math.abs(remainingAmount))}`
              : `${formatAmount(remainingAmount)} left to allocate`}
          </Text>
          <AllocationBar
            segments={segments}
            totalPercent={totalPercent}
            remainingPercent={remainingPercent}
          />
        </>
      ) : null}

      <ShortHeading heading="CATEGORIES" />

      {!hasCategories ? (
        <EmptyState
          icon={PieChart}
          title="No categories yet"
          description="Split your income by percentage, like Rent 30% or Savings 20%."
          action={
            Platform.OS === "android"
              ? {
                  label: "Have a backup? Restore it",
                  onPress: () => router.push(ROUTE_PATHS.BACKUP),
                }
              : undefined
          }
        />
      ) : null}

      {rows.map((row, index) => (
        <Animated.View
          key={row.id}
          entering={FadeIn}
          exiting={FadeOut}
          layout={LinearTransition}
        >
          <CategoryRow
            label={row.label}
            percentText={formatPercent(row.percent)}
            amountText={formatAmount(row.amount)}
            color={rowColors[index]}
            badge={row.isSavings ? "Savings" : undefined}
            onPress={() => openSheet(row.id)}
          />
        </Animated.View>
      ))}

      {remainingPercent !== 0 ? (
        <Animated.View layout={LinearTransition}>
          <CategoryRow
            label={isOver ? "Over by" : "Unallocated"}
            percentText={formatPercent(Math.abs(remainingPercent))}
            amountText={formatAmount(Math.abs(remainingAmount))}
            color={isOver ? theme.colors.warning : theme.colors.track}
            tone={isOver ? "warning" : "muted"}
          />
        </Animated.View>
      ) : null}

      <Animated.View layout={LinearTransition}>
        <ActionCard
          label="Add category"
          description="Split your income by percentage"
          icon={Plus}
          onPress={addCategory}
        />
      </Animated.View>

      <Animated.View layout={LinearTransition}>
        <ActionCard
          label="Past months"
          description="See how earlier months went"
          icon={CalendarClock}
          trailing={chevron}
          onPress={() => router.push(ROUTE_PATHS.HISTORY)}
        />
      </Animated.View>

      <CategorySheet
        key={sheetKey}
        visible={isSheetVisible}
        isEdit={isEditing}
        initialLabel={sheetInitialLabel}
        initialPercent={sheetInitialPercent}
        initialIsSavings={sheetInitialIsSavings}
        savingsElsewhere={savingsElsewhere}
        otherPercent={otherPercent}
        onSave={saveCategory}
        onDelete={deleteCategory}
        onClose={closeSheet}
      />
    </TabsLayout>
  );
}
