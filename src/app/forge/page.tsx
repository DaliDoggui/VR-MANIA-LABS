import { Suspense } from "react";
import { AiWorkspaceBuilder } from "@/components/AiWorkspaceBuilder";

export const metadata = {
  title: "AI Studio | Q8 Tech Labs",
  description:
    "Describe what you want to build and watch Q8 Tech Labs AI Engineer research online, design your Figma board, and code a live interactive prototype.",
};

export default function ForgePage() {
  return (
    <div className="min-h-screen">
      <Suspense
        fallback={
          <div className="flex min-h-[70vh] items-center justify-center text-sm font-mono text-slate-400">
            Booting Q8 Tech AI Studio...
          </div>
        }
      >
        <AiWorkspaceBuilder />
      </Suspense>
    </div>
  );
}
