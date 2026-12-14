"use client";

import { useRouter } from "next/navigation";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import {
  auth,
  db,
  accountsConfigured,
  googleProvider,
  facebookProvider,
} from "./firebase";
import {
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
  signInWithPopup,
  onAuthStateChanged,
  updateProfile,
  sendPasswordResetEmail,
} from "firebase/auth";
import { doc, onSnapshot } from "firebase/firestore";
import { accountRequest } from "./account-client";
import { restorePreferences, type ToolPreferences } from "./tool-preferences";

export type UserPlan = "free" | "pro";
export type UserRole = "user" | "admin";
export interface User {
  id: string;
  name: string;
  email: string;
  plan: UserPlan;
  role: UserRole;
}
interface AuthContextType {
  user: User | null;
  accountsAvailable: boolean;
  isLoading: boolean;
  accountError: string;
  billingError: string;
  isBillingLoading: boolean;
  loginWithPassword: (email: string, password: string) => Promise<void>;
  signUp: (email: string, password: string, name?: string) => Promise<void>;
  loginWithGoogle: () => Promise<void>;
  loginWithFacebook: () => Promise<void>;
  resetPassword: (email: string) => Promise<void>;
  logout: () => Promise<void>;
  upgradeToPro: () => Promise<void>;
}
const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({
  children,
  serverReady = false,
}: {
  children: React.ReactNode;
  serverReady?: boolean;
}) {
  const accountsAvailable = accountsConfigured && serverReady;
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(accountsAvailable);
  const [accountError, setAccountError] = useState("");
  const [billingError, setBillingError] = useState("");
  const [isBillingLoading, setIsBillingLoading] = useState(false);

  useEffect(() => {
    if (!accountsAvailable) return;
    let version = 0;
    let unsubscribeDoc: (() => void) | undefined;
    const unsubscribeAuth = onAuthStateChanged(auth, async (firebaseUser) => {
      const current = ++version;
      unsubscribeDoc?.();
      setUser(null);
      setAccountError("");
      setBillingError("");
      if (!firebaseUser) {
        setIsLoading(false);
        return;
      }
      setIsLoading(true);
      const baseline: User = {
        id: firebaseUser.uid,
        name: firebaseUser.displayName || "",
        email: firebaseUser.email || "",
        plan: "free",
        role: "user",
      };
      try {
        const data = await accountRequest<{
          user: User;
          preferences: ToolPreferences;
        }>("/api/account");
        if (current !== version) return;
        try {
          restorePreferences(data.preferences);
        } catch {
          /* Account sign-in works when browser storage is unavailable. */
        }
        setUser(data.user);
        unsubscribeDoc = onSnapshot(
          doc(db, "users", firebaseUser.uid),
          (snapshot) => {
            if (current !== version || !snapshot.exists()) return;
            const profile = snapshot.data();
            setUser({
              ...baseline,
              name: profile.name || baseline.name,
              plan: profile.plan === "pro" ? "pro" : "free",
              role: profile.role === "admin" ? "admin" : "user",
            });
          },
          () => {
            if (current === version)
              setAccountError(
                "Your account is signed in, but live plan updates are unavailable. Refresh to try again.",
              );
          },
        );
      } catch {
        if (current === version) {
          setUser(baseline);
          setAccountError(
            "You are signed in, but your saved account could not be loaded. Refresh before making changes.",
          );
        }
      } finally {
        if (current === version) setIsLoading(false);
      }
    });
    return () => {
      ++version;
      unsubscribeAuth();
      unsubscribeDoc?.();
    };
  }, [accountsAvailable]);

  const loginWithPassword = useCallback(
    async (email: string, password: string) => {
      await signInWithEmailAndPassword(auth, email.trim(), password);
    },
    [],
  );
  const signUp = useCallback(
    async (email: string, password: string, name?: string) => {
      const credential = await createUserWithEmailAndPassword(
        auth,
        email.trim(),
        password,
      );
      if (name?.trim())
        await updateProfile(credential.user, { displayName: name.trim() });
    },
    [],
  );
  const loginWithGoogle = useCallback(async () => {
    await signInWithPopup(auth, googleProvider);
  }, []);
  const loginWithFacebook = useCallback(async () => {
    await signInWithPopup(auth, facebookProvider);
  }, []);
  const resetPassword = useCallback(async (email: string) => {
    await sendPasswordResetEmail(auth, email.trim());
  }, []);
  const logout = useCallback(async () => {
    await signOut(auth);
  }, []);
  const upgradeToPro = useCallback(async () => {
    if (!auth.currentUser) {
      router.push("/login?plan=pro");
      return;
    }
    setBillingError("");
    setIsBillingLoading(true);
    try {
      const data = await accountRequest<{ url: string }>("/api/checkout", {
        method: "POST",
      });
      window.location.assign(data.url);
    } catch (error) {
      setBillingError(
        error instanceof Error
          ? error.message
          : "Checkout is unavailable. Please try again.",
      );
    } finally {
      setIsBillingLoading(false);
    }
  }, [router]);
  return (
    <AuthContext.Provider
      value={{
        user,
        accountsAvailable,
        isLoading,
        accountError,
        billingError,
        isBillingLoading,
        loginWithPassword,
        signUp,
        loginWithGoogle,
        loginWithFacebook,
        resetPassword,
        logout,
        upgradeToPro,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used within an AuthProvider");
  return context;
}
