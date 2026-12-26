import { Suspense } from "react";
import { AiWorkspaceBuilder } from "@/components/AiWorkspaceBuilder";

export const metadata = {
  title: "AI Project Builder | Q8 Tech Labs",
  description:
    "Build & iterate on a live interactive website and Figma conception board using AI prompts — powered by Q8 Tech Labs.",
};

export default function BuilderPage() {
  return (
    <div className="min-h-screen">
      <Suspense
        fallback={
          <div className="flex min-h-[70vh] items-center justify-center text-sm font-mono text-slate-400">
            Booting Q8 Tech AI Workspace...
          </div>
        }
      >
        <AiWorkspaceBuilder />
      </Suspense>
    </div>
  );
}
