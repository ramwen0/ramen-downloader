export type JobStatus = "queued" | "running" | "done" | "cancelled" | "error";

export interface Job {
  id: string;
  url: string;
  status: JobStatus;
  error: string | null;
  playlist_title: string | null;
  total: number;
  current_index: number;
  current_title: string | null;
  track_percent: number;
  overall_percent: number;
  succeeded: number;
  failed: number;
}

async function errorMessage(resp: Response): Promise<string> {
  try {
    const body = await resp.json();
    if (typeof body.detail === "string") return body.detail;
    if (Array.isArray(body.detail) && body.detail[0]?.msg) {
      return String(body.detail[0].msg).replace(/^Value error, /, "");
    }
  } catch {
    // the body wasn't JSON; fall through
  }
  return `Request failed (${resp.status})`;
}

export async function listJobs(): Promise<Job[]> {
    const resp = await fetch("/api/jobs");
    if (!resp.ok) throw new Error(await errorMessage(resp));
    return (await resp.json()) as Job[];
}

export async function createJob(url:string): Promise<Job> {
    const resp = await fetch("/api/jobs", {
        method: "POST",
        headers: {"Content-Type": "application/json"},
        body: JSON.stringify({ url })
    });
    if (!resp.ok) throw new Error(await errorMessage(resp));
    return (await resp.json()) as Job;
}

export function isFinished(job:Job): boolean {
    return job.status == "done" || job.status == "cancelled" || job.status == "error";
}

export function watchJob(id:string, onUpdate: (job:Job) => void): () => void {
    const source = new EventSource(`/api/jobs/${id}/events`);
    source.onmessage = (event) => {
        const job = JSON.parse(event.data) as Job;
        onUpdate(job);
        if (isFinished(job)) return source.close();
    }
    return () => source.close();
}

export async function cancelJob(id:string): Promise<Job> {
  const resp = await fetch(`/api/jobs/${id}/cancel`, { method: "POST" });
  if (!resp.ok) throw new Error(await errorMessage(resp));
  return (await resp.json() as Job);
}