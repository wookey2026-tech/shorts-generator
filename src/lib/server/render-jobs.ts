export type RenderJobStatus = {
  progress: number;
  status: "queued" | "preparing" | "rendering" | "encoding" | "completed" | "error";
  error?: string;
  updatedAt: number;
};

const renderJobs = new Map<string, RenderJobStatus>();
const JOB_TTL_MS = 1000 * 60 * 30;

function pruneOldJobs() {
  const cutoff = Date.now() - JOB_TTL_MS;
  for (const [requestId, job] of renderJobs.entries()) {
    if (job.updatedAt < cutoff) {
      renderJobs.delete(requestId);
    }
  }
}

export function setRenderJob(requestId: string, status: Omit<RenderJobStatus, "updatedAt">) {
  pruneOldJobs();
  renderJobs.set(requestId, {
    ...status,
    updatedAt: Date.now(),
  });
}

export function getRenderJob(requestId: string) {
  pruneOldJobs();
  return renderJobs.get(requestId) ?? null;
}

export function clearRenderJob(requestId: string) {
  renderJobs.delete(requestId);
}
