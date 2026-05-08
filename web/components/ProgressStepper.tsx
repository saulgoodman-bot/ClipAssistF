import type { VideoStatus } from "../lib/types";

const steps = ["Uploaded", "Extracting audio", "Transcribing", "Analyzing", "Rendering", "Done"];

function stepFromStage(stage: string | null): number {
  if (!stage || stage === "pending") return 1;
  if (stage === "metadata" || stage === "extracting_audio") return 2;
  if (stage === "transcribing") return 3;
  if (stage === "analyzing") return 4;
  if (stage === "rendering") return 5;
  if (stage === "completed") return 6;
  return 1;
}

export function ProgressStepper({ status, stage }: { status: VideoStatus; stage: string | null }) {
  const active = stepFromStage(stage);
  return <div className="flex flex-wrap gap-3">{steps.map((label, i) => {
    const idx = i + 1;
    const completed = idx < active || (status === "completed" && idx <= active);
    const isActive = idx === active;
    const failed = status === "failed" && idx <= active;
    return <div key={label} className="flex items-center gap-2">
      <div className={`flex h-7 w-7 items-center justify-center rounded-full border text-xs ${failed ? "border-red-500 text-red-600" : completed ? "border-green-600 bg-green-600 text-white" : isActive ? "animate-pulse border-blue-600 text-blue-600" : "border-slate-300 text-slate-400"}`}>{failed ? "⚠️" : completed ? "✓" : "○"}</div>
      <span className={`text-sm ${failed ? "text-red-600" : "text-slate-700"}`}>{label}</span>
    </div>;
  })}</div>;
}
