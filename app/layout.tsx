import type { Metadata } from "next";
import "./globals.css";
import "./nuvita.css";
import Providers from "./providers";
import ShopLayout from "@/components/nuvita/shop-layout";
import CookieConsent from "@/components/cookie-consent";

export const metadata: Metadata = {
  title: "Nuvita Naturals | Vitamins, supplements & everyday wellness",
  description:
    "Shop vitamins, supplements and wellness essentials by goal or brand at Nuvita Naturals. Explore Nuvita Living and delivery options for the USA and Kenya.",
  manifest: "/site.webmanifest",
  icons: {
    icon: [
      { url: "/favicon-16x16.png", sizes: "16x16", type: "image/png" },
      { url: "/favicon-32x32.png", sizes: "32x32", type: "image/png" },
      {
        url: "/android-chrome-192x192.png",
        sizes: "192x192",
        type: "image/png",
      },
      {
        url: "/android-chrome-512x512.png",
        sizes: "512x512",
        type: "image/png",
      },
    ],
    apple: [
      { url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" },
    ],
    shortcut: ["/favicon.ico"],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased">
        <Providers>
          <ShopLayout>{children}</ShopLayout>
          <CookieConsent />
        </Providers>
      </body>
    </html>
  );
}
