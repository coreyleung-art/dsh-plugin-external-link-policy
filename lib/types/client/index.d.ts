export interface LevelStat {
  level: string;
  send: number;
  blocked: number;
  queued: number;
  failed: number;
  lastTs?: string;
}
export interface StatsResponse {
  ok: boolean;
  totals: { send: number; blocked: number; queued: number; flushed: number; errors: number; failed: number; dedup: number };
  byLevel: LevelStat[];
  bySource: Record<string, number>;
  channels: Record<string, { status?: string; bound_at?: string; app_id?: string }>;
  queueCount: number;
  logEntries: number;
  error?: string;
}
