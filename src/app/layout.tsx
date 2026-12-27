import type { Metadata, Viewport } from "next";
import {
  IBM_Plex_Sans_Arabic,
  Inter,
  JetBrains_Mono,
  Michroma,
} from "next/font/google";
import "./globals.css";
import { PlatformProvider } from "@/lib/platform-store";
import { Navbar } from "@/components/Navbar";

const michroma = Michroma({
  subsets: ["latin"],
  weight: ["400"],
  variable: "--font-michroma",
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-inter",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-mono",
  display: "swap",
});

const ibmArabic = IBM_Plex_Sans_Arabic({
  subsets: ["arabic"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-arabic",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Q8 Tech Labs — Independent Technology & Creative Studio | Kuwait",
  description:
    "We make digital work. Independent technology and creative studio in Kuwait engineering bespoke software, AI automation, interactive experiences, and digital products.",
  icons: {
    icon: "/brand/q8tech-logo.png",
  },
};

export const viewport: Viewport = {
  themeColor: "#060504",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      dir="ltr"
      data-theme="dark"
      className={`${michroma.variable} ${inter.variable} ${jetbrainsMono.variable} ${ibmArabic.variable}`}
      suppressHydrationWarning
    >
      <body className="obs-canvas relative min-h-screen antialiased selection:bg-[#FF4D00]/30 selection:text-[#F0BC88]">
        <div className="obs-grid-overlay" aria-hidden="true" />
        <PlatformProvider>
          <Navbar />
          <main className="relative z-10 min-h-screen">{children}</main>
        </PlatformProvider>
      </body>
    </html>
  );
}
