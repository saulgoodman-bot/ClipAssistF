import type { TranscriptSegment } from "../lib/types";

export function TranscriptPanel({ segments }: { segments: TranscriptSegment[] }) {
  return <div className="max-h-[420px] overflow-y-auto rounded border bg-white p-3">
    <h3 className="mb-2 font-semibold">Transcript</h3>
    <div className="space-y-2 text-sm">{segments.map((s, idx) => <p key={idx}><span className="font-medium">[{s.start.toFixed(1)}-{s.end.toFixed(1)}]</span> {s.speaker ? `${s.speaker}: ` : ""}{s.text}</p>)}</div>
  </div>;
}
