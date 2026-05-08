export type VideoStatus = "pending" | "processing" | "completed" | "failed";

export interface Clip {
  id: number;
  start_time: number;
  end_time: number;
  title: string;
  score: number;
  reason: string;
  s3_path: string;
}

export interface StatusResponse {
  video_id: number;
  status: VideoStatus;
  progress_stage: string | null;
  error_message: string | null;
  clips: Clip[];
}

export interface TranscriptSegment {
  start: number;
  end: number;
  text: string;
  speaker?: string;
}

export interface TranscriptResponse {
  video_id: number;
  language: string;
  segments: TranscriptSegment[];
}

export interface UploadResponse {
  video_id: number;
  status: string;
}
