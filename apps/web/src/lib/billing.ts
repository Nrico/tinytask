import "server-only";
import Stripe from "stripe";
import { AccountError } from "./account-server";

export function getStripe() {
  if (!process.env.STRIPE_SECRET_KEY)
    throw new AccountError(
      "Purchasing is not available yet. Your free account remains free.",
      503,
    );
  return new Stripe(process.env.STRIPE_SECRET_KEY);
}
export function appOrigin() {
  return process.env.APP_URL || "https://tinytask.tech";
}
export const billingConfigured = () =>
  Boolean(
    process.env.STRIPE_SECRET_KEY &&
    process.env.STRIPE_PRICE_ID &&
    process.env.STRIPE_WEBHOOK_SECRET,
  );
export function subscriptionPlan(status: string) {
  return status === "active" || status === "trialing"
    ? ("pro" as const)
    : ("free" as const);
}
