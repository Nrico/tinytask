"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useAuth } from "@/lib/auth-context";
import { Button } from "@tinytask/ui/buttons/button";
import { Check, Loader2 } from "lucide-react";

export default function PricingPage() {
  const { user, upgradeToPro, billingError, isBillingLoading, isLoading } =
    useAuth();
  const [available, setAvailable] = useState(false);
  useEffect(() => {
    void fetch("/api/billing-status")
      .then((r) => r.json())
      .then((data) => setAvailable(data.available === true))
      .catch(() => {});
  }, []);
  return (
    <main className="container mx-auto max-w-5xl px-4 py-12 sm:px-6">
      <div className="mx-auto mb-9 max-w-2xl text-center">
        <h1 className="text-4xl font-bold">
          Free tools. Your brand, remembered.
        </h1>
        <p className="mt-4 text-lg text-muted-foreground">
          Use a tool right away. Create a free account to keep your settings and
          brands. Upgrade when you need sharper brand assets.
        </p>
      </div>
      {billingError && (
        <p
          role="alert"
          className="mb-5 rounded-lg border border-destructive/40 p-4 text-sm text-destructive"
        >
          {billingError}
        </p>
      )}
      <div className="grid gap-6 md:grid-cols-2">
        {[
          {
            name: "Free account",
            price: "$0",
            intro: "Keep your everyday setup ready.",
            features: [
              "Standard tools and exports",
              "Saved colors, fonts, and business details",
              "Up to 10 saved brands across devices",
              "Compact logo copies up to 192 px",
              "Save supported tool preferences",
              "No credit card required",
            ],
          },
          {
            name: "Pro",
            price: "$9",
            intro: "Sharper logos for your brand designs.",
            features: [
              "Everything in a free account",
              "Higher-quality logo copies up to 1,600 px",
              "Transparent image backgrounds preserved",
              "Your saved colors and brands stay with you",
              "Manage billing and cancel renewals in your account",
            ],
          },
        ].map((plan, index) => (
          <section
            key={plan.name}
            className={`flex min-w-0 flex-col rounded-2xl border bg-card p-6 sm:p-8 ${index ? "border-primary" : ""}`}
          >
            <h2 className="text-2xl font-semibold">{plan.name}</h2>
            <p className="mt-2 text-sm text-muted-foreground">{plan.intro}</p>
            <p className="my-6 text-4xl font-bold">
              {plan.price}
              <span className="text-base font-normal text-muted-foreground">
                {index ? " USD/month" : " forever"}
              </span>
            </p>
            <ul className="mb-7 flex-1 space-y-3">
              {plan.features.map((feature) => (
                <li key={feature} className="flex gap-3 text-sm">
                  <Check
                    aria-hidden="true"
                    className="mt-0.5 h-4 w-4 shrink-0 text-primary"
                  />
                  {feature}
                </li>
              ))}
            </ul>
            {!index ? (
              <Button asChild variant="outline">
                <Link href={user ? "/dashboard/brand-kit" : "/login"}>
                  {user ? "Open my brands" : "Create a free account"}
                </Link>
              </Button>
            ) : user?.plan === "pro" ? (
              <Button asChild>
                <Link href="/dashboard">Manage Pro</Link>
              </Button>
            ) : (
              <Button
                disabled={!available || isLoading || isBillingLoading}
                onClick={() => void upgradeToPro()}
              >
                {isBillingLoading && (
                  <Loader2
                    aria-hidden="true"
                    className="mr-2 h-4 w-4 animate-spin"
                  />
                )}
                {available
                  ? "Continue to Pro checkout"
                  : "Pro purchasing opens soon"}
              </Button>
            )}
          </section>
        ))}
      </div>
      <p className="mt-5 text-center text-sm text-muted-foreground">
        Images are resized and optimized to fit. Upgrading does not restore
        detail already removed from a compact logo: upload the original again
        for Pro quality.
      </p>
      <section className="mt-10 rounded-xl border bg-card p-6">
        <h2 className="text-xl font-semibold">Just need a quick tool?</h2>
        <p className="my-3 text-muted-foreground">
          Standard tools work without an account. Files and text are processed
          in your browser. Only the brand information and preferences you choose
          to save are synced to your account.
        </p>
        <Button asChild variant="outline">
          <Link href="/">Find a tool</Link>
        </Button>
      </section>
    </main>
  );
}
