import { Suspense } from "react";
import { AiWorkspaceBuilder } from "@/components/AiWorkspaceBuilder";

export const metadata = {
  title: "AI Studio | VR Mania Labs",
  description:
    "Describe what you want to build and watch VR Mania Labs AI Engineer research online, design your Figma board, and code a live interactive prototype.",
};

export default function ForgePage() {
  return (
    <div className="min-h-screen">
      <Suspense
        fallback={
          <div className="flex min-h-[70vh] items-center justify-center text-sm font-mono text-slate-400">
            Booting VR Mania AI Studio...
          </div>
        }
      >
        <AiWorkspaceBuilder />
      </Suspense>
    </div>
  );
}
