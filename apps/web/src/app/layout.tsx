import type { Metadata } from "next";
import "./globals.css";
import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import { cn } from "@/lib/utils";
import { inter, playfair, oswald, outfit } from "@/lib/fonts";
import { AuthProvider } from "@/lib/auth-context";
import { BrandKitProvider } from "@tinytask/ui/brand/brand-context";
import { BrandKitSync } from "@/components/layout/brand-kit-sync";

export const metadata: Metadata = {
  title: "TinyTask — Simple tools for everyday tasks",
  description:
    "Clean text, fix spreadsheets, make documents, and create useful images with simple browser tools.",
  metadataBase: new URL("https://tinytask.tech"),
  openGraph: {
    title: "TinyTask — Simple tools for everyday tasks",
    description:
      "Clean text, fix spreadsheets, make documents, and create useful images with simple browser tools.",
    url: "https://tinytask.tech",
    siteName: "TinyTask",
    locale: "en_US",
    type: "website",
    images: [
      {
        url: "/og-image.jpeg",
        width: 1200,
        height: 630,
        alt: "TinyTask — Simple tools for everyday tasks",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "TinyTask — Simple tools for everyday tasks",
    description:
      "Clean text, fix spreadsheets, make documents, and create useful images with simple browser tools.",
    images: ["/og-image.jpeg"],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className={cn(
          "min-h-screen bg-background font-sans antialiased",
          outfit.variable,
          inter.variable,
          playfair.variable,
          oswald.variable,
        )}
      >
        <AuthProvider
          serverReady={Boolean(
            process.env.FIREBASE_CLIENT_EMAIL &&
            process.env.FIREBASE_PRIVATE_KEY &&
            process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
          )}
        >
          <BrandKitProvider>
            <BrandKitSync />
            <div className="relative flex min-h-screen flex-col">
              <Header />
              <div className="flex-1">{children}</div>
              <Footer />
            </div>
          </BrandKitProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
