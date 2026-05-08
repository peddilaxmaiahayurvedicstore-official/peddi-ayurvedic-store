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
const REVIEWS_KEY = "@store_reviews";
const FAVORITES_KEY = "@store_favorites";
const PRODUCT_OVERRIDES_KEY = "@store_product_overrides";
const CUSTOM_PRODUCTS_KEY = "@store_custom_products";
const USER_REVIEWS_KEY = "@store_user_reviews";

export interface Review {
  id: string;
  name: string;
  rating: number;
  title?: string;
  message: string;
  date: string;
  photo?: string;
}

const SEED_REVIEWS: Review[] = [
  {
    id: "seed1",
    name: "Priya Reddy",
    rating: 5,
    title: "Excellent quality!",
    message:
      "Excellent quality kasturi pasupu! My skin has been glowing for weeks. Truly authentic products from a trusted store.",
    date: "2026-04-10T10:00:00Z",
  },
  {
    id: "seed2",
    name: "Ramesh Kumar",
    rating: 5,
    title: "Very good results",
    message:
      "Been using the diabetes powder for 2 months. Very good results. The free consultation was very helpful too.",
    date: "2026-04-15T10:00:00Z",
  },
  {
    id: "seed3",
    name: "Sunitha Devi",
    rating: 4,
    title: "Great for hair fall",
    message:
      "Bhringraj hair oil is amazing! Hair fall has reduced a lot. WhatsApp ordering is very convenient.",
    date: "2026-04-20T10:00:00Z",
  },
  {
    id: "seed4",
    name: "Venkat Rao",
    rating: 5,
    title: "100+ years of trust!",
    message:
      "100+ years of trust! The amrutha dhara oil works wonders for headaches. Highly recommend this store to everyone.",
    date: "2026-04-28T10:00:00Z",
  },
];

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
  reviews: Review[];
  addReview: (review: Omit<Review, "id" | "date">, userKey?: string) => void;
  updateReview: (reviewId: string, updates: Omit<Review, "id" | "date">) => void;
  deleteReview: (reviewId: string, userKey?: string) => void;
  averageRating: number;
  favoriteIds: Set<string>;
  toggleFavorite: (productId: string) => void;
  isFavorite: (productId: string) => boolean;
  updateProduct: (productId: string, updates: Partial<Product>) => void;
  addCustomProduct: (productData: Omit<Product, "id" | "isCustom">) => string;
  removeCustomProduct: (productId: string) => void;
  userReviewMap: Record<string, string>;
  getUserReview: (userKey: string) => Review | undefined;
}

const StoreContext = createContext<StoreContextType | null>(null);

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [isAdminLoggedIn, setIsAdminLoggedIn] = useState(false);
  const [outOfStockIds, setOutOfStockIds] = useState<Set<string>>(new Set());
  const [productImages, setProductImages] = useState<Record<string, string>>({});
  const [reviews, setReviews] = useState<Review[]>(SEED_REVIEWS);
  const [favoriteIds, setFavoriteIds] = useState<Set<string>>(new Set());
  const [productOverrides, setProductOverrides] = useState<Record<string, Partial<Product>>>({});
  const [customProducts, setCustomProducts] = useState<Product[]>([]);
  const [userReviewMap, setUserReviewMap] = useState<Record<string, string>>({});

  useEffect(() => {
    AsyncStorage.getItem(OUT_OF_STOCK_KEY).then((val) => {
      if (val) setOutOfStockIds(new Set(JSON.parse(val) as string[]));
    });
    AsyncStorage.getItem(PRODUCT_IMAGES_KEY).then((val) => {
      if (val) setProductImages(JSON.parse(val));
    });
    AsyncStorage.getItem(REVIEWS_KEY).then((val) => {
      if (val) {
        const saved: Review[] = JSON.parse(val);
        if (saved.length > 0) setReviews(saved);
      } else {
        AsyncStorage.setItem(REVIEWS_KEY, JSON.stringify(SEED_REVIEWS));
      }
    });
    AsyncStorage.getItem(FAVORITES_KEY).then((val) => {
      if (val) setFavoriteIds(new Set(JSON.parse(val) as string[]));
    });
    AsyncStorage.getItem(PRODUCT_OVERRIDES_KEY).then((val) => {
      if (val) setProductOverrides(JSON.parse(val));
    });
    AsyncStorage.getItem(CUSTOM_PRODUCTS_KEY).then((val) => {
      if (val) setCustomProducts(JSON.parse(val));
    });
    AsyncStorage.getItem(USER_REVIEWS_KEY).then((val) => {
      if (val) setUserReviewMap(JSON.parse(val));
    });
  }, []);

  const adminLogin = useCallback((password: string) => {
    if (password === ADMIN_PASSWORD) {
      setIsAdminLoggedIn(true);
      return true;
    }
    return false;
  }, []);

  const adminLogout = useCallback(() => setIsAdminLoggedIn(false), []);

  const toggleOutOfStock = useCallback((productId: string) => {
    setOutOfStockIds((prev) => {
      const next = new Set(prev);
      next.has(productId) ? next.delete(productId) : next.add(productId);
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

  const addReview = useCallback(
    (review: Omit<Review, "id" | "date">, userKey?: string) => {
      const newReview: Review = {
        ...review,
        id: Date.now().toString(),
        date: new Date().toISOString(),
      };
      setReviews((prev) => {
        const next = [newReview, ...prev];
        AsyncStorage.setItem(REVIEWS_KEY, JSON.stringify(next));
        return next;
      });
      if (userKey) {
        setUserReviewMap((prev) => {
          const next = { ...prev, [userKey]: newReview.id };
          AsyncStorage.setItem(USER_REVIEWS_KEY, JSON.stringify(next));
          return next;
        });
      }
    },
    []
  );

  const updateReview = useCallback(
    (reviewId: string, updates: Omit<Review, "id" | "date">) => {
      setReviews((prev) => {
        const next = prev.map((r) =>
          r.id === reviewId
            ? { ...r, ...updates, date: new Date().toISOString() }
            : r
        );
        AsyncStorage.setItem(REVIEWS_KEY, JSON.stringify(next));
        return next;
      });
    },
    []
  );

  const deleteReview = useCallback((reviewId: string, userKey?: string) => {
    setReviews((prev) => {
      const next = prev.filter((r) => r.id !== reviewId);
      AsyncStorage.setItem(REVIEWS_KEY, JSON.stringify(next));
      return next;
    });
    if (userKey) {
      setUserReviewMap((prev) => {
        const next = { ...prev };
        delete next[userKey];
        AsyncStorage.setItem(USER_REVIEWS_KEY, JSON.stringify(next));
        return next;
      });
    }
  }, []);

  const toggleFavorite = useCallback((productId: string) => {
    setFavoriteIds((prev) => {
      const next = new Set(prev);
      next.has(productId) ? next.delete(productId) : next.add(productId);
      AsyncStorage.setItem(FAVORITES_KEY, JSON.stringify(Array.from(next)));
      return next;
    });
  }, []);

  const isFavorite = useCallback(
    (productId: string) => favoriteIds.has(productId),
    [favoriteIds]
  );

  const updateProduct = useCallback((productId: string, updates: Partial<Product>) => {
    setProductOverrides((prev) => {
      const next = { ...prev, [productId]: { ...(prev[productId] ?? {}), ...updates } };
      AsyncStorage.setItem(PRODUCT_OVERRIDES_KEY, JSON.stringify(next));
      return next;
    });
  }, []);

  const addCustomProduct = useCallback(
    (productData: Omit<Product, "id" | "isCustom">): string => {
      const newId = `custom_${Date.now()}`;
      const newProduct: Product = { ...productData, id: newId, isCustom: true };
      setCustomProducts((prev) => {
        const next = [...prev, newProduct];
        AsyncStorage.setItem(CUSTOM_PRODUCTS_KEY, JSON.stringify(next));
        return next;
      });
      return newId;
    },
    []
  );

  const removeCustomProduct = useCallback((productId: string) => {
    setCustomProducts((prev) => {
      const next = prev.filter((p) => p.id !== productId);
      AsyncStorage.setItem(CUSTOM_PRODUCTS_KEY, JSON.stringify(next));
      return next;
    });
  }, []);

  const getUserReview = useCallback(
    (userKey: string): Review | undefined => {
      const reviewId = userReviewMap[userKey];
      if (!reviewId) return undefined;
      return reviews.find((r) => r.id === reviewId);
    },
    [userReviewMap, reviews]
  );

  const averageRating =
    reviews.length > 0
      ? Math.round(
          (reviews.reduce((s, r) => s + r.rating, 0) / reviews.length) * 10
        ) / 10
      : 0;

  const products = [
    ...PRODUCTS.map((p) => ({
      ...p,
      ...(productOverrides[p.id] ?? {}),
      image: productOverrides[p.id]?.image ?? productImages[p.id] ?? p.image,
    })),
    ...customProducts.map((p) => ({
      ...p,
      ...(productOverrides[p.id] ?? {}),
      image: productOverrides[p.id]?.image ?? productImages[p.id] ?? p.image,
    })),
  ];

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
        reviews,
        addReview,
        updateReview,
        deleteReview,
        averageRating,
        favoriteIds,
        toggleFavorite,
        isFavorite,
        updateProduct,
        addCustomProduct,
        removeCustomProduct,
        userReviewMap,
        getUserReview,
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
