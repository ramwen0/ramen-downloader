import { useEffect, useState } from "react";
import { isFinished, watchJob, cancelJob, type Job } from "./api";

interface Props {
    job: Job;
    onUpdate: (job:Job) => void;
}

export default function JobCard({ job, onUpdate}: Props) {
    const finished = isFinished(job);
    const [cancelling, setCancelling] = useState(false);

    async function handleCancel() {
        setCancelling(true);
        try {
            onUpdate(await cancelJob(job.id));
        } finally {
            setCancelling(false);
        }
    }

    useEffect(() => {
    if (finished) return;
    return watchJob(job.id, onUpdate)
    }, [job.id, finished, onUpdate]);

    return (
        <li>
            <strong>{job.playlist_title ?? job.url}</strong>: {job.status}
            {job.status === "running" && job.current_title && (
                <div>
                    Track {job.current_index} of {job.total}: {job.current_title}
                </div>
            )}
            <div>
                <progress value={job.overall_percent} max={100} /> {job.overall_percent}%
            </div>
            {job.error && <div>Error: {job.error}</div>}
            {!finished && (
                <button onClick={handleCancel} disabled={cancelling}>
                    Cancel
                </button>
            )}
        </li>
    );
}