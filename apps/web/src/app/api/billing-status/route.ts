import { accountServerConfigured } from "@/lib/account-server";
import { billingConfigured } from "@/lib/billing";
export async function GET() {
  return Response.json(
    { available: accountServerConfigured() && billingConfigured() },
    { headers: { "Cache-Control": "no-store" } },
  );
}
