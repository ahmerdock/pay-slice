export interface ISupportProductDetails {
  id: string;
  displayPrice: string;
}

export interface IUseSupportReturn {
  isAvailable: boolean;
  isProductsLoading: boolean;
  productsById: Record<string, ISupportProductDetails | undefined>;
  purchasingProductId: string | null;
  purchase: (productId: string) => Promise<void>;
}
