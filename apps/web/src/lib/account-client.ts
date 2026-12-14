import { auth } from "./firebase";

export async function accountRequest<T>(
  path: string,
  init: RequestInit = {},
): Promise<T> {
  const token = await auth.currentUser?.getIdToken();
  if (!token) throw new Error("Please sign in to save your account settings.");
  const response = await fetch(path, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...init.headers,
      Authorization: `Bearer ${token}`,
    },
    cache: "no-store",
  });
  const data = await response.json();
  if (!response.ok)
    throw new Error(data.error || "Something went wrong. Please try again.");
  return data as T;
}

export function authErrorMessage(error: unknown): string {
  const code = (error as { code?: string })?.code;
  const messages: Record<string, string> = {
    "auth/popup-closed-by-user":
      "Sign-in was cancelled. Choose a sign-in option to try again.",
    "auth/cancelled-popup-request":
      "Please finish the sign-in window already open.",
    "auth/popup-blocked":
      "Your browser blocked the sign-in window. Allow pop-ups for TinyTask, then try again.",
    "auth/account-exists-with-different-credential":
      "An account already uses this email. Sign in with your original method to keep your saved brands.",
    "auth/email-already-in-use":
      "This email already has an account. Choose Sign in, or reset your password.",
    "auth/invalid-credential":
      "The email or password is incorrect. Try again or reset your password.",
    "auth/invalid-email": "Enter a valid email address.",
    "auth/weak-password": "Choose a password with at least 8 characters.",
    "auth/too-many-requests":
      "Too many attempts. Please wait a few minutes and try again.",
    "auth/network-request-failed":
      "Check your internet connection and try again.",
    "auth/operation-not-allowed":
      "This sign-in option is not available yet. Please try another option.",
    "auth/unauthorized-domain":
      "Sign-in is not available on this address yet. Please use tinytask.tech.",
  };
  return (
    (code && messages[code]) || "We could not sign you in. Please try again."
  );
}

export function accountDestination(search: string): string {
  const params = new URLSearchParams(search);
  if (params.get("plan") === "pro") return "/dashboard?upgrade=true";
  const next = params.get("redirect");
  if (
    next?.startsWith("/") &&
    !next.startsWith("//") &&
    !next.includes("\\") &&
    !/[\r\n]/.test(next)
  )
    return next;
  return "/dashboard";
}
