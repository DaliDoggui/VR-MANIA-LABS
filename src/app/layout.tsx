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
import { AmbientBackdrop } from "@/components/AmbientBackdrop";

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
  title: "Q8 Tech Labs — The Digital Experience House | Kuwait",
  description:
    "Ordinary is not what we build. Digital products designed and engineered in Kuwait to make businesses extraordinary.",
  icons: {
    icon: "/brand/q8tech-logo.png",
  },
};

export const viewport: Viewport = {
  themeColor: "#05070E",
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
      <body className="obs-canvas relative min-h-screen antialiased selection:bg-[#751FFF]/35 selection:text-[#00E5FF]">
        <AmbientBackdrop />
        <div className="obs-grid-overlay" aria-hidden="true" />
        <PlatformProvider>
          <Navbar />
          <main className="relative z-10 min-h-screen">{children}</main>
        </PlatformProvider>
      </body>
    </html>
  );
}
