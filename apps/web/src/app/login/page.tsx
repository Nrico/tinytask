"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/auth-context";
import { accountDestination, authErrorMessage } from "@/lib/account-client";
import { Button } from "@tinytask/ui/buttons/button";
import { Input } from "@tinytask/ui/forms/input";
import { Label } from "@tinytask/ui/forms/label";
import { Check, Loader2 } from "lucide-react";

export default function LoginPage() {
  const {
    user,
    accountsAvailable,
    isLoading,
    loginWithPassword,
    signUp,
    loginWithGoogle,
    loginWithFacebook,
    resetPassword,
  } = useAuth();
  const router = useRouter();
  const [mode, setMode] = useState<"signup" | "signin" | "reset">("signup");
  const [showEmail, setShowEmail] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  useEffect(() => {
    if (!isLoading && user)
      router.replace(accountDestination(window.location.search));
  }, [user, isLoading, router]);
  const run = async (action: () => Promise<void>) => {
    setPending(true);
    setError("");
    setNotice("");
    try {
      await action();
    } catch (err) {
      setError(authErrorMessage(err));
    } finally {
      setPending(false);
    }
  };
  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    void run(async () => {
      if (mode === "reset") {
        await resetPassword(email);
        setNotice(
          "If this email has a password account, a reset link is on its way. Check your inbox and spam folder.",
        );
      } else if (mode === "signup") await signUp(email, password);
      else await loginWithPassword(email, password);
    });
  };
  const changeMode = (next: typeof mode) => {
    setMode(next);
    setError("");
    setNotice("");
    setPassword("");
  };
  const disabled = pending || !accountsAvailable;
  return (
    <div className="container mx-auto max-w-5xl px-4 py-10 sm:py-16">
      <div className="grid items-start gap-10 md:grid-cols-2 md:gap-16">
        <section className="order-2 min-w-0 space-y-5 md:order-1">
          <div className="relative h-40 overflow-hidden rounded-2xl sm:h-48">
            <Image
              src="/hero_image_1.jpg"
              alt="TinyTask’s cheerful cardboard folder and checklist"
              fill
              sizes="(min-width: 768px) 450px, 100vw"
              className="object-cover object-[80%_65%]"
            />
          </div>
          <span className="paper-label">Your TinyTask account</span>
          <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
            Your brand, ready next time.
          </h1>
          <p className="text-muted-foreground">
            Create a free account to keep your settings, colors, logos, and
            business details together.
          </p>
          <ul className="space-y-3">
            {[
              "Save brand colors, fonts, and contact details.",
              "Reuse compact logos across supported tools.",
              "Keep your brands when you switch devices.",
            ].map((text) => (
              <li key={text} className="flex gap-3">
                <Check
                  aria-hidden="true"
                  className="mt-1 h-4 w-4 shrink-0 text-primary"
                />
                <span>{text}</span>
              </li>
            ))}
          </ul>
          <p className="rounded-xl border bg-card p-4 text-sm leading-relaxed">
            <strong>Free stays useful.</strong> Free accounts save compact logos
            up to 192 px. Pro keeps higher-quality logos up to 1,600 px for
            sharper designs. You can upgrade later.
          </p>
          <Link
            href="/"
            className="inline-flex min-h-11 items-center text-sm font-semibold text-primary underline underline-offset-4"
          >
            Keep using tools without an account
          </Link>
        </section>
        <section
          className="order-1 min-w-0 rounded-2xl border bg-card p-5 shadow-sm sm:p-7 md:order-2"
          aria-labelledby="account-heading"
        >
          <h2 id="account-heading" className="text-2xl font-semibold">
            {mode === "reset"
              ? "Reset your password"
              : mode === "signin"
                ? "Sign in"
                : "Create your free account"}
          </h2>
          <p className="mb-6 mt-2 text-sm text-muted-foreground">
            {mode === "reset"
              ? "Enter the email you use for TinyTask."
              : "No credit card needed. Choose how to continue."}
          </p>
          {!accountsAvailable && (
            <p
              role="status"
              className="mb-4 rounded-lg border bg-muted p-3 text-sm"
            >
              Account sign-in is being connected. You can still{" "}
              <Link
                href="/dashboard/brand-kit"
                className="font-semibold underline"
              >
                try brand settings on this device
              </Link>
              .
            </p>
          )}
          {accountsAvailable &&
            (process.env.NEXT_PUBLIC_GOOGLE_AUTH_ENABLED !== "true" ||
              process.env.NEXT_PUBLIC_FACEBOOK_AUTH_ENABLED !== "true") && (
              <p className="mb-4 text-sm text-muted-foreground">
                Some social sign-in options are still being connected. You can
                continue with email.
              </p>
            )}
          {error && (
            <p
              role="alert"
              className="mb-4 rounded-lg border border-destructive/40 p-3 text-sm text-destructive"
            >
              {error}
            </p>
          )}
          {notice && (
            <p role="status" className="mb-4 rounded-lg border p-3 text-sm">
              {notice}
            </p>
          )}
          {mode !== "reset" && (
            <div className="grid gap-3">
              <Button
                variant="outline"
                disabled={
                  disabled ||
                  process.env.NEXT_PUBLIC_GOOGLE_AUTH_ENABLED !== "true"
                }
                onClick={() => void run(loginWithGoogle)}
              >
                Continue with Google
              </Button>
              <Button
                variant="outline"
                disabled={
                  disabled ||
                  process.env.NEXT_PUBLIC_FACEBOOK_AUTH_ENABLED !== "true"
                }
                onClick={() => void run(loginWithFacebook)}
              >
                Continue with Facebook
              </Button>
              {!showEmail && (
                <Button
                  variant="ghost"
                  disabled={pending}
                  onClick={() => setShowEmail(true)}
                >
                  Continue with email
                </Button>
              )}
            </div>
          )}
          {(showEmail || mode === "reset") && (
            <form onSubmit={submit} className="mt-5 space-y-4">
              {mode !== "reset" && (
                <p className="text-center text-sm text-muted-foreground">
                  Or use your email
                </p>
              )}
              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  type="email"
                  autoComplete="email"
                  autoCapitalize="none"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  disabled={disabled}
                />
              </div>
              {mode !== "reset" && (
                <div className="space-y-2">
                  <Label htmlFor="password">Password</Label>
                  <Input
                    id="password"
                    type="password"
                    autoComplete={
                      mode === "signup" ? "new-password" : "current-password"
                    }
                    minLength={mode === "signup" ? 8 : undefined}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    disabled={disabled}
                  />
                  {mode === "signup" && (
                    <p className="text-xs text-muted-foreground">
                      Use at least 8 characters.
                    </p>
                  )}
                </div>
              )}
              <Button
                type="submit"
                className="w-full"
                disabled={disabled}
                aria-busy={pending}
              >
                {pending && (
                  <Loader2
                    aria-hidden="true"
                    className="mr-2 h-4 w-4 animate-spin"
                  />
                )}
                {mode === "reset"
                  ? "Send reset link"
                  : mode === "signup"
                    ? "Create free account"
                    : "Sign in"}
              </Button>
              {mode === "signin" && (
                <Button
                  type="button"
                  variant="ghost"
                  className="w-full"
                  disabled={pending}
                  onClick={() => changeMode("reset")}
                >
                  Forgot password?
                </Button>
              )}
            </form>
          )}
          <Button
            variant="link"
            className="mt-4 h-auto w-full whitespace-normal"
            disabled={pending}
            onClick={() => {
              changeMode(mode === "signin" ? "signup" : "signin");
            }}
          >
            {mode === "signin"
              ? "New here? Create a free account"
              : "Already have an account? Sign in"}
          </Button>
          <p className="mt-5 text-xs leading-relaxed text-muted-foreground">
            By continuing, you agree to our{" "}
            <Link href="/terms" className="underline">
              Terms
            </Link>{" "}
            and{" "}
            <Link href="/privacy" className="underline">
              Privacy Policy
            </Link>
            . Google and Facebook handle their own passwords.
          </p>
        </section>
      </div>
    </div>
  );
}
