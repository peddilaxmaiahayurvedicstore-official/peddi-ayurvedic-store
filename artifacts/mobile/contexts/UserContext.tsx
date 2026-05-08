import AsyncStorage from "@react-native-async-storage/async-storage";
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";

const USER_KEY = "@store_user_profile";
const LAST_PROFILE_KEY = "@store_last_profile";

export interface UserProfile {
  name: string;
  email: string;
  phone?: string;
}

interface UserContextType {
  user: UserProfile | null;
  isLoading: boolean;
  signIn: (profile: UserProfile) => Promise<void>;
  signOut: () => Promise<void>;
  updateProfile: (updates: Partial<UserProfile>) => Promise<void>;
}

const UserContext = createContext<UserContextType | null>(null);

export function UserProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    AsyncStorage.getItem(USER_KEY)
      .then((val) => {
        if (val) setUser(JSON.parse(val));
      })
      .finally(() => setIsLoading(false));
  }, []);

  const signIn = useCallback(async (profile: UserProfile) => {
    await AsyncStorage.setItem(USER_KEY, JSON.stringify(profile));
    await AsyncStorage.setItem(LAST_PROFILE_KEY, JSON.stringify(profile));
    setUser(profile);
  }, []);

  const signOut = useCallback(async () => {
    const currentVal = await AsyncStorage.getItem(USER_KEY);
    if (currentVal) {
      await AsyncStorage.setItem(LAST_PROFILE_KEY, currentVal);
    }
    await AsyncStorage.removeItem(USER_KEY);
    setUser(null);
  }, []);

  const updateProfile = useCallback(async (updates: Partial<UserProfile>) => {
    setUser((prev) => {
      if (!prev) return prev;
      const next = { ...prev, ...updates };
      AsyncStorage.setItem(USER_KEY, JSON.stringify(next));
      AsyncStorage.setItem(LAST_PROFILE_KEY, JSON.stringify(next));
      return next;
    });
  }, []);

  return (
    <UserContext.Provider value={{ user, isLoading, signIn, signOut, updateProfile }}>
      {children}
    </UserContext.Provider>
  );
}

export function useUser() {
  const ctx = useContext(UserContext);
  if (!ctx) throw new Error("useUser must be used within UserProvider");
  return ctx;
}

export { LAST_PROFILE_KEY };
