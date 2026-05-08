import Link from "next/link";
import { getDownloadURL } from "../lib/api";
import type { Clip } from "../lib/types";

export function ClipCard({ clip, videoId }: { clip: Clip; videoId: number }) {
  return <article className="rounded-lg border bg-white p-4 shadow-sm">
    <div className="mb-3 aspect-[9/16] w-full rounded bg-slate-100" />
    <h3 className="font-semibold">{clip.title}</h3>
    <p className="text-sm text-slate-600">{clip.start_time.toFixed(1)}s - {clip.end_time.toFixed(1)}s</p>
    <p className="mt-2 text-sm">{clip.reason}</p>
    <p className="text-sm text-slate-500">Score: {clip.score.toFixed(2)}</p>
    <div className="mt-3 flex gap-2">
      <a href={getDownloadURL(clip.id)} className="rounded bg-black px-3 py-1 text-sm text-white">Download</a>
      <Link href={`/edit/${clip.id}?videoId=${videoId}`} className="rounded border px-3 py-1 text-sm">Edit</Link>
    </div>
  </article>;
}
