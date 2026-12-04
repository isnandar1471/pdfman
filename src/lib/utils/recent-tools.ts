import { tools, type ToolMeta } from '#lib/data/tools.ts';
import { browser } from '$app/env';

const STORAGE_KEY = 'pdfman:recent-tools';
const MAX_RECENT_ITEMS = 6;

export interface RecentToolRecord {
  id: string;
  usedAt: number;
}

export interface RecentToolItem extends ToolMeta {
  usedAt: number;
  relativeTime: string;
}

export function readRecentTools(): RecentToolRecord[] {
  if (!browser) return [];
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item): item is RecentToolRecord =>
        typeof item === 'object' &&
        item !== null &&
        typeof (item as RecentToolRecord).id === 'string' &&
        typeof (item as RecentToolRecord).usedAt === 'number'
    );
  } catch {
    return [];
  }
}

export function recordToolUsage(toolId: string): void {
  if (!browser) return;
  const exists = tools.some((t) => t.id === toolId);
  if (!exists) return;

  try {
    const current = readRecentTools().filter((item) => item.id !== toolId);
    const updated: RecentToolRecord[] = [{ id: toolId, usedAt: Date.now() }, ...current].slice(
      0,
      MAX_RECENT_ITEMS
    );

    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  } catch {
    // Abaikan jika localStorage penuh atau diblokir (private mode)
  }
}

export function formatRelativeTimeId(timestamp: number, now = Date.now()): string {
  const diffMs = Math.max(0, now - timestamp);
  const diffMinutes = Math.floor(diffMs / 60_000);
  const diffHours = Math.floor(diffMs / 3_600_000);
  const diffDays = Math.floor(diffMs / 86_400_000);

  if (diffMinutes < 1) return 'Baru saja';
  if (diffMinutes < 60) return `${diffMinutes} menit lalu`;
  if (diffHours < 24) return `${diffHours} jam lalu`;
  if (diffDays === 1) return 'Kemarin';
  if (diffDays < 7) return `${diffDays} hari lalu`;
  if (diffDays < 30) return `${Math.floor(diffDays / 7)} minggu lalu`;

  return new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'short'
  }).format(timestamp);
}

export function getRecentToolItem(now = Date.now()): RecentToolItem[] {
  const records = readRecentTools();
  const toolMap = new Map(tools.map((t) => [t.id, t]));

  return records
    .map((record) => {
      const meta = toolMap.get(record.id);
      if (!meta) return null;
      return {
        ...meta,
        usedAt: record.usedAt,
        relativeTime: formatRelativeTimeId(record.usedAt, now)
      };
    })
    .filter((item): item is RecentToolItem => item !== null);
}
