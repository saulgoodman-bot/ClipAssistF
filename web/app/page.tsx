"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { UploadZone } from "../components/UploadZone";
import { URLIngestForm } from "../components/URLIngestForm";

export default function HomePage() {
  const [tab, setTab] = useState<"file" | "url">("file");
  const router = useRouter();
  const onUploaded = (videoId: number) => router.push(`/process/${videoId}`);

  return <main className="flex min-h-screen items-center justify-center p-6">
    <section className="w-full max-w-3xl rounded-xl border bg-white p-8 shadow-sm">
      <h1 className="text-4xl font-bold">ClipAssist</h1>
      <p className="mt-2 text-slate-600">Turn long videos into short clips automatically</p>
      <div className="mt-6 flex gap-2">
        <button onClick={() => setTab("file")} className={`rounded px-4 py-2 ${tab === "file" ? "bg-black text-white" : "bg-slate-100"}`}>Upload file</button>
        <button onClick={() => setTab("url")} className={`rounded px-4 py-2 ${tab === "url" ? "bg-black text-white" : "bg-slate-100"}`}>YouTube URL</button>
      </div>
      <div className="mt-6">{tab === "file" ? <UploadZone onUploaded={onUploaded} /> : <URLIngestForm onUploaded={onUploaded} />}</div>
    </section>
  </main>;
}
