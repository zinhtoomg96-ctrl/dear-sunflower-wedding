import type { Metadata } from "next";
import {
  Cinzel,
  Cormorant_Garamond,
  Great_Vibes,
  Noto_Sans_Myanmar,
  Noto_Serif_JP,
  Padauk,
} from "next/font/google";
import { weddingConfig } from "@/config/weddingConfig";
import "./globals.css";

const garamond = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["500", "600"],
  variable: "--font-garamond-family",
});

const cinzel = Cinzel({
  subsets: ["latin"],
  variable: "--font-cinzel-family",
});

const greatVibes = Great_Vibes({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-script-family",
});

const padauk = Padauk({
  subsets: ["latin", "myanmar"],
  weight: ["400", "700"],
  variable: "--font-padauk-family",
});

const notoMyanmar = Noto_Sans_Myanmar({
  subsets: ["myanmar"],
  weight: ["400", "500", "700"],
  variable: "--font-noto-myanmar-family",
  display: "swap",
});

const mincho = Noto_Serif_JP({
  weight: ["400", "600"],
  variable: "--font-mincho-family",
  preload: false,
});

export const metadata: Metadata = {
  metadataBase: new URL("http://localhost:3000"),
  title: weddingConfig.brand.metadataTitle,
  description: weddingConfig.brand.metadataDescription,
  openGraph: {
    title: weddingConfig.brand.metadataTitle,
    description: weddingConfig.brand.metadataDescription,
    type: "website",
    images: ["/og-opening.png"],
  },
  twitter: {
    card: "summary_large_image",
    title: weddingConfig.brand.metadataTitle,
    description: weddingConfig.brand.metadataDescription,
    images: ["/og-opening.png"],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="my"
      className={`${garamond.variable} ${cinzel.variable} ${greatVibes.variable} ${notoMyanmar.variable} ${padauk.variable} ${mincho.variable} h-full antialiased`}
    >
      <body className="min-h-full bg-[#f6e7c8]">{children}</body>
    </html>
  );
}
