import type { Clip } from "../lib/types";
import { ClipCard } from "./ClipCard";

export function ClipGallery({ clips, videoId }: { clips: Clip[]; videoId: number }) {
  if (!clips.length) return <p className="text-slate-600">No clips yet.</p>;
  return <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">{clips.map((clip) => <ClipCard key={clip.id} clip={clip} videoId={videoId} />)}</div>;
}
