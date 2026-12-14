import {
  requireAccount,
  accountErrorResponse,
  AccountError,
} from "@/lib/account-server";
import { getStripe, appOrigin } from "@/lib/billing";
export async function POST(request: Request) {
  try {
    const { profile } = await requireAccount(request);
    if (!profile.stripeCustomerId)
      throw new AccountError(
        "This account has no billing profile yet. Your free account does not need payment details.",
      );
    const session = await getStripe().billingPortal.sessions.create({
      customer: profile.stripeCustomerId,
      return_url: `${appOrigin()}/dashboard`,
    });
    return Response.json({ url: session.url });
  } catch (error) {
    return accountErrorResponse(error);
  }
}
