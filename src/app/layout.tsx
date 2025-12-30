import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { Toaster } from "@/components/ui/toaster";
import PWAInstallPrompt from "@/components/pwa-install-prompt";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "GameZone - Family Games Platform",
  description: "Play games, win money. The ultimate family gaming platform with real tournaments, prizes, and Lenco payment integration for Zambia and Malawi.",
  keywords: ["GameZone", "family games", "tournaments", "real money", "Lenco", "Zambia", "Malawi", "chess", "ludo", "scrabble", "connect 4", "tic tac toe"],
  authors: [{ name: "GameZone Team" }],
  icons: {
    icon: "/icons/icon-192x192.png",
    apple: "/icons/icon-192x192.png",
  },
  manifest: "/manifest.json",
  openGraph: {
    title: "GameZone - Family Games Platform",
    description: "Play games, win money. The ultimate family gaming platform with real tournaments, prizes, and Lenco payment integration for Zambia and Malawi.",
    url: "https://gamezone.com",
    siteName: "GameZone",
    type: "website",
    images: [
      {
        url: "/icons/icon-192x192.png",
        width: 192,
        height: 192,
      },
      {
        url: "/icons/icon-512x512.png",
        width: 512,
        height: 512,
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "GameZone - Family Games Platform",
    description: "Play games, win money. The ultimate family gaming platform with real tournaments, prizes, and Lenco payment integration.",
  },
  viewport: {
    width: "device-width",
    initialScale: 1.0,
  },
  themeColor: "#3b82f6",
  mobileWebAppCapable: true,
  appleMobileWebAppCapable: true,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="icon" type="image/png" sizes="192x192" href="/icons/icon-192x192.png" />
        <link rel="apple-touch-icon" type="image/png" sizes="192x192" href="/icons/icon-192x192.png" />
        <link rel="icon" type="image/png" sizes="512x512" href="/icons/icon-512x512.png" />
        <link rel="apple-touch-icon" type="image/png" sizes="512x512" href="/icons/icon-512x512.png" />
        <meta name="theme-color" content="#3b82f6" />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="default" />
        <meta name="apple-mobile-web-app-title" content="GameZone" />
        <link rel="manifest" href="/manifest.json" />
      </head>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased bg-background text-foreground`}
      >
        {children}
        <Toaster />
        <PWAInstallPrompt />
      </body>
    </html>
  );
}
