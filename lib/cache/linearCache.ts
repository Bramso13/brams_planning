import type { LinearIssue } from "@/types/linear";

export interface CachedIssues {
  issues: LinearIssue[];
  reviewIssues: LinearIssue[];
  completedIssues: LinearIssue[];
  lastSync: string; // ISO date string
  version: number;
}

const CACHE_KEY = "linear_issues_cache";
const CACHE_VERSION = 1;
const CACHE_DURATION = 5 * 60 * 1000; // 5 minutes en millisecondes
const SYNC_COOLDOWN = 2 * 60 * 1000; // 2 minutes entre les synchronisations manuelles

export function getCachedIssues(): CachedIssues | null {
  if (typeof window === "undefined") return null;

  try {
    const cached = localStorage.getItem(CACHE_KEY);
    if (!cached) return null;

    const data: CachedIssues = JSON.parse(cached);
    
    // Vérifier la version du cache
    if (data.version !== CACHE_VERSION) {
      localStorage.removeItem(CACHE_KEY);
      return null;
    }

    return data;
  } catch (error) {
    console.error("Error reading cache:", error);
    return null;
  }
}

export function setCachedIssues(
  issues: LinearIssue[],
  reviewIssues: LinearIssue[],
  completedIssues: LinearIssue[]
): void {
  if (typeof window === "undefined") return;

  try {
    const cache: CachedIssues = {
      issues,
      reviewIssues,
      completedIssues,
      lastSync: new Date().toISOString(),
      version: CACHE_VERSION,
    };

    localStorage.setItem(CACHE_KEY, JSON.stringify(cache));
  } catch (error) {
    console.error("Error writing cache:", error);
  }
}

export function isCacheValid(cached: CachedIssues | null): boolean {
  if (!cached) return false;

  const lastSync = new Date(cached.lastSync);
  const now = new Date();
  const age = now.getTime() - lastSync.getTime();

  return age < CACHE_DURATION;
}

export function canSync(): boolean {
  if (typeof window === "undefined") return true;

  try {
    const lastSyncTime = localStorage.getItem("linear_last_sync_time");
    if (!lastSyncTime) return true;

    const lastSync = new Date(lastSyncTime);
    const now = new Date();
    const timeSinceLastSync = now.getTime() - lastSync.getTime();

    return timeSinceLastSync >= SYNC_COOLDOWN;
  } catch (error) {
    return true;
  }
}

export function setLastSyncTime(): void {
  if (typeof window === "undefined") return;
  localStorage.setItem("linear_last_sync_time", new Date().toISOString());
}

export function getLastSyncTime(): Date | null {
  if (typeof window === "undefined") return null;

  try {
    const cached = getCachedIssues();
    if (!cached) return null;
    return new Date(cached.lastSync);
  } catch (error) {
    return null;
  }
}

export function clearCache(): void {
  if (typeof window === "undefined") return;
  localStorage.removeItem(CACHE_KEY);
  localStorage.removeItem("linear_last_sync_time");
}

