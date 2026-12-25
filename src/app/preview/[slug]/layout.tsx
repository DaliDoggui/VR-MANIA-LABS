import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Private Interactive Concept Preview — VR Mania Labs",
  robots: {
    index: false,
    follow: false,
    nocache: true,
    googleBot: {
      index: false,
      follow: false,
    },
  },
};

export default function PreviewLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
