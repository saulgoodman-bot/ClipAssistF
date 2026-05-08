import type { Clip, StatusResponse, TranscriptResponse, UploadResponse } from "./types";

const BASE = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000";

async function parseOrThrow<T>(response: Response): Promise<T> {
  if (!response.ok) {
    let message = "Request failed";
    try {
      const body = await response.json();
      message = body?.error_message ?? body?.detail ?? body?.message ?? message;
    } catch {
      // ignore parse failure
    }
    throw new Error(message);
  }

  return response.json() as Promise<T>;
}

export async function uploadVideo(file: File): Promise<UploadResponse> {
  const formData = new FormData();
  formData.append("file", file);

  const response = await fetch(`${BASE}/upload`, {
    method: "POST",
    body: formData,
  });

  return parseOrThrow<UploadResponse>(response);
}

export async function ingestURL(url: string): Promise<UploadResponse> {
  const response = await fetch(`${BASE}/videos/ingest-url`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ url }),
  });

  return parseOrThrow<UploadResponse>(response);
}

export async function getStatus(videoId: number): Promise<StatusResponse> {
  const response = await fetch(`${BASE}/status/${videoId}`, {
    cache: "no-store",
  });

  return parseOrThrow<StatusResponse>(response);
}

export async function getTranscript(videoId: number): Promise<TranscriptResponse> {
  const response = await fetch(`${BASE}/videos/${videoId}/transcript`, {
    cache: "no-store",
  });

  return parseOrThrow<TranscriptResponse>(response);
}

export function getDownloadURL(clipId: number): string {
  return `${BASE}/clips/${clipId}/download`;
}

export async function updateClip(
  clipId: number,
  patch: Partial<Pick<Clip, "start_time" | "end_time" | "title">>
): Promise<Clip> {
  const response = await fetch(`${BASE}/clips/${clipId}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(patch),
  });

  return parseOrThrow<Clip>(response);
}

export async function requestRender(
  clipId: number
): Promise<{ status: string; clip_id: number }> {
  const response = await fetch(`${BASE}/clips/${clipId}/render`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({}),
  });

  return parseOrThrow<{ status: string; clip_id: number }>(response);
}
