import React, { createContext, useContext, useEffect, useState, useCallback, useMemo, useRef } from 'react'

/**
 * Status of a single job card. The UI enforces a single active status at a
 * time — toggling a new checkbox clears the previous one (see
 * `setJobStatus` below). Use `null` to indicate no status is set and the
 * badge should be hidden.
 */
export type JobStatus = 'viewed' | 'applied' | 'replied' | 'hired' | null;

export const JOB_STATUS_LABELS: Record<Exclude<JobStatus, null>, string> = {
    viewed: 'Viewed',
    applied: 'Applied',
    replied: 'Replied',
    hired: 'Hired',
};

interface JobStatusStoreValue {
    statuses: Record<string, JobStatus>;
    getJobStatus: (jobId: string) => JobStatus;
    /**
     * Toggle or set the status for a job. Pass the same status that is
     * currently set to clear it (checkbox off), or a different status to
     * replace whatever was previously set (single-select semantics).
     */
    setJobStatus: (jobId: string, status: Exclude<JobStatus, null>) => void;
    isReady: boolean;
}

const noop = () => {};

const JobStatusStoreContext = createContext<JobStatusStoreValue>({
    statuses: {},
    getJobStatus: () => null,
    setJobStatus: noop,
    isReady: false,
});

export const useJobStatusStore = () => useContext(JobStatusStoreContext);

// -----------------------------------------------------------------------------
// Backend service seams
// -----------------------------------------------------------------------------
// These functions isolate the persistence layer behind typed async calls so
// the component tree never talks to the network directly. Swap the mock
// bodies for a real `fetch` call in production — the signatures are already
// the ones you want to keep.

export interface FetchJobStatusesResponse {
    statuses: Record<string, JobStatus>;
}

/**
 * Fetch the saved status for every job the current user has marked. Called
 * once when the store mounts so pre-marked jobs show their badge on page
 * load without waiting for user interaction.
 *
 * Production swap:
 *   const res = await fetch('/api/jobs/statuses', { signal })
 *   return (await res.json()) as FetchJobStatusesResponse
 */
export async function fetchJobStatuses(signal?: AbortSignal): Promise<FetchJobStatusesResponse> {
    await new Promise<void>((resolve, reject) => {
        const timer = setTimeout(resolve, 150);
        signal?.addEventListener('abort', () => {
            clearTimeout(timer);
            reject(new DOMException('Aborted', 'AbortError'));
        });
    });
    // Mock: no jobs are pre-marked. The real backend would return any jobs
    // the user has already tagged so badges render immediately.
    return { statuses: {} };
}

export interface UpdateJobStatusRequest {
    jobId: string;
    status: JobStatus;
}

export interface UpdateJobStatusResponse {
    jobId: string;
    status: JobStatus;
}

/**
 * Persist a single job's status. Sent on every checkbox toggle so the
 * backend record is the source of truth.
 *
 * Production swap:
 *   const res = await fetch(`/api/jobs/${req.jobId}/status`, {
 *       method: 'PATCH',
 *       headers: { 'Content-Type': 'application/json' },
 *       body: JSON.stringify({ status: req.status }),
 *       signal,
 *   })
 *   return (await res.json()) as UpdateJobStatusResponse
 */
export async function updateJobStatus(
    req: UpdateJobStatusRequest,
    signal?: AbortSignal,
): Promise<UpdateJobStatusResponse> {
    await new Promise<void>((resolve, reject) => {
        const timer = setTimeout(resolve, 120);
        signal?.addEventListener('abort', () => {
            clearTimeout(timer);
            reject(new DOMException('Aborted', 'AbortError'));
        });
    });
    return { jobId: req.jobId, status: req.status };
}

// -----------------------------------------------------------------------------
// Provider
// -----------------------------------------------------------------------------

export function JobStatusStoreProvider({ children }: { children: React.ReactNode }) {
    const [statuses, setStatuses] = useState<Record<string, JobStatus>>({});
    const [isReady, setIsReady] = useState(false);

    // Track the in-flight PATCH per job so toggling quickly cancels the
    // previous request instead of letting stale responses land on top.
    const inFlightRef = useRef<Record<string, AbortController>>({});

    // On mount, pull any pre-existing statuses from the backend so badges
    // show up immediately for jobs the user has already marked.
    useEffect(() => {
        const controller = new AbortController();
        fetchJobStatuses(controller.signal)
            .then(({ statuses: initial }) => {
                setStatuses(initial);
                setIsReady(true);
            })
            .catch(err => {
                if ((err as DOMException)?.name !== 'AbortError') {
                    // Surface the failure but still let the UI render —
                    // users can still mark jobs, we just couldn't hydrate.
                    console.error('Failed to load job statuses', err);
                    setIsReady(true);
                }
            });
        return () => controller.abort();
    }, []);

    const getJobStatus = useCallback((jobId: string): JobStatus => {
        return statuses[jobId] ?? null;
    }, [statuses]);

    const setJobStatus = useCallback((jobId: string, status: Exclude<JobStatus, null>) => {
        setStatuses(prev => {
            const current = prev[jobId] ?? null;
            // Single-select: clicking the same status again clears it, any
            // other click replaces whatever was previously set.
            const next: JobStatus = current === status ? null : status;

            // Fire the backend PATCH for the new state. Abort any in-flight
            // request for this same jobId so the latest click wins.
            inFlightRef.current[jobId]?.abort();
            const controller = new AbortController();
            inFlightRef.current[jobId] = controller;
            updateJobStatus({ jobId, status: next }, controller.signal).catch(err => {
                if ((err as DOMException)?.name !== 'AbortError') {
                    console.error(`Failed to save status for job ${jobId}`, err);
                }
            });

            if (next === null) {
                const { [jobId]: _removed, ...rest } = prev;
                return rest;
            }
            return { ...prev, [jobId]: next };
        });
    }, []);

    const value = useMemo<JobStatusStoreValue>(() => ({
        statuses,
        getJobStatus,
        setJobStatus,
        isReady,
    }), [statuses, getJobStatus, setJobStatus, isReady]);

    return (
        <JobStatusStoreContext.Provider value={value}>
            {children}
        </JobStatusStoreContext.Provider>
    );
}
