import {
  requireAccount,
  accountErrorResponse,
  readJson,
  AccountError,
} from "@/lib/account-server";
import { prepareLogo } from "@/lib/brand-assets";
import type { BrandKit } from "@tinytask/ui/brand/brand-context";

const safeId = (value: unknown): value is string =>
  typeof value === "string" && /^[a-zA-Z0-9_-]{1,80}$/.test(value);
const text = (value: unknown, max = 300) =>
  typeof value === "string" ? value.trim().slice(0, max) : "";
const color = (value: unknown) =>
  typeof value === "string" && /^#[0-9a-fA-F]{6}$/.test(value);
export async function GET(request: Request) {
  try {
    const { ref, profile, plan } = await requireAccount(request);
    const kits = await ref
      .collection("brands")
      .orderBy("updatedAt", "desc")
      .limit(10)
      .get();
    // Old Pro originals remain in storage after a downgrade; Free receives compact copies.
    const brands = await Promise.all(
      kits.docs.map(async (doc) => {
        const kit = doc.data().kit as BrandKit;
        if (plan === "pro" || doc.data().logoQuality === "free") return kit;
        const logos: BrandKit["logos"] = {};
        for (const key of ["primary", "secondary", "icon"] as const) {
          const value = await prepareLogo(kit.logos?.[key], "free");
          if (value) logos[key] = value;
        }
        return { ...kit, logos };
      }),
    );
    return Response.json({
      brands,
      activeBrandId: profile.activeBrandId || null,
    });
  } catch (error) {
    return accountErrorResponse(error);
  }
}
export async function PUT(request: Request) {
  try {
    const { ref, plan } = await requireAccount(request);
    const body = await readJson(request, 2_300_000);
    const source = body.brand;
    if (!source || !safeId(source.id) || !text(source.name, 100))
      throw new AccountError("Give your brand a name before saving.");
    if (
      !["primary", "secondary", "accent", "background"].every((key) =>
        color(source.colors?.[key]),
      )
    )
      throw new AccountError("Use a six-digit hex color for each brand color.");
    const logos: BrandKit["logos"] = {};
    for (const key of ["primary", "secondary", "icon"] as const) {
      const prepared = await prepareLogo(source.logos?.[key], plan);
      if (prepared) logos[key] = prepared;
    }
    const kit: BrandKit = {
      id: source.id,
      name: text(source.name, 100),
      colors: {
        primary: source.colors.primary,
        secondary: source.colors.secondary,
        accent: source.colors.accent,
        background: source.colors.background,
      },
      logos,
      font: text(source.font, 100) || "Arial",
      email: text(source.email),
      phone: text(source.phone),
      website: text(source.website),
      address: text(source.address, 1000),
      disclaimer: text(source.disclaimer, 2000),
      socials: {},
    };
    for (const key of ["linkedin", "twitter", "github", "instagram"] as const) {
      const value = text(source.socials?.[key]);
      if (value) kit.socials![key] = value;
    }
    await ref.firestore.runTransaction(async (transaction) => {
      const existing = await transaction.get(ref.collection("brands"));
      if (
        !existing.docs.some((doc) => doc.id === kit.id) &&
        existing.size >= 10
      )
        throw new AccountError(
          "You can save up to 10 brands. Edit an existing brand to continue.",
        );
      transaction.set(ref.collection("brands").doc(kit.id), {
        kit,
        updatedAt: new Date().toISOString(),
        logoQuality: plan,
      });
      transaction.set(ref, { activeBrandId: kit.id }, { merge: true });
    });
    return Response.json({ brand: kit });
  } catch (error) {
    return accountErrorResponse(error);
  }
}
export async function PATCH(request: Request) {
  try {
    const { ref } = await requireAccount(request);
    const body = await readJson(request, 1024);
    if (
      !safeId(body.id) ||
      !(await ref.collection("brands").doc(body.id).get()).exists
    )
      throw new AccountError("Choose a saved brand.");
    await ref.set({ activeBrandId: body.id }, { merge: true });
    return Response.json({ saved: true });
  } catch (error) {
    return accountErrorResponse(error);
  }
}
export async function DELETE(request: Request) {
  try {
    const { ref } = await requireAccount(request);
    const id = new URL(request.url).searchParams.get("id");
    if (!safeId(id)) throw new AccountError("Choose a saved brand.");
    await ref.firestore.runTransaction(async (transaction) => {
      const profile = await transaction.get(ref);
      transaction.delete(ref.collection("brands").doc(id));
      if (profile.data()?.activeBrandId === id)
        transaction.set(ref, { activeBrandId: null }, { merge: true });
    });
    return Response.json({ deleted: true });
  } catch (error) {
    return accountErrorResponse(error);
  }
}
