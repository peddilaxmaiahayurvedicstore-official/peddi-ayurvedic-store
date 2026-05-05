import AsyncStorage from "@react-native-async-storage/async-storage";
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";

import { PRODUCTS, Product } from "@/constants/products";

const ADMIN_PASSWORD = "Laxmaiah 2009";
const OUT_OF_STOCK_KEY = "@store_out_of_stock";
const PRODUCT_IMAGES_KEY = "@store_product_images";

interface StoreContextType {
  products: Product[];
  isAdminLoggedIn: boolean;
  outOfStockIds: Set<string>;
  productImages: Record<string, string>;
  adminLogin: (password: string) => boolean;
  adminLogout: () => void;
  toggleOutOfStock: (productId: string) => void;
  updateProductImage: (productId: string, uri: string) => void;
  isOutOfStock: (productId: string) => boolean;
}

const StoreContext = createContext<StoreContextType | null>(null);

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [isAdminLoggedIn, setIsAdminLoggedIn] = useState(false);
  const [outOfStockIds, setOutOfStockIds] = useState<Set<string>>(new Set());
  const [productImages, setProductImages] = useState<Record<string, string>>({});

  useEffect(() => {
    AsyncStorage.getItem(OUT_OF_STOCK_KEY).then((val) => {
      if (val) {
        const arr: string[] = JSON.parse(val);
        setOutOfStockIds(new Set(arr));
      }
    });
    AsyncStorage.getItem(PRODUCT_IMAGES_KEY).then((val) => {
      if (val) {
        setProductImages(JSON.parse(val));
      }
    });
  }, []);

  const adminLogin = useCallback((password: string) => {
    if (password === ADMIN_PASSWORD) {
      setIsAdminLoggedIn(true);
      return true;
    }
    return false;
  }, []);

  const adminLogout = useCallback(() => {
    setIsAdminLoggedIn(false);
  }, []);

  const toggleOutOfStock = useCallback((productId: string) => {
    setOutOfStockIds((prev) => {
      const next = new Set(prev);
      if (next.has(productId)) {
        next.delete(productId);
      } else {
        next.add(productId);
      }
      AsyncStorage.setItem(OUT_OF_STOCK_KEY, JSON.stringify(Array.from(next)));
      return next;
    });
  }, []);

  const updateProductImage = useCallback((productId: string, uri: string) => {
    setProductImages((prev) => {
      const next = { ...prev, [productId]: uri };
      AsyncStorage.setItem(PRODUCT_IMAGES_KEY, JSON.stringify(next));
      return next;
    });
  }, []);

  const isOutOfStock = useCallback(
    (productId: string) => outOfStockIds.has(productId),
    [outOfStockIds]
  );

  const products = PRODUCTS.map((p) => ({
    ...p,
    image: productImages[p.id] ?? p.image,
  }));

  return (
    <StoreContext.Provider
      value={{
        products,
        isAdminLoggedIn,
        outOfStockIds,
        productImages,
        adminLogin,
        adminLogout,
        toggleOutOfStock,
        updateProductImage,
        isOutOfStock,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error("useStore must be used within StoreProvider");
  return ctx;
}
