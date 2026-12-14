import sharp from "sharp";
import { AccountError } from "./api-errors";

export const BRAND_LIMITS = {
  free: { maxDimension: 192, maxBytes: 24_000 },
  pro: { maxDimension: 1600, maxBytes: 190_000 },
};
export async function prepareLogo(
  data: unknown,
  plan: "free" | "pro",
): Promise<string | undefined> {
  if (!data) return undefined;
  if (
    typeof data !== "string" ||
    data.length > 750_000 ||
    !/^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/]+=*$/.test(data)
  )
    throw new AccountError(
      "Use a PNG, JPG, or WebP logo under 500 KB after resizing.",
    );
  const source = Buffer.from(data.split(",")[1], "base64");
  const limits = BRAND_LIMITS[plan];
  try {
    const image = sharp(source, {
      limitInputPixels: 25_000_000,
      animated: false,
    }).rotate();
    let dimension = limits.maxDimension;
    for (let attempt = 0; attempt < 6; attempt++) {
      const result = await image
        .clone()
        .resize(dimension, dimension, {
          fit: "inside",
          withoutEnlargement: true,
        })
        .webp({ quality: plan === "pro" ? 90 : 65, effort: 4 })
        .toBuffer();
      if (result.byteLength <= limits.maxBytes)
        return `data:image/webp;base64,${result.toString("base64")}`;
      dimension = Math.floor(dimension * 0.75);
    }
    throw new AccountError(
      "This logo is too complex. Please choose a simpler or smaller image.",
    );
  } catch (error) {
    if (error instanceof AccountError) throw error;
    throw new AccountError(
      "This image could not be read. Try a PNG, JPG, or WebP logo.",
    );
  }
}
