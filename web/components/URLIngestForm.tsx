"use client";
import { FormEvent, useState } from "react";
import { ingestURL } from "../lib/api";

const YT = /^https?:\/\/(www\.)?(youtube\.com|youtu\.be)\//;

export function URLIngestForm({ onUploaded }: { onUploaded: (videoId: number) => void }) {
  const [url, setUrl] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!YT.test(url)) return setError("Please enter a valid YouTube URL");
    setError(null);
    setLoading(true);
    try {
      const data = await ingestURL(url);
      onUploaded(data.video_id);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to ingest URL");
    } finally { setLoading(false); }
  };

  return <form onSubmit={onSubmit} className="w-full max-w-xl space-y-3">
    <input value={url} onChange={(e) => setUrl(e.target.value)} placeholder="Paste a YouTube URL" className="w-full rounded border p-3" />
    <button disabled={loading} className="rounded bg-black px-4 py-2 text-white disabled:opacity-60">{loading ? "Loading..." : "Ingest"}</button>
    {loading && <div className="h-5 w-5 animate-spin rounded-full border-2 border-slate-300 border-t-slate-900" />}
    {error && <p className="text-sm text-red-600">{error}</p>}
  </form>;
}
