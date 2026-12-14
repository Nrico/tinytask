"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/auth-context";
import { accountRequest } from "@/lib/account-client";
import { collectPreferences } from "@/lib/tool-preferences";
import { Button } from "@tinytask/ui/buttons/button";
import { Loader2, Palette, Settings, CreditCard } from "lucide-react";

export default function DashboardPage() {
  const {
    user,
    isLoading,
    accountError,
    billingError,
    isBillingLoading,
    upgradeToPro,
  } = useAuth();
  const router = useRouter();
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [checkoutStatus, setCheckoutStatus] = useState("");
  const [busy, setBusy] = useState(false);
  const [billingAvailable, setBillingAvailable] = useState(false);
  const upgradeStarted = useRef(false);
  useEffect(() => {
    void fetch("/api/billing-status")
      .then((r) => r.json())
      .then((data) => setBillingAvailable(data.available === true))
      .catch(() => {});
  }, []);
  useEffect(() => {
    if (isLoading) return;
    if (!user) {
      router.replace("/login");
      return;
    }
    const params = new URLSearchParams(window.location.search);
    setCheckoutStatus(params.get("checkout_status") || "");
    if (params.get("upgrade") === "true" && !upgradeStarted.current) {
      upgradeStarted.current = true;
      // Returning from sign-in shows the plan choice before sending a user to checkout.
      setNotice(
        "Your free account is ready. Choose Pro below when you want higher-quality brand assets.",
      );
      router.replace("/dashboard");
    }
  }, [user, isLoading, router]);
  async function manageBilling() {
    setBusy(true);
    setError("");
    try {
      const data = await accountRequest<{ url: string }>("/api/portal", {
        method: "POST",
      });
      window.location.assign(data.url);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Billing is unavailable. Please try again.",
      );
    } finally {
      setBusy(false);
    }
  }
  async function savePreferences() {
    setBusy(true);
    setError("");
    setNotice("");
    try {
      await accountRequest("/api/account", {
        method: "PATCH",
        body: JSON.stringify({ preferences: collectPreferences() }),
      });
      setNotice(
        "Tool preferences saved. They will be restored the next time you sign in.",
      );
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Your settings could not be saved.",
      );
    } finally {
      setBusy(false);
    }
  }
  if (isLoading)
    return (
      <div role="status" className="p-12 text-center">
        Loading your account…
      </div>
    );
  if (!user) return null;
  return (
    <main className="container mx-auto max-w-5xl px-4 py-10 sm:px-6">
      <h1 className="text-3xl font-bold">Your TinyTask account</h1>
      <p className="mt-2 break-words text-muted-foreground">{user.email}</p>
      <p className="mt-3 inline-block rounded-full border px-3 py-1 text-sm font-semibold">
        {user.plan === "pro" ? "Pro" : "Free account · no payment required"}
      </p>
      {(error || accountError || billingError) && (
        <p
          role="alert"
          className="mt-5 rounded-lg border border-destructive/40 p-4 text-sm text-destructive"
        >
          {error || accountError || billingError}
        </p>
      )}
      {notice && (
        <p role="status" className="mt-5 rounded-lg border p-4 text-sm">
          {notice}
        </p>
      )}
      {checkoutStatus === "success" && (
        <p role="status" className="mt-5 rounded-lg border p-4 text-sm">
          {user.plan === "pro"
            ? "Your Pro subscription is active. Upload a larger original logo to get the best quality."
            : "Your checkout is complete. We are waiting for payment confirmation before activating Pro. This page will update automatically."}
        </p>
      )}
      {checkoutStatus === "cancelled" && (
        <p role="status" className="mt-5 rounded-lg border p-4 text-sm">
          Checkout was cancelled. Your account and saved brands are still here.
        </p>
      )}
      <div className="mt-8 grid gap-6 md:grid-cols-2">
        <section className="rounded-xl border bg-card p-6">
          <Palette aria-hidden="true" className="mb-4 h-6 w-6 text-primary" />
          <h2 className="text-xl font-semibold">Your brands</h2>
          <p className="my-3 text-sm leading-relaxed text-muted-foreground">
            Save colors, fonts, business details, and logos. Your saved brands
            work across devices and fill in supported tools.
          </p>
          <p className="mb-5 text-sm">
            {user.plan === "pro"
              ? "Higher-quality logos up to 1,600 px."
              : "Compact logos up to 192 px, included for free."}
          </p>
          <Button asChild>
            <Link href="/dashboard/brand-kit">Set up my brand</Link>
          </Button>
        </section>
        <section className="rounded-xl border bg-card p-6">
          <Settings aria-hidden="true" className="mb-4 h-6 w-6 text-primary" />
          <h2 className="text-xl font-semibold">Keep tool preferences</h2>
          <p className="my-3 text-sm leading-relaxed text-muted-foreground">
            Save your current QR code colors and size, capitalization options,
            sign styles, and greeting card layout. Saved options return when you
            sign in again.
          </p>
          <p className="mb-5 text-sm text-muted-foreground">
            Text, file contents, and pictures from these tools stay on this
            device.
          </p>
          <Button
            variant="outline"
            disabled={busy || Boolean(accountError)}
            onClick={() => void savePreferences()}
          >
            Save current preferences
          </Button>
        </section>
        <section className="rounded-xl border bg-card p-6 md:col-span-2">
          <CreditCard
            aria-hidden="true"
            className="mb-4 h-6 w-6 text-primary"
          />
          <h2 className="text-xl font-semibold">
            {user.plan === "pro"
              ? "Manage Pro"
              : "Sharper brand assets with Pro"}
          </h2>
          <p className="my-3 text-sm leading-relaxed text-muted-foreground">
            {user.plan === "pro"
              ? "Update payment details, view receipts, or cancel your subscription through Stripe."
              : "Free keeps your brand ready to use. Pro saves higher-quality logos up to 1,600 px for sharper designs, for $9 USD per month. Cancel future renewals through your account."}
          </p>
          {!billingAvailable && (
            <p className="mb-4 text-sm text-muted-foreground">
              Pro purchasing is being connected. Free tools and brand settings
              remain available.
            </p>
          )}
          <Button
            variant={user.plan === "pro" ? "outline" : "default"}
            disabled={
              busy ||
              isBillingLoading ||
              !billingAvailable ||
              Boolean(accountError)
            }
            onClick={() =>
              user.plan === "pro" ? void manageBilling() : void upgradeToPro()
            }
          >
            {(busy || isBillingLoading) && (
              <Loader2
                aria-hidden="true"
                className="mr-2 h-4 w-4 animate-spin"
              />
            )}
            {user.plan === "pro"
              ? "Manage subscription and receipts"
              : "Continue to Pro checkout · $9/month"}
          </Button>
        </section>
      </div>
      <div className="mt-8 flex flex-wrap gap-4">
        <Button asChild variant="outline">
          <Link href="/">Explore tools</Link>
        </Button>
        {user.role === "admin" && (
          <Button asChild variant="outline">
            <Link href="/dashboard/admin">Manage accounts</Link>
          </Button>
        )}
      </div>
    </main>
  );
}
