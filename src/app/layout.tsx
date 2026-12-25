import type { Metadata, Viewport } from "next";
import {
  IBM_Plex_Sans_Arabic,
  JetBrains_Mono,
  Space_Grotesk,
} from "next/font/google";
import "./globals.css";
import { PlatformProvider } from "@/lib/platform-store";
import { AmbientField } from "@/components/AmbientField";
import { Navbar } from "@/components/Navbar";

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-space",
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
  title: "VR Mania Labs — B2B Digital Creation Platform | Kuwait & UAE",
  description:
    "VR Mania Labs interactive B2B digital ecosystems, live portfolio browser (G Café, Q8 Tech Store, VRTech, VR Mania), Project Builder, AI Consultant & Personalized Client Previews.",
  icons: {
    icon: "/brand/vrmania-logo.png",
  },
};

export const viewport: Viewport = {
  themeColor: "#08090f",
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
      className={`${spaceGrotesk.variable} ${jetbrainsMono.variable} ${ibmArabic.variable}`}
      suppressHydrationWarning
    >
      <body className="at-atmosphere relative min-h-screen antialiased selection:bg-[#00e5ff]/25 selection:text-[#00e5ff]">
        <PlatformProvider>
          <AmbientField />
          <div className="studio-grain fixed inset-0 z-0" aria-hidden="true" />
          <Navbar />
          <main className="relative z-10">{children}</main>
        </PlatformProvider>
      </body>
    </html>
  );
}
