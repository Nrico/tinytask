"use client";

import { useEffect, useRef } from "react";
import { useAuth } from "@/lib/auth-context";
import { accountRequest } from "@/lib/account-client";
import { useBrandKit, type BrandKit } from "@tinytask/ui/brand/brand-context";

export function BrandKitSync() {
  const { user, isLoading } = useAuth();
  const { updateActiveBrandKit, clearBrandKit } = useBrandKit();
  const userId = user?.id;
  const plan = user?.plan;
  const previousId = useRef<string | null>(null);
  useEffect(() => {
    if (isLoading) return;
    let cancelled = false;
    // Clear the last user's brand on sign-out or account switching.
    if (previousId.current && previousId.current !== userId) clearBrandKit();
    previousId.current = userId || null;
    if (!userId) return;
    // A deliberately opened branded link takes precedence over the saved default.
    if (new URLSearchParams(window.location.search).has("brand_kit")) return;
    clearBrandKit();
    void accountRequest<{ brands: BrandKit[]; activeBrandId: string | null }>(
      "/api/brands",
    )
      .then((data) => {
        if (cancelled) return;
        const selected = data.brands.find(
          (kit) => kit.id === data.activeBrandId,
        );
        if (selected) updateActiveBrandKit(selected);
      })
      .catch(() => {
        /* The brand editor reports load errors and allows retrying. */
      });
    return () => {
      cancelled = true;
    };
  }, [userId, plan, isLoading, updateActiveBrandKit, clearBrandKit]);
  return null;
}
