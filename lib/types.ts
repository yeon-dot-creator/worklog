export type WorkEntry = {
  id: string;
  log_date: string;
  project: string;
  done: string;
  metrics: string;
  learned: string;
  blockers: string;
  tomorrow: string;
  hours: number | null;
  tags: string[];
  source: "manual" | "claude";
  updated_at: string;
};

export const ENTRY_COLUMNS =
  "id, log_date, project, done, metrics, learned, blockers, tomorrow, hours, tags, source, updated_at";
