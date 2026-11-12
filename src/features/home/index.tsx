import { Text, TextInput } from "react-native";
import Animated, {
  FadeIn,
  FadeOut,
  LinearTransition,
} from "react-native-reanimated";
import Plus from "lucide-react-native/icons/plus";
import PieChart from "lucide-react-native/icons/chart-pie";
import { useUnistyles } from "react-native-unistyles";
import {
  ActionCard,
  AllocationBar,
  CategoryRow,
  CategorySheet,
  EmptyState,
  ShortHeading,
} from "@/components";
import { PAGE_TITLES } from "@/constants/routes";
import { TabsLayout } from "@/layouts";
import { formatAmount, formatPercent } from "@/utils/format";
import { homeStyles } from "./home.styles";
import { getCategoryColor, getCategoryColorIndex } from "./home.utils";
import useHome from "./use-home";

export default function Home() {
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
    otherPercent,
    changeIncome,
    focusIncome,
    blurIncome,
    openSheet,
    closeSheet,
    saveCategory,
    deleteCategory,
  } = useHome();

  const { rows, totalPercent, remainingPercent, remainingAmount, isOver } =
    breakdown;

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
          onPress={() => openSheet(null)}
        />
      </Animated.View>

      <CategorySheet
        key={sheetKey}
        visible={isSheetVisible}
        isEdit={isEditing}
        initialLabel={sheetInitialLabel}
        initialPercent={sheetInitialPercent}
        otherPercent={otherPercent}
        onSave={saveCategory}
        onDelete={deleteCategory}
        onClose={closeSheet}
      />
    </TabsLayout>
  );
}
