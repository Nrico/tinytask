import {
  requireAccount,
  accountErrorResponse,
  readJson,
} from "@/lib/account-server";
import { cleanPreferences } from "@/lib/tool-preferences";
export async function GET(request: Request) {
  try {
    const { identity, profile, plan } = await requireAccount(request);
    return Response.json({
      user: {
        id: identity.uid,
        name: profile.name || identity.name || "",
        email: identity.email || "",
        plan,
        role: profile.role === "admin" ? "admin" : "user",
      },
      preferences: cleanPreferences(profile.preferences),
      activeBrandId: profile.activeBrandId || null,
    });
  } catch (error) {
    return accountErrorResponse(error);
  }
}
export async function PATCH(request: Request) {
  try {
    const { ref } = await requireAccount(request);
    const body = await readJson(request, 16_384);
    const preferences = cleanPreferences(body.preferences);
    await ref.set(
      { preferences, updatedAt: new Date().toISOString() },
      { merge: true },
    );
    return Response.json({ saved: true, preferences });
  } catch (error) {
    return accountErrorResponse(error);
  }
}
