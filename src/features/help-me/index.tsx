import { ActivityIndicator, Text } from "react-native";
import { useUnistyles } from "react-native-unistyles";
import { PAGE_TITLES } from "@/constants/routes";
import { ActionCard, actionCardStyles, ShortHeading } from "@/components";
import { TabsLayout } from "@/layouts";
import { HELP_ME_PRODUCTS } from "./help-me.data";
import { helpMeStyles } from "./help-me.styles";
import useHelpMe from "./use-help-me";

export default function HelpMe() {
  const { theme } = useUnistyles();
  const {
    isAvailable,
    isProductsLoading,
    productsById,
    purchasingProductId,
    purchase,
  } = useHelpMe();

  return (
    <TabsLayout titleProps={{ title: PAGE_TITLES.HELP_ME }}>
      <ShortHeading heading="SUPPORT THE APP" />

      <Text style={helpMeStyles.intro}>
        Pay Slice is free and has no ads. A tip helps keep it that way.
      </Text>

      {!isAvailable ? (
        <Text style={helpMeStyles.notice}>
          Tips are only available on Android with Google Play.
        </Text>
      ) : null}

      {HELP_ME_PRODUCTS.map((tier) => {
        const isPurchasing = purchasingProductId === tier.id;
        const displayPrice = productsById[tier.id]?.displayPrice;

        return (
          <ActionCard
            key={tier.id}
            label={tier.label}
            description={tier.description}
            icon={tier.icon}
            highlighted={tier.highlighted}
            disabled={
              !isAvailable ||
              isProductsLoading ||
              !productsById[tier.id] ||
              isPurchasing
            }
            onPress={() => purchase(tier.id)}
            trailing={
              isPurchasing || (isProductsLoading && !displayPrice) ? (
                <ActivityIndicator size="small" color={theme.colors.primary} />
              ) : displayPrice ? (
                <Text style={actionCardStyles.trailingText}>
                  {displayPrice}
                </Text>
              ) : null
            }
          />
        );
      })}
    </TabsLayout>
  );
}
