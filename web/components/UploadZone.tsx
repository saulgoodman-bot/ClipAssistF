"use client";

import { useRef, useState } from "react";

const MAX_BYTES = 2 * 1024 * 1024 * 1024;
const ACCEPT = ".mp4,.mov,.mkv,.webm,video/mp4,video/quicktime,video/x-matroska,video/webm";

export function UploadZone({ onUploaded }: { onUploaded: (videoId: number) => void }) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [state, setState] = useState<"idle" | "selected" | "uploading" | "done" | "error">("idle");

  const pickFile = (candidate: File | null) => {
    if (!candidate) return;
    if (candidate.size > MAX_BYTES) {
      setError("File too large (max 2 GB)");
      setState("error");
      return;
    }
    setFile(candidate);
    setError(null);
    setState("selected");
  };

  const upload = async () => {
    if (!file) return;
    setState("uploading");
    setProgress(0);
    setError(null);

    const base = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000";
    const form = new FormData();
    form.append("file", file);

    const xhr = new XMLHttpRequest();
    xhr.open("POST", `${base}/upload`);
    xhr.upload.onprogress = (e) => {
      if (e.lengthComputable) setProgress(Math.round((e.loaded / e.total) * 100));
    };
    xhr.onload = () => {
      try {
        const body = JSON.parse(xhr.responseText);
        if (xhr.status >= 200 && xhr.status < 300) {
          setState("done");
          onUploaded(body.video_id);
          return;
        }
        throw new Error(body?.error_message ?? body?.detail ?? body?.message ?? "Upload failed");
      } catch (err) {
        setState("error");
        setError(err instanceof Error ? err.message : "Upload failed");
      }
    };
    xhr.onerror = () => {
      setState("error");
      setError("Network error during upload");
    };
    xhr.send(form);
  };

  return <div className="w-full max-w-xl">
    <input ref={inputRef} type="file" accept={ACCEPT} className="hidden" onChange={(e) => pickFile(e.target.files?.[0] ?? null)} />
    <div onClick={() => inputRef.current?.click()} onDragOver={(e) => e.preventDefault()} onDrop={(e) => {e.preventDefault(); pickFile(e.dataTransfer.files?.[0] ?? null);}} className="cursor-pointer rounded-lg border-2 border-dashed border-slate-400 p-10 text-center text-slate-700">Drag a video here or click to browse</div>
    {file && <p className="mt-3 text-sm">{file.name} ({(file.size / (1024 * 1024)).toFixed(1)} MB)</p>}
    {state === "uploading" && <div className="mt-3"><div className="h-2 w-full rounded bg-slate-200"><div style={{ width: `${progress}%` }} className="h-2 rounded bg-blue-600" /></div><p className="mt-1 text-sm">{progress}%</p></div>}
    {file && state !== "uploading" && <button className="mt-3 rounded bg-black px-4 py-2 text-white" onClick={upload}>Upload</button>}
    {state === "uploading" && <div className="mt-3 h-5 w-5 animate-spin rounded-full border-2 border-slate-300 border-t-slate-900" />}
    {error && <p className="mt-2 text-sm text-red-600">{error}</p>}
  </div>;
}
