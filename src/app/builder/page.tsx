import { Suspense } from "react";
import { AiWorkspaceBuilder } from "@/components/AiWorkspaceBuilder";

export const metadata = {
  title: "Private Concept Studio | Q8 Tech Labs",
  description:
    "Explore visual concepts for your next website, platform, or mobile product before full production — Q8 Tech Labs, Kuwait.",
};

export default function BuilderPage() {
  return (
    <div className="min-h-screen">
      <Suspense
        fallback={
          <div className="flex min-h-[70vh] items-center justify-center text-sm font-mono-tech text-[#FF9500]">
            Opening Q8 Tech Private Concept Studio...
          </div>
        }
      >
        <AiWorkspaceBuilder />
      </Suspense>
    </div>
  );
}
