import AsyncStorage from "@react-native-async-storage/async-storage";
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";

const USER_KEY = "@store_user_profile";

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
    setUser(profile);
  }, []);

  const signOut = useCallback(async () => {
    await AsyncStorage.removeItem(USER_KEY);
    setUser(null);
  }, []);

  return (
    <UserContext.Provider value={{ user, isLoading, signIn, signOut }}>
      {children}
    </UserContext.Provider>
  );
}

export function useUser() {
  const ctx = useContext(UserContext);
  if (!ctx) throw new Error("useUser must be used within UserProvider");
  return ctx;
}
