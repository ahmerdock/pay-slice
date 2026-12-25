export interface ISupportProductDetails {
  displayPrice: string;
}

export interface IUseSupportReturn {
  isAvailable: boolean;
  isProductsLoading: boolean;
  // Google Play gave no tips to show, so every card is disabled.
  isStoreUnavailable: boolean;
  productsById: Record<string, ISupportProductDetails | undefined>;
  purchasingProductId: string | null;
  purchase: (productId: string) => Promise<void>;
}
