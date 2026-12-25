import { ActivityIndicator, Text } from "react-native";
import { useUnistyles } from "react-native-unistyles";
import { PAGE_TITLES } from "@/constants/routes";
import { ActionCard, actionCardStyles, ShortHeading } from "@/components";
import { TabsLayout } from "@/layouts";
import { SUPPORT_PRODUCTS } from "./support.data";
import { supportStyles } from "./support.styles";
import useSupport from "./use-support";

export default function Support() {
  const { theme } = useUnistyles();
  const {
    isAvailable,
    isProductsLoading,
    isStoreChecked,
    isStoreUnavailable,
    productsById,
    purchasingProductId,
    purchase,
  } = useSupport();

  return (
    <TabsLayout titleProps={{ title: PAGE_TITLES.SUPPORT }}>
      <ShortHeading heading="SUPPORT THE APP" />

      <Text style={supportStyles.intro}>
        Pay Slice is free and has no ads. A tip helps keep it that way.
      </Text>

      {!isAvailable ? (
        <Text style={supportStyles.notice}>
          Tips are only available on Android with Google Play.
        </Text>
      ) : null}

      {isStoreUnavailable ? (
        <Text style={supportStyles.notice}>
          Couldn&apos;t load tips from Google Play. Please try again later.
        </Text>
      ) : null}

      {SUPPORT_PRODUCTS.map((tier) => {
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
              ) : displayPrice || isStoreChecked ? (
                <Text style={actionCardStyles.trailingText}>
                  {displayPrice ?? "Unavailable"}
                </Text>
              ) : null
            }
          />
        );
      })}
    </TabsLayout>
  );
}
