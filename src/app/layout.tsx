import type { Metadata, Viewport } from "next";
import {
  IBM_Plex_Sans_Arabic,
  JetBrains_Mono,
  Plus_Jakarta_Sans,
  Syne,
} from "next/font/google";
import "./globals.css";
import { PlatformProvider } from "@/lib/platform-store";
import { Navbar } from "@/components/Navbar";

const syne = Syne({
  subsets: ["latin"],
  weight: ["600", "700", "800"],
  variable: "--font-syne",
  display: "swap",
});

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-jakarta",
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
  themeColor: "#0b101b",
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
      className={`${syne.variable} ${jakarta.variable} ${jetbrainsMono.variable} ${ibmArabic.variable}`}
      suppressHydrationWarning
    >
      <body className="q8-blueprint relative min-h-screen antialiased selection:bg-[#f46b84]/30 selection:text-white">
        <PlatformProvider>
          <Navbar />
          <main className="relative min-h-screen lg:ps-[116px]">{children}</main>
        </PlatformProvider>
      </body>
    </html>
  );
}
