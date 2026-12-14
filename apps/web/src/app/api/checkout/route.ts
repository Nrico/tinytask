import {
  requireAccount,
  accountErrorResponse,
  AccountError,
} from "@/lib/account-server";
import { getStripe, appOrigin, billingConfigured } from "@/lib/billing";

export async function POST(request: Request) {
  try {
    const { identity, profile, ref, plan } = await requireAccount(request);
    if (!billingConfigured())
      throw new AccountError(
        "Purchasing is not available yet. Your free account remains free.",
        503,
      );
    const stripe = getStripe();
    // Existing customers manage their subscription instead of buying a second one.
    if (profile.stripeCustomerId) {
      const subscriptions = await stripe.subscriptions.list({
        customer: profile.stripeCustomerId,
        status: "all",
        limit: 100,
      });
      if (
        subscriptions.data.some((subscription) =>
          [
            "active",
            "trialing",
            "past_due",
            "unpaid",
            "incomplete",
            "paused",
          ].includes(subscription.status),
        )
      ) {
        const portal = await stripe.billingPortal.sessions.create({
          customer: profile.stripeCustomerId,
          return_url: `${appOrigin()}/dashboard`,
        });
        return Response.json({ url: portal.url });
      }
    } else if (plan === "pro") {
      throw new AccountError("Pro is already active on this account.");
    }
    const price = await stripe.prices.retrieve(process.env.STRIPE_PRICE_ID!);
    if (
      !price.active ||
      price.type !== "recurring" ||
      price.currency !== "usd" ||
      price.unit_amount !== 900 ||
      price.recurring?.interval !== "month" ||
      price.recurring.interval_count !== 1
    )
      throw new AccountError(
        "The Pro price is being updated. Please try again later.",
        503,
      );
    let customer = profile.stripeCustomerId as string | undefined;
    if (!customer) {
      const created = await stripe.customers.create(
        { email: identity.email, metadata: { firebaseUid: identity.uid } },
        { idempotencyKey: `tinytask-customer-${identity.uid}` },
      );
      customer = created.id;
      await ref.set({ stripeCustomerId: customer }, { merge: true });
    }
    // A short lease prevents double-clicks and concurrent requests creating duplicate sessions.
    const checkoutRef = ref.collection("billing").doc("checkout");
    const lease = await ref.firestore.runTransaction(async (transaction) => {
      const snapshot = await transaction.get(checkoutRef);
      const cached = snapshot.data();
      if (cached?.url && cached.expiresAt > Date.now() + 60_000)
        return { url: cached.url as string };
      if (cached?.lockedUntil > Date.now())
        throw new AccountError(
          "Checkout is opening. Please wait a moment and try again.",
          409,
        );
      const attemptId = crypto.randomUUID();
      transaction.set(checkoutRef, {
        attemptId,
        lockedUntil: Date.now() + 60_000,
      });
      return { attemptId };
    });
    if ("url" in lease) return Response.json({ url: lease.url });
    try {
      const session = await stripe.checkout.sessions.create(
        {
          customer,
          client_reference_id: identity.uid,
          mode: "subscription",
          line_items: [{ price: price.id, quantity: 1 }],
          success_url: `${appOrigin()}/dashboard?checkout_status=success`,
          cancel_url: `${appOrigin()}/dashboard?checkout_status=cancelled`,
          metadata: { firebaseUid: identity.uid },
          subscription_data: { metadata: { firebaseUid: identity.uid } },
          expires_at: Math.floor(Date.now() / 1000) + 1800,
        },
        {
          idempotencyKey: `tinytask-checkout-${identity.uid}-${lease.attemptId}`,
        },
      );
      if (!session.url)
        throw new Error("Stripe did not return a checkout URL.");
      await checkoutRef.set({
        url: session.url,
        expiresAt: session.expires_at * 1000,
        lockedUntil: 0,
      });
      return Response.json({ url: session.url });
    } catch (error) {
      await checkoutRef.delete();
      throw error;
    }
  } catch (error) {
    return accountErrorResponse(error);
  }
}
