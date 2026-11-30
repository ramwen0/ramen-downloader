import { useEffect } from "react";
import { isFinished, watchJob, type Job } from "./api";

interface Props {
    job: Job;
    onUpdate: (job:Job) => void;
}

export default function JobCard({ job, onUpdate}: Props) {
    const finished = isFinished(job);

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
        </li>
    );
}