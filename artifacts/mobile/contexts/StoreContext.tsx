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

export interface Review {
  id: string;
  name: string;
  rating: number;
  message: string;
  date: string;
}

const SEED_REVIEWS: Review[] = [
  {
    id: "seed1",
    name: "Priya Reddy",
    rating: 5,
    message:
      "Excellent quality kasturi pasupu! My skin has been glowing for weeks. Truly authentic products from a trusted store.",
    date: "2026-04-10T10:00:00Z",
  },
  {
    id: "seed2",
    name: "Ramesh Kumar",
    rating: 5,
    message:
      "Been using the diabetes powder for 2 months. Very good results. The free consultation was very helpful too.",
    date: "2026-04-15T10:00:00Z",
  },
  {
    id: "seed3",
    name: "Sunitha Devi",
    rating: 4,
    message:
      "Bhringraj hair oil is amazing! Hair fall has reduced a lot. WhatsApp ordering is very convenient.",
    date: "2026-04-20T10:00:00Z",
  },
  {
    id: "seed4",
    name: "Venkat Rao",
    rating: 5,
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
  addReview: (review: Omit<Review, "id" | "date">) => void;
  deleteReview: (reviewId: string) => void;
  averageRating: number;
  favoriteIds: Set<string>;
  toggleFavorite: (productId: string) => void;
  isFavorite: (productId: string) => boolean;
}

const StoreContext = createContext<StoreContextType | null>(null);

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [isAdminLoggedIn, setIsAdminLoggedIn] = useState(false);
  const [outOfStockIds, setOutOfStockIds] = useState<Set<string>>(new Set());
  const [productImages, setProductImages] = useState<Record<string, string>>({});
  const [reviews, setReviews] = useState<Review[]>(SEED_REVIEWS);
  const [favoriteIds, setFavoriteIds] = useState<Set<string>>(new Set());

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

  const addReview = useCallback((review: Omit<Review, "id" | "date">) => {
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
  }, []);

  const deleteReview = useCallback((reviewId: string) => {
    setReviews((prev) => {
      const next = prev.filter((r) => r.id !== reviewId);
      AsyncStorage.setItem(REVIEWS_KEY, JSON.stringify(next));
      return next;
    });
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

  const averageRating =
    reviews.length > 0
      ? Math.round(
          (reviews.reduce((s, r) => s + r.rating, 0) / reviews.length) * 10
        ) / 10
      : 0;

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
        reviews,
        addReview,
        deleteReview,
        averageRating,
        favoriteIds,
        toggleFavorite,
        isFavorite,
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
