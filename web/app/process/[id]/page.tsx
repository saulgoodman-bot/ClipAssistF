"use client";
import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { ClipGallery } from "../../../components/ClipGallery";
import { ProgressStepper } from "../../../components/ProgressStepper";
import { TranscriptPanel } from "../../../components/TranscriptPanel";
import { getStatus, getTranscript } from "../../../lib/api";
import type { StatusResponse, TranscriptResponse } from "../../../lib/types";

export default function ProcessPage() {
  const { id } = useParams<{ id: string }>();
  const videoId = Number(id);
  const [status, setStatus] = useState<StatusResponse | null>(null);
  const [transcript, setTranscript] = useState<TranscriptResponse | null>(null);

  useEffect(() => {
    let timer: ReturnType<typeof setInterval> | null = null;
    const load = async () => {
      const s = await getStatus(videoId);
      setStatus(s);
      if (s.status === "processing" || s.status === "pending") return;
      if (!transcript) {
        try { setTranscript(await getTranscript(videoId)); } catch {}
      }
    };
    load().catch(() => undefined);
    timer = setInterval(() => load().catch(() => undefined), 3000);
    return () => { if (timer) clearInterval(timer); };
  }, [videoId, transcript]);

  if (!status) return <main className="p-6">Loading...</main>;

  return <main className="mx-auto max-w-7xl space-y-6 p-6">
    <h1 className="text-2xl font-bold">Processing video #{videoId}</h1>
    <ProgressStepper status={status.status} stage={status.progress_stage} />
    {status.error_message && <p className="text-red-600">{status.error_message}</p>}
    <ClipGallery clips={status.clips} videoId={videoId} />
    {transcript && <TranscriptPanel segments={transcript.segments} />}
  </main>;
}
