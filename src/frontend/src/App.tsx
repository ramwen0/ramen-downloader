import { useEffect, useState, type FormEvent } from "react";
import { createJob, listJobs, type Job } from "./api";

export default function App() {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [url, setUrl] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    listJobs()
      .then(setJobs)
      .catch((err: Error) => setError(err.message));
  }, []);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    const trimmed = url.trim();
    if (!trimmed) return;

    setSubmitting(true);
    setError(null);
    try {
      const job = await createJob(trimmed);
      setJobs((prev) => [job, ...prev]);
      setUrl("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main>
      <h1>Ramen Downloader</h1>

      <form onSubmit={handleSubmit}>
        <input
          type="url"
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          placeholder="Paste a YouTube playlist or video link"
        />
        <button type="submit" disabled={submitting || !url.trim()}>
          {submitting ? "Starting…" : "Download"}
        </button>
      </form>

      {error && <p>Error: {error}</p>}
      {jobs.length === 0 && !error && <p>No downloads yet.</p>}

      <ul>
        {jobs.map((job) => (
          <li key={job.id}>
            {job.playlist_title ?? job.url}: {job.status} ({job.overall_percent}%)
          </li>
        ))}
      </ul>
    </main>
  );
}