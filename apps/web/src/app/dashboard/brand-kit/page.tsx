"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useAuth } from "@/lib/auth-context";
import { accountRequest } from "@/lib/account-client";
import { Button } from "@tinytask/ui/buttons/button";
import { Input } from "@tinytask/ui/forms/input";
import { Label } from "@tinytask/ui/forms/label";
import { Textarea } from "@tinytask/ui/forms/textarea";
import { NativeSelect } from "@tinytask/ui/forms/native-select";
import { ColorPicker } from "@tinytask/ui/forms/color-picker";
import { FontSelector } from "@tinytask/ui/forms/font-selector";
import { FileUploader } from "@tinytask/ui/forms/file-uploader";
import {
  BrandKit,
  useBrandKit,
  compressLogo,
} from "@tinytask/ui/brand/brand-context";
import { Loader2, Plus, Trash2 } from "lucide-react";

const blankBrand = (): BrandKit => ({
  id: crypto.randomUUID(),
  name: "",
  colors: {
    primary: "#087b82",
    secondary: "#f2e4c8",
    accent: "#d7eeee",
    background: "#ffffff",
  },
  logos: {},
  font: "Arial",
});
export default function BrandKitPage() {
  const { user, isLoading, accountError } = useAuth();
  const {
    isBrandKitReady,
    activeBrandKit,
    updateActiveBrandKit,
    clearBrandKit,
  } = useBrandKit();
  const [brands, setBrands] = useState<BrandKit[]>([]);
  const [draft, setDraft] = useState<BrandKit | null>(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [deletePending, setDeletePending] = useState(false);
  const [dirty, setDirty] = useState(false);
  const previousAccountId = useRef<string | null>(null);
  const pro = user?.plan === "pro";

  useEffect(() => {
    if (isLoading || !isBrandKitReady) return;
    let current = true;
    setLoading(true);
    setError("");
    setNotice("");
    if (!user) {
      const signedOut = previousAccountId.current !== null;
      previousAccountId.current = null;
      setBrands([]);
      setDraft(signedOut ? blankBrand() : activeBrandKit || blankBrand());
      setLoading(false);
      return;
    }
    previousAccountId.current = user.id;
    void accountRequest<{ brands: BrandKit[]; activeBrandId: string | null }>(
      "/api/brands",
    )
      .then((data) => {
        if (!current) return;
        setBrands(data.brands);
        let pending: BrandKit | null = null;
        try {
          pending = JSON.parse(
            sessionStorage.getItem("tinytask:pending-brand") || "null",
          );
        } catch {
          /* A draft is optional. */
        }
        setDraft(
          data.brands.find((brand) => brand.id === data.activeBrandId) ||
            data.brands[0] ||
            pending ||
            blankBrand(),
        );
        setDirty(false);
      })
      .catch((err) => {
        if (current) {
          setError(err.message);
          setDraft(blankBrand());
        }
      })
      .finally(() => {
        if (current) setLoading(false);
      });
    return () => {
      current = false;
    };
    // Only reload when the account or plan changes, never while editing.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.id, user?.plan, isLoading, isBrandKitReady]);
  useEffect(() => {
    if (!dirty) return;
    const handler = (event: BeforeUnloadEvent) => {
      event.preventDefault();
    };
    window.addEventListener("beforeunload", handler);
    return () => window.removeEventListener("beforeunload", handler);
  }, [dirty]);
  function edit<K extends keyof BrandKit>(key: K, value: BrandKit[K]) {
    setDraft((previous) =>
      previous ? { ...previous, [key]: value } : previous,
    );
    setDirty(true);
    setNotice("");
    setDeletePending(false);
  }
  function discardChanges() {
    return (
      !dirty || window.confirm("Discard the unsaved changes to this brand?")
    );
  }
  async function upload(key: "primary" | "secondary" | "icon", file: File) {
    if (!draft) return;
    if (file.size > 10 * 1024 * 1024)
      throw new Error("Choose an image under 10 MB.");
    const image = await compressLogo(
      file,
      pro ? 1600 : 192,
      pro ? 1600 : 192,
      pro ? 0.9 : 0.6,
    );
    if (image.length > 750_000)
      throw new Error("Choose a smaller or simpler image.");
    edit("logos", { ...draft.logos, [key]: image });
  }
  async function save(event: React.FormEvent) {
    event.preventDefault();
    if (!draft) return;
    setBusy(true);
    setError("");
    setNotice("");
    try {
      let saved = draft;
      if (user) {
        const data = await accountRequest<{ brand: BrandKit }>("/api/brands", {
          method: "PUT",
          body: JSON.stringify({ brand: draft }),
        });
        saved = data.brand;
        sessionStorage.removeItem("tinytask:pending-brand");
        setBrands((previous) => [
          saved,
          ...previous.filter((brand) => brand.id !== saved.id),
        ]);
      }
      updateActiveBrandKit(saved);
      setDraft(saved);
      setDirty(false);
      setNotice(
        user
          ? "Saved to your account. This brand is ready to use on your other devices."
          : "Saved on this device. Create a free account to save brands across devices.",
      );
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Your brand could not be saved. Your changes are still here.",
      );
    } finally {
      setBusy(false);
    }
  }
  async function choose(id: string) {
    if (!discardChanges()) return;
    const brand = brands.find((item) => item.id === id);
    if (!brand) return;
    setBusy(true);
    setError("");
    setNotice("");
    try {
      await accountRequest("/api/brands", {
        method: "PATCH",
        body: JSON.stringify({ id }),
      });
      setDraft(brand);
      updateActiveBrandKit(brand);
      setDirty(false);
      setDeletePending(false);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "This brand could not be selected.",
      );
    } finally {
      setBusy(false);
    }
  }
  async function remove() {
    if (!draft || !user) return;
    setBusy(true);
    setError("");
    try {
      await accountRequest(`/api/brands?id=${encodeURIComponent(draft.id)}`, {
        method: "DELETE",
      });
      setBrands((previous) =>
        previous.filter((brand) => brand.id !== draft.id),
      );
      if (activeBrandKit?.id === draft.id) clearBrandKit();
      setDraft(blankBrand());
      setDeletePending(false);
      setDirty(false);
      setNotice("Brand deleted.");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "The brand could not be deleted.",
      );
    } finally {
      setBusy(false);
    }
  }
  if (loading || isLoading)
    return (
      <div role="status" className="p-12 text-center">
        Loading your brands…
      </div>
    );
  return (
    <main className="container mx-auto max-w-6xl px-4 py-8 sm:px-6">
      <Link
        href={user ? "/dashboard" : "/"}
        className="inline-flex min-h-11 items-center text-sm text-primary underline"
      >
        {user ? "Back to your account" : "Back to tools"}
      </Link>
      <div className="mb-7 mt-3 flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold">Your brands</h1>
          <p className="mt-2 max-w-2xl text-muted-foreground">
            Keep your colors, logos, fonts, and business details together. Saved
            brands fill in supported tools for you.
          </p>
        </div>
        <span className="rounded-full border px-3 py-2 text-sm font-semibold">
          {user ? (pro ? "Pro account" : "Free account") : "Try on this device"}
        </span>
      </div>
      {!user && (
        <div className="mb-6 rounded-xl border bg-card p-5">
          <p className="font-semibold">Make it yours, then keep it.</p>
          <p className="mt-1 text-sm text-muted-foreground">
            Try a brand here. A free account saves it across devices, with no
            credit card needed.
          </p>
          <Button asChild className="mt-3">
            <Link
              href="/login?redirect=/dashboard/brand-kit"
              onClick={() => {
                if (draft)
                  sessionStorage.setItem(
                    "tinytask:pending-brand",
                    JSON.stringify(draft),
                  );
              }}
            >
              Create a free account
            </Link>
          </Button>
        </div>
      )}
      <p className="mb-6 rounded-xl border bg-card p-4 text-sm">
        {pro
          ? "Pro saves higher-quality logos up to 1,600 × 1,600 px. Images are optimized to fit; smaller originals stay at their original size."
          : "Free saves simplified, compact logo copies up to 192 × 192 px. Pro saves larger copies up to 1,600 × 1,600 px for sharper designs."}{" "}
        Your original files on your device are unchanged. Both plans can save up
        to 10 brands.
      </p>
      {(error || accountError) && (
        <p
          role="alert"
          className="mb-5 rounded-lg border border-destructive/40 p-4 text-sm text-destructive"
        >
          {error || accountError}
        </p>
      )}
      {notice && (
        <p role="status" className="mb-5 rounded-lg border p-4 text-sm">
          {notice}
        </p>
      )}
      {user && (
        <div className="mb-6 flex flex-wrap items-end gap-3 rounded-xl border bg-card p-4">
          <div className="min-w-0 flex-1 space-y-2">
            <Label htmlFor="saved-brand">Saved brands</Label>
            <NativeSelect
              id="saved-brand"
              value={
                brands.some((brand) => brand.id === draft?.id) ? draft?.id : ""
              }
              disabled={busy}
              onChange={(e) => void choose(e.target.value)}
            >
              <option value="" disabled>
                New brand
              </option>
              {brands.map((brand) => (
                <option key={brand.id} value={brand.id}>
                  {brand.name}
                </option>
              ))}
            </NativeSelect>
          </div>
          <Button
            variant="outline"
            disabled={busy || brands.length >= 10}
            onClick={() => {
              if (discardChanges()) {
                setDraft(blankBrand());
                setDirty(false);
                setNotice("");
                setDeletePending(false);
              }
            }}
          >
            <Plus aria-hidden="true" className="mr-2 h-4 w-4" />
            New brand
          </Button>
        </div>
      )}
      {draft && (
        <form
          onSubmit={save}
          className="grid items-start gap-7 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]"
        >
          <fieldset disabled={busy} className="min-w-0 space-y-6">
            <div className="space-y-5 rounded-xl border bg-card p-5">
              <h2 className="text-xl font-semibold">Brand details</h2>
              <div className="space-y-2">
                <Label htmlFor="brand-name">Brand or organization name</Label>
                <Input
                  id="brand-name"
                  value={draft.name}
                  maxLength={100}
                  required
                  onChange={(e) => edit("name", e.target.value)}
                />
              </div>
              <FontSelector
                label="Brand font"
                value={draft.font}
                onChange={(value) => edit("font", value)}
              />
              <div className="grid gap-4 sm:grid-cols-2">
                {(
                  ["primary", "secondary", "accent", "background"] as const
                ).map((key) => (
                  <ColorPicker
                    key={key}
                    label={`${key.charAt(0).toUpperCase() + key.slice(1)} color`}
                    value={draft.colors[key]}
                    onChange={(value) =>
                      edit("colors", { ...draft.colors, [key]: value })
                    }
                  />
                ))}
              </div>
            </div>
            <div className="space-y-5 rounded-xl border bg-card p-5">
              <h2 className="text-xl font-semibold">Logos</h2>
              <p className="text-sm text-muted-foreground">
                PNG, JPG, or WebP. Transparent backgrounds work well. Upload a
                larger original after upgrading to get the best Pro quality.
              </p>
              {(["primary", "secondary", "icon"] as const).map((key) => (
                <div key={key} className="space-y-3 border-t pt-4">
                  <h3 className="font-medium capitalize">
                    {key === "icon" ? "Small icon" : `${key} logo`}
                  </h3>
                  {draft.logos[key] && (
                    <div className="flex flex-wrap items-center gap-3">
                      <img
                        src={draft.logos[key]}
                        alt={`${key} logo preview`}
                        className="max-h-24 max-w-full rounded-lg border bg-white p-2 object-contain"
                      />
                      <Button
                        type="button"
                        variant="outline"
                        onClick={() => {
                          const logos = { ...draft.logos };
                          delete logos[key];
                          edit("logos", logos);
                        }}
                      >
                        Remove {key === "icon" ? "icon" : `${key} logo`}
                      </Button>
                    </div>
                  )}
                  <FileUploader
                    id={`logo-${key}`}
                    accept="image/png,image/jpeg,image/webp"
                    allowedExtensions={[".png", ".jpg", ".jpeg", ".webp"]}
                    description={`Choose ${key === "icon" ? "an icon" : `a ${key} logo`} (up to 10 MB)`}
                    onFileSelect={(file) => upload(key, file)}
                  />
                </div>
              ))}
            </div>
            <div className="space-y-4 rounded-xl border bg-card p-5">
              <h2 className="text-xl font-semibold">Contact details</h2>
              <p className="text-sm text-muted-foreground">
                Optional. These can fill in invoices and email signatures.
              </p>
              {(["email", "phone", "website", "address"] as const).map(
                (key) => (
                  <div key={key} className="space-y-2">
                    <Label htmlFor={`brand-${key}`} className="capitalize">
                      {key}
                    </Label>
                    <Input
                      id={`brand-${key}`}
                      type={
                        key === "email"
                          ? "email"
                          : key === "phone"
                            ? "tel"
                            : "text"
                      }
                      value={draft[key] || ""}
                      maxLength={key === "address" ? 1000 : 300}
                      onChange={(e) => edit(key, e.target.value)}
                    />
                  </div>
                ),
              )}
              <div className="space-y-2">
                <Label htmlFor="brand-notes">
                  Default terms or signature note
                </Label>
                <Textarea
                  id="brand-notes"
                  maxLength={2000}
                  value={draft.disclaimer || ""}
                  onChange={(e) => edit("disclaimer", e.target.value)}
                />
              </div>
              <details>
                <summary className="min-h-11 cursor-pointer py-3 font-medium">
                  Social profiles (optional)
                </summary>
                <div className="space-y-4">
                  {(
                    ["linkedin", "twitter", "github", "instagram"] as const
                  ).map((key) => (
                    <div key={key} className="space-y-2">
                      <Label htmlFor={`social-${key}`} className="capitalize">
                        {key}
                      </Label>
                      <Input
                        id={`social-${key}`}
                        value={draft.socials?.[key] || ""}
                        maxLength={300}
                        onChange={(e) =>
                          edit("socials", {
                            ...draft.socials,
                            [key]: e.target.value,
                          })
                        }
                      />
                    </div>
                  ))}
                </div>
              </details>
            </div>
            <Button
              type="submit"
              className="w-full"
              disabled={Boolean(user && accountError)}
              aria-busy={busy}
            >
              {busy && (
                <Loader2
                  aria-hidden="true"
                  className="mr-2 h-4 w-4 animate-spin"
                />
              )}
              {user ? "Save brand to my account" : "Save brand on this device"}
            </Button>
            {user && brands.some((brand) => brand.id === draft.id) && (
              <div className="rounded-xl border p-4">
                {deletePending ? (
                  <>
                    <p className="mb-3 text-sm">
                      Delete “{draft.name}” from your account? This cannot be
                      undone.
                    </p>
                    <div className="flex flex-wrap gap-3">
                      <Button
                        variant="destructive"
                        type="button"
                        onClick={() => void remove()}
                      >
                        Delete brand
                      </Button>
                      <Button
                        variant="outline"
                        type="button"
                        onClick={() => setDeletePending(false)}
                      >
                        Keep brand
                      </Button>
                    </div>
                  </>
                ) : (
                  <Button
                    type="button"
                    variant="ghost"
                    onClick={() => setDeletePending(true)}
                  >
                    <Trash2 aria-hidden="true" className="mr-2 h-4 w-4" />
                    Delete this brand
                  </Button>
                )}
              </div>
            )}
          </fieldset>
          <aside className="min-w-0 space-y-5 lg:sticky lg:top-24">
            <div className="rounded-xl border bg-card p-5">
              <h2 className="text-xl font-semibold">Your brand at a glance</h2>
              <div
                className="mt-4 rounded-xl border p-6"
                style={{
                  backgroundColor: draft.colors.background,
                  color: draft.colors.primary,
                }}
              >
                {draft.logos.primary && (
                  <img
                    src={draft.logos.primary}
                    alt="Primary brand logo"
                    className="mb-5 max-h-32 max-w-full object-contain"
                  />
                )}
                <p className="break-words text-2xl font-bold">
                  {draft.name || "Your brand name"}
                </p>
                <p className="mt-2 break-words text-sm">
                  {draft.email || "Your business details, ready to reuse."}
                </p>
                <div className="mt-5 flex gap-3">
                  {Object.entries(draft.colors).map(([key, value]) => (
                    <span
                      key={key}
                      title={`${key}: ${value}`}
                      className="h-9 w-9 rounded-full border border-black/20"
                      style={{ backgroundColor: value }}
                    />
                  ))}
                </div>
              </div>
              <p className="mt-4 text-sm text-muted-foreground">
                Save your brand, then open a tool to use it.
              </p>
              <div className="mt-3 flex flex-col gap-1">
                {[
                  ["invoice-swift", "Make an invoice"],
                  ["signature-smith", "Make an email signature"],
                  ["qr-generator", "Make a QR code"],
                ].map(([slug, label]) => (
                  <Link
                    key={slug}
                    href={`/tools/${slug}`}
                    className="inline-flex min-h-11 items-center font-medium text-primary underline underline-offset-4"
                  >
                    {label}
                  </Link>
                ))}
              </div>
            </div>
            <Button
              type="button"
              variant="outline"
              className="w-full"
              onClick={() => clearBrandKit()}
            >
              Use tools without a brand
            </Button>
          </aside>
        </form>
      )}
    </main>
  );
}
