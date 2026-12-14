import test from "node:test";
import assert from "node:assert/strict";
import sharp from "sharp";
import { prepareLogo } from "../src/lib/brand-assets.ts";
import { cleanPreferences } from "../src/lib/tool-preferences.ts";

test("Free logos are compact while Pro keeps larger dimensions and transparency", async () => {
  const original = await sharp({
    create: { width: 1800, height: 900, channels: 4, background: "#087b8280" },
  })
    .png()
    .toBuffer();
  const source = `data:image/png;base64,${original.toString("base64")}`;
  const free = await prepareLogo(source, "free");
  const pro = await prepareLogo(source, "pro");
  const freeImage = await sharp(
    Buffer.from(free.split(",")[1], "base64"),
  ).metadata();
  const proImage = await sharp(
    Buffer.from(pro.split(",")[1], "base64"),
  ).metadata();
  assert.equal(freeImage.width, 192);
  assert.equal(freeImage.height, 96);
  assert.equal(proImage.width, 1600);
  assert.equal(proImage.height, 800);
  assert.equal(proImage.hasAlpha, true);
  assert.ok(Buffer.from(pro.split(",")[1], "base64").byteLength <= 190000);
});
test("Small originals are not enlarged and malformed logos are rejected", async () => {
  const original = await sharp({
    create: { width: 40, height: 20, channels: 4, background: "#0000" },
  })
    .png()
    .toBuffer();
  const result = await prepareLogo(
    `data:image/png;base64,${original.toString("base64")}`,
    "pro",
  );
  assert.equal(
    (await sharp(Buffer.from(result.split(",")[1], "base64")).metadata()).width,
    40,
  );
  await assert.rejects(() =>
    prepareLogo("https://example.com/logo.png", "free"),
  );
  await assert.rejects(() =>
    prepareLogo("data:image/svg+xml;base64,PHN2Zy8+", "free"),
  );
  await assert.rejects(() =>
    prepareLogo("data:image/png;base64,aGVsbG8=", "pro"),
  );
});
test("Preference sync excludes document text, QR content, images, account roles and unknown options", () => {
  const result = cleanPreferences({
    "qr-generator": {
      size: 256,
      color: "#123456",
      text: "private QR content",
      logo: "private image",
    },
    "case-engine": {
      caseStyle: "title",
      inputText: "private text",
      ignoreMinorWords: true,
    },
    "greeting-card": {
      layout: "book",
      panels: [{ text: "private card message" }],
    },
    "unknown-tool": { role: "admin", plan: "pro" },
  });
  assert.deepEqual(result, {
    "qr-generator": { size: 256, color: "#123456" },
    "case-engine": { caseStyle: "title", ignoreMinorWords: true },
    "greeting-card": { layout: "book" },
  });
});
