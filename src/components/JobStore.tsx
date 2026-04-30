import React, { createContext, useContext, useState, useCallback, useEffect, useRef } from 'react';
import { fetchJobs, fetchRecentJobs, type Job } from '../services/jobs';

interface JobStoreValue {
  jobs: Job[];
  totalJobs: number;
  isLoading: boolean;
  isPolling: boolean;
  newJobsCount: number;
  error: string | null;
  loadInitialJobs: () => Promise<void>;
  refreshNewJobs: () => Promise<void>;
  clearNewJobsCount: () => void;
  getJobById: (jobId: string) => Job | undefined;
}

const noop = () => {};

const JobStoreContext = createContext<JobStoreValue>({
  jobs: [],
  totalJobs: 0,
  isLoading: false,
  isPolling: false,
  newJobsCount: 0,
  error: null,
  loadInitialJobs: noop,
  refreshNewJobs: noop,
  clearNewJobsCount: noop,
  getJobById: () => undefined,
});

export const useJobStore = () => useContext(JobStoreContext);

const POLLING_INTERVAL = 60000; // 60 seconds

function deduplicateJobs(existingJobs: Job[], newJobs: Job[]): Job[] {
  const existingIds = new Set(existingJobs.map(job => job.job_id));
  return newJobs.filter(job => !existingIds.has(job.job_id));
}

export function JobStoreProvider({ children }: { children: React.ReactNode }) {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [totalJobs, setTotalJobs] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const [isPolling, setIsPolling] = useState(false);
  const [newJobsCount, setNewJobsCount] = useState(0);
  const [error, setError] = useState<string | null>(null);
  
  const pollingIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const hasLoadedInitialRef = useRef(false);

  const loadInitialJobs = useCallback(async () => {
    if (hasLoadedInitialRef.current) return;
    
    setIsLoading(true);
    setError(null);
    
    try {
      const response = await fetchJobs(100, 0);
      setJobs(response.jobs);
      setTotalJobs(response.total);
      hasLoadedInitialRef.current = true;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load jobs');
      console.error('Error loading initial jobs:', err);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const refreshNewJobs = useCallback(async () => {
    setIsPolling(true);
    
    try {
      const response = await fetchRecentJobs(60);
      const newJobs = response.jobs;
      
      if (newJobs.length > 0) {
        setJobs(currentJobs => {
          const uniqueNewJobs = deduplicateJobs(currentJobs, newJobs);
          
          if (uniqueNewJobs.length > 0) {
            setNewJobsCount(prev => prev + uniqueNewJobs.length);
            setTotalJobs(prev => prev + uniqueNewJobs.length);
            return [...uniqueNewJobs, ...currentJobs];
          }
          
          return currentJobs;
        });
      }
    } catch (err) {
      console.error('Error polling for new jobs:', err);
    } finally {
      setIsPolling(false);
    }
  }, []);

  const clearNewJobsCount = useCallback(() => {
    setNewJobsCount(0);
  }, []);

  const getJobById = useCallback((jobId: string): Job | undefined => {
    return jobs.find(job => job.job_id === jobId);
  }, [jobs]);

  useEffect(() => {
    if (hasLoadedInitialRef.current && !pollingIntervalRef.current) {
      pollingIntervalRef.current = setInterval(() => {
        refreshNewJobs();
      }, POLLING_INTERVAL);
    }

    return () => {
      if (pollingIntervalRef.current) {
        clearInterval(pollingIntervalRef.current);
        pollingIntervalRef.current = null;
      }
    };
  }, [refreshNewJobs]);

  const value: JobStoreValue = {
    jobs,
    totalJobs,
    isLoading,
    isPolling,
    newJobsCount,
    error,
    loadInitialJobs,
    refreshNewJobs,
    clearNewJobsCount,
    getJobById,
  };

  return (
    <JobStoreContext.Provider value={value}>
      {children}
    </JobStoreContext.Provider>
  );
}