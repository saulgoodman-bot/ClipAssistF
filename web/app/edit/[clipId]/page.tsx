"use client";

import { useEffect, useMemo, useState } from "react";
import { useParams, useSearchParams } from "next/navigation";
import { getStatus, getTranscript, requestRender, updateClip } from "../../../lib/api";
import type { Clip, TranscriptSegment } from "../../../lib/types";

export default function EditClipPage() {
  const params = useParams<{ clipId: string }>();
  const search = useSearchParams();
  const clipId = Number(params.clipId);
  const videoId = Number(search.get("videoId"));

  const [clip, setClip] = useState<Clip | null>(null);
  const [transcript, setTranscript] = useState<TranscriptSegment[] | null>(null);
  const [startTime, setStartTime] = useState(0);
  const [endTime, setEndTime] = useState(0);
  const [title, setTitle] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [isRendering, setIsRendering] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [renderQueued, setRenderQueued] = useState(false);

  const isDirty = useMemo(() => !!clip && (clip.start_time !== startTime || clip.end_time !== endTime || clip.title !== title), [clip, startTime, endTime, title]);

  useEffect(() => {
    const load = async () => {
      const [status, transcriptData] = await Promise.all([getStatus(videoId), getTranscript(videoId)]);
      const found = status.clips.find((c) => c.id === clipId) ?? null;
      setClip(found);
      setTranscript(transcriptData.segments);
      if (found) {
        setStartTime(found.start_time);
        setEndTime(found.end_time);
        setTitle(found.title);
      }
    };
    if (Number.isFinite(videoId) && Number.isFinite(clipId)) load().catch((e) => setSaveError(e.message));
  }, [videoId, clipId]);

  const onSave = async () => {
    if (!clip || !isDirty) return;
    setIsSaving(true);
    setSaveError(null);
    try {
      const updated = await updateClip(clip.id, { start_time: startTime, end_time: endTime, title });
      setClip(updated);
    } catch (e) { setSaveError(e instanceof Error ? e.message : "Failed to save"); }
    finally { setIsSaving(false); }
  };

  const onRender = async () => {
    if (!clip) return;
    setIsRendering(true);
    setSaveError(null);
    try { await requestRender(clip.id); setRenderQueued(true); }
    catch (e) { setSaveError(e instanceof Error ? e.message : "Failed to queue render"); }
    finally { setIsRendering(false); }
  };

  return <main className="mx-auto grid max-w-7xl grid-cols-1 gap-6 p-6 lg:grid-cols-5">
    <section className="lg:col-span-3 space-y-4">
      <h1 className="text-2xl font-bold">Clip Editor</h1>
      <div className="aspect-video w-full rounded border bg-black" />
      <div>
        <label className="text-sm">Start: {startTime.toFixed(2)}s</label>
        <input type="range" min={0} max={600} step={0.1} value={startTime} onChange={(e) => setStartTime(Number(e.target.value))} className="w-full" />
        <label className="text-sm">End: {endTime.toFixed(2)}s</label>
        <input type="range" min={0} max={600} step={0.1} value={endTime} onChange={(e) => setEndTime(Number(e.target.value))} className="w-full" />
      </div>
    </section>
    <aside className="lg:col-span-2 space-y-4">
      <div className="rounded border bg-white p-4">
        <label className="mb-1 block text-sm font-medium">Title</label>
        <input value={title} onChange={(e) => setTitle(e.target.value)} className="w-full rounded border p-2" />
        <div className="mt-3 flex gap-2">
          <button disabled={!isDirty || isSaving} onClick={onSave} className="rounded bg-black px-3 py-2 text-white disabled:opacity-50">{isSaving ? "Saving..." : "Save"}</button>
          <button disabled={isRendering} onClick={onRender} className="rounded border px-3 py-2">{isRendering ? "Queueing..." : "Re-render"}</button>
        </div>
        {renderQueued && <p className="mt-2 text-sm text-green-700">Render queued.</p>}
        {saveError && <p className="mt-2 text-sm text-red-600">{saveError}</p>}
      </div>
      <div className="max-h-[420px] overflow-auto rounded border bg-white p-4 text-sm">
        <h2 className="mb-2 font-semibold">Transcript</h2>
        {transcript?.map((seg, i) => <p key={i}><span className="font-medium">[{seg.start.toFixed(1)}-{seg.end.toFixed(1)}]</span> {seg.text}</p>)}
      </div>
    </aside>
  </main>;
}
