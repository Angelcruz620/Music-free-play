import { LyricLine, LyricsResponse } from '../types/music';

const LYRICS_CACHE_KEY_PREFIX = 'cyanpulse_lyrics_v2_';

interface BuiltinLyricEntry {
  plain: string;
  synced: string;
}

// Las letras reales se obtienen directamente desde lrclib.net y lyrics.ovh
const BUILTIN_LYRICS: Record<string, BuiltinLyricEntry> = {};

function cleanStringForLyrics(str: string): string {
  return str
    .replace(/\(.*?\)/g, '')
    .replace(/\[.*?\]/g, '')
    .replace(/feat\..*$/i, '')
    .replace(/ft\..*$/i, '')
    .replace(/official.*$/i, '')
    .replace(/video.*$/i, '')
    .replace(/audio.*$/i, '')
    .replace(/remaster(ed)?/i, '')
    .replace(/sped up/i, '')
    .replace(/instrumental/i, '')
    .trim();
}

function stripLrcTimestamps(lrc: string): string {
  return lrc
    .split(/\r?\n/)
    .map((line) => line.replace(/\[\d{1,2}:\d{2}(?:[.:]\d{1,3})?\]/g, '').trim())
    .filter((line) => line.length > 0)
    .join('\n');
}

const LRC_TAG_REGEX = /\[(\d{1,2}):(\d{2})(?:[.:](\d{1,3}))?\]/g;

export function parseLyricsToTimedLines(
  plainLyrics: string,
  syncedLyrics: string | undefined,
  totalDuration: number
): { lines: LyricLine[]; isExactSync: boolean } {
  const effectiveDuration = totalDuration > 10 ? totalDuration : 180;
  const sourceLrc = syncedLyrics || (LRC_TAG_REGEX.test(plainLyrics) ? plainLyrics : '');
  LRC_TAG_REGEX.lastIndex = 0;

  if (sourceLrc) {
    const rawEntries: Array<{ time: number; text: string }> = [];
    const rows = sourceLrc.split(/\r?\n/);

    for (const row of rows) {
      LRC_TAG_REGEX.lastIndex = 0;
      const timestamps: number[] = [];
      let match: RegExpExecArray | null;
      while ((match = LRC_TAG_REGEX.exec(row)) !== null) {
        const mins = parseInt(match[1], 10);
        const secs = parseInt(match[2], 10);
        const fracRaw = match[3] || '0';
        const frac = parseInt(fracRaw, 10) / Math.pow(10, fracRaw.length);
        timestamps.push(mins * 60 + secs + frac);
      }

      if (timestamps.length > 0) {
        const cleanText = row.replace(/\[\d{1,2}:\d{2}(?:[.:]\d{1,3})?\]/g, '').trim();
        if (cleanText.length > 0) {
          for (const ts of timestamps) {
            rawEntries.push({ time: ts, text: cleanText });
          }
        }
      }
    }

    if (rawEntries.length > 0) {
      rawEntries.sort((a, b) => a.time - b.time);
      const lines: LyricLine[] = rawEntries.map((entry, idx) => {
        const nextTime = idx < rawEntries.length - 1 ? rawEntries[idx + 1].time : Math.max(effectiveDuration, entry.time + 5);
        const endTime = Math.max(entry.time + 0.8, nextTime);
        const isSectionHeader = /^\[.*\]$/.test(entry.text);
        return {
          id: idx,
          time: entry.time,
          endTime,
          text: entry.text,
          isSectionHeader,
        };
      });
      return { lines, isExactSync: true };
    }
  }

  // Fallback: intelligently distribute plain lyrics across track duration
  const rawLines = plainLyrics.split(/\r?\n/);
  const items: Array<{ text: string; weight: number; isSectionHeader: boolean }> = [];

  for (const raw of rawLines) {
    const trimmed = raw.trim();
    if (!trimmed) {
      // Blank line acts as a small pause on the previous item
      if (items.length > 0) {
        items[items.length - 1].weight += 6;
      }
      continue;
    }
    const isSectionHeader = /^\[.*\]$/.test(trimmed);
    const weight = isSectionHeader ? 4 : Math.max(10, Math.min(60, trimmed.length));
    items.push({ text: trimmed, weight, isSectionHeader });
  }

  if (items.length === 0) {
    return { lines: [], isExactSync: false };
  }

  const introOffset = Math.min(4, effectiveDuration * 0.03);
  const outroPadding = Math.min(6, effectiveDuration * 0.04);
  const span = Math.max(items.length * 2.5, effectiveDuration - introOffset - outroPadding);
  const totalWeight = items.reduce((sum, it) => sum + it.weight, 0);

  let cursor = introOffset;
  const lines: LyricLine[] = items.map((item, idx) => {
    const lineDuration = (item.weight / totalWeight) * span;
    const start = cursor;
    const end = cursor + lineDuration;
    cursor = end;
    return {
      id: idx,
      time: start,
      endTime: end,
      text: item.text,
      isSectionHeader: item.isSectionHeader,
    };
  });

  return { lines, isExactSync: false };
}

async function fetchFromLrcLib(artist: string, title: string): Promise<LyricsResponse | null> {
  try {
    const url = `https://lrclib.net/api/get?artist_name=${encodeURIComponent(artist)}&track_name=${encodeURIComponent(title)}`;
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 5000);
    const res = await fetch(url, { signal: controller.signal });
    clearTimeout(timeoutId);

    if (res.ok) {
      const data = await res.json();
      const synced = typeof data.syncedLyrics === 'string' && data.syncedLyrics.trim().length > 0
        ? data.syncedLyrics.trim()
        : undefined;
      const plain = typeof data.plainLyrics === 'string' && data.plainLyrics.trim().length > 0
        ? data.plainLyrics.trim()
        : synced
        ? stripLrcTimestamps(synced)
        : undefined;

      if (plain || synced) {
        return {
          lyrics: plain || '',
          syncedLyrics: synced,
          source: 'lrclib',
        };
      }
    }

    // Also try lrclib search endpoint if exact match wasn't found
    const searchUrl = `https://lrclib.net/api/search?track_name=${encodeURIComponent(title)}&artist_name=${encodeURIComponent(artist)}`;
    const controller2 = new AbortController();
    const timeoutId2 = setTimeout(() => controller2.abort(), 5000);
    const searchRes = await fetch(searchUrl, { signal: controller2.signal });
    clearTimeout(timeoutId2);

    if (searchRes.ok) {
      const results = await searchRes.json();
      if (Array.isArray(results) && results.length > 0) {
        const best = results.find((r: any) => r.syncedLyrics) || results.find((r: any) => r.plainLyrics);
        if (best) {
          const synced = typeof best.syncedLyrics === 'string' && best.syncedLyrics.trim().length > 0
            ? best.syncedLyrics.trim()
            : undefined;
          const plain = typeof best.plainLyrics === 'string' && best.plainLyrics.trim().length > 0
            ? best.plainLyrics.trim()
            : synced
            ? stripLrcTimestamps(synced)
            : undefined;

          if (plain || synced) {
            return {
              lyrics: plain || '',
              syncedLyrics: synced,
              source: 'lrclib',
            };
          }
        }
      }
    }
  } catch (err) {
    console.warn('Consulta a lrclib.net no disponible:', err);
  }
  return null;
}

async function fetchFromLyricsOvh(artist: string, title: string): Promise<LyricsResponse | null> {
  try {
    const url = `https://api.lyrics.ovh/v1/${encodeURIComponent(artist)}/${encodeURIComponent(title)}`;
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 6000);
    const res = await fetch(url, { signal: controller.signal });
    clearTimeout(timeoutId);

    if (res.ok) {
      const data = await res.json();
      if (data.lyrics && typeof data.lyrics === 'string' && data.lyrics.trim().length > 0) {
        return {
          lyrics: data.lyrics.trim(),
          source: 'lyrics.ovh',
        };
      }
    }
  } catch (err) {
    console.warn('Consulta a lyrics.ovh falló o agotó tiempo de espera:', err);
  }
  return null;
}

export async function fetchLyrics(artist: string, title: string): Promise<LyricsResponse> {
  const cleanTitle = cleanStringForLyrics(title);
  const cleanArtist = cleanStringForLyrics(artist);

  const cacheKey = `${LYRICS_CACHE_KEY_PREFIX}${cleanArtist.toLowerCase()}_${cleanTitle.toLowerCase()}`;

  // Check built-in demo lyrics
  const lowerTitle = cleanTitle.toLowerCase();
  for (const [key, entry] of Object.entries(BUILTIN_LYRICS)) {
    if (lowerTitle.includes(key)) {
      return {
        lyrics: entry.plain,
        syncedLyrics: entry.synced,
        source: 'builtin',
      };
    }
  }

  // Check localStorage cache
  try {
    const cachedRaw = localStorage.getItem(cacheKey);
    if (cachedRaw) {
      const parsed = JSON.parse(cachedRaw) as LyricsResponse;
      if (parsed && (parsed.lyrics || parsed.syncedLyrics)) {
        return parsed;
      }
    }
  } catch {
    // Ignore cache error
  }

  if (cleanArtist && cleanTitle) {
    // Query lrclib (for synced LRC timestamps) and lyrics.ovh in parallel
    const [lrcResult, ovhResult] = await Promise.all([
      fetchFromLrcLib(cleanArtist, cleanTitle),
      fetchFromLyricsOvh(cleanArtist, cleanTitle),
    ]);

    const finalResponse: LyricsResponse | null = lrcResult?.syncedLyrics
      ? {
          lyrics: lrcResult.lyrics || ovhResult?.lyrics || '',
          syncedLyrics: lrcResult.syncedLyrics,
          source: 'lrclib',
        }
      : ovhResult?.lyrics
      ? ovhResult
      : lrcResult;

    if (finalResponse) {
      try {
        localStorage.setItem(cacheKey, JSON.stringify(finalResponse));
      } catch {
        // Ignore storage quota errors
      }
      return finalResponse;
    }
  }

  return {
    error: `No encontramos la letra para "${cleanTitle}" de "${cleanArtist}". Puedes cantar al ritmo o disfrutar la melodía instrumental.`,
  };
}
