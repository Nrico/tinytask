import "server-only";
import type { DocumentData } from "firebase-admin/firestore";
import { adminAuth, adminDb } from "./firebase-admin";

import { AccountError } from "./api-errors";
export { AccountError } from "./api-errors";
export const accountServerConfigured = () =>
  Boolean(
    process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID &&
    process.env.FIREBASE_CLIENT_EMAIL &&
    process.env.FIREBASE_PRIVATE_KEY,
  );
export async function requireAccount(request: Request) {
  if (!accountServerConfigured())
    throw new AccountError(
      "Account services are being connected. Please try again later.",
      503,
    );
  const header = request.headers.get("authorization");
  if (!header?.startsWith("Bearer "))
    throw new AccountError("Please sign in to continue.", 401);
  let identity;
  try {
    identity = await adminAuth.verifyIdToken(header.slice(7), true);
  } catch {
    throw new AccountError(
      "Your session has expired. Please sign in again.",
      401,
    );
  }
  const ref = adminDb.collection("users").doc(identity.uid);
  const profile = await adminDb.runTransaction<DocumentData>(
    async (transaction) => {
      const snapshot = await transaction.get(ref);
      if (snapshot.exists) return snapshot.data()!;
      const baseline = {
        name: identity.name || "",
        email: identity.email || "",
        role: "user",
        plan: "free",
        createdAt: new Date().toISOString(),
      };
      transaction.create(ref, baseline);
      return baseline;
    },
  );
  return {
    identity,
    profile,
    ref,
    plan: profile.plan === "pro" ? ("pro" as const) : ("free" as const),
  };
}
export function accountErrorResponse(error: unknown) {
  if (error instanceof AccountError)
    return Response.json({ error: error.message }, { status: error.status });
  console.error(
    "Account request failed:",
    error instanceof Error ? error.message : "Unknown error",
  );
  return Response.json(
    { error: "We could not save or load your account. Please try again." },
    { status: 500 },
  );
}
export async function readJson(request: Request, maxBytes = 900_000) {
  const reader = request.body?.getReader();
  if (!reader) throw new AccountError("Request data is required.");
  let size = 0;
  const chunks: Uint8Array[] = [];
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    size += value.byteLength;
    if (size > maxBytes) {
      await reader.cancel();
      throw new AccountError(
        "This upload is too large. Use a smaller image.",
        413,
      );
    }
    chunks.push(value);
  }
  try {
    return JSON.parse(Buffer.concat(chunks).toString("utf8"));
  } catch {
    throw new AccountError("The request is not valid JSON.");
  }
}
