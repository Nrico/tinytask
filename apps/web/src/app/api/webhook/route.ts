import Stripe from "stripe";
import { adminDb } from "@/lib/firebase-admin";
import { getStripe, subscriptionPlan } from "@/lib/billing";
import { accountServerConfigured } from "@/lib/account-server";

export async function POST(request: Request) {
  if (
    !process.env.STRIPE_WEBHOOK_SECRET ||
    !process.env.STRIPE_SECRET_KEY ||
    !process.env.STRIPE_PRICE_ID ||
    !accountServerConfigured()
  )
    return Response.json(
      { error: "Billing is not configured." },
      { status: 503 },
    );
  const signature = request.headers.get("stripe-signature");
  if (!signature)
    return Response.json(
      { error: "Missing webhook signature." },
      { status: 400 },
    );
  const stripe = getStripe();
  let event: Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(
      await request.text(),
      signature,
      process.env.STRIPE_WEBHOOK_SECRET,
    );
  } catch {
    return Response.json(
      { error: "Invalid webhook signature." },
      { status: 400 },
    );
  }
  try {
    let subscriptionId: string | undefined;
    let uid: string | undefined;
    let checkoutId: string | undefined;
    if (
      event.type === "checkout.session.completed" ||
      event.type === "checkout.session.async_payment_succeeded"
    ) {
      const session = event.data.object as Stripe.Checkout.Session;
      subscriptionId =
        typeof session.subscription === "string"
          ? session.subscription
          : session.subscription?.id;
      uid = session.metadata?.firebaseUid;
      checkoutId = session.id;
    } else if (
      [
        "customer.subscription.created",
        "customer.subscription.updated",
        "customer.subscription.deleted",
      ].includes(event.type)
    ) {
      const subscription = event.data.object as Stripe.Subscription;
      subscriptionId = subscription.id;
      uid = subscription.metadata.firebaseUid;
    } else return Response.json({ received: true });
    if (!subscriptionId) return Response.json({ received: true });
    // Retrieve current state: delayed or out-of-order events must not revive an old entitlement.
    const subscription = await stripe.subscriptions.retrieve(subscriptionId);
    const customerId =
      typeof subscription.customer === "string"
        ? subscription.customer
        : subscription.customer.id;
    uid ||= subscription.metadata.firebaseUid;
    if (!uid) {
      const matches = await adminDb
        .collection("users")
        .where("stripeCustomerId", "==", customerId)
        .limit(1)
        .get();
      uid = matches.docs[0]?.id;
    }
    if (!uid || !/^[A-Za-z0-9_-]{1,128}$/.test(uid))
      throw new Error("Subscription has no valid account association.");
    const userRef = adminDb.collection("users").doc(uid);
    const plan = subscription.items.data.some(
      (item) => item.price.id === process.env.STRIPE_PRICE_ID,
    )
      ? subscriptionPlan(subscription.status)
      : "free";
    await adminDb.runTransaction(async (transaction) => {
      const profile = (await transaction.get(userRef)).data();
      if (!profile) throw new Error("Subscription account does not exist.");
      if (profile.stripeCustomerId && profile.stripeCustomerId !== customerId)
        throw new Error("Subscription customer does not match the account.");
      // Ignore an old cancelled subscription after a different subscription has taken its place.
      if (
        profile.stripeSubscriptionId &&
        profile.stripeSubscriptionId !== subscription.id &&
        plan === "free"
      )
        return;
      transaction.set(
        userRef,
        {
          plan,
          stripeCustomerId: customerId,
          stripeSubscriptionId: subscription.id,
          subscriptionStatus: subscription.status,
          updatedAt: new Date().toISOString(),
        },
        { merge: true },
      );
      if (checkoutId)
        transaction.delete(userRef.collection("billing").doc("checkout"));
    });
    return Response.json({ received: true });
  } catch (error) {
    console.error(
      "Billing event processing failed:",
      event.id,
      error instanceof Error ? error.message : "Unknown error",
    );
    return Response.json(
      { error: "Billing update could not be saved. Please retry." },
      { status: 500 },
    );
  }
}
