import * as mm from 'music-metadata-browser';
import { Track } from '../types/music';

// In-memory cache for active file objects (for local playback session)
const localFileStore = new Map<string, File>();

export function getLocalFile(id: string): File | undefined {
  return localFileStore.get(id);
}

export function registerLocalFile(id: string, file: File) {
  localFileStore.set(id, file);
}

export function removeLocalFile(id: string) {
  localFileStore.delete(id);
}

export function clearLocalFiles() {
  localFileStore.clear();
}

// Generates an attractive SVG gradient placeholder for tracks without embedded covers
export function generateDefaultCover(title: string, artist: string): string {
  const hash = (title + artist).split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
  const hue1 = (hash * 47) % 360;
  const hue2 = (hue1 + 75) % 360;
  
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="300" height="300" viewBox="0 0 300 300">
    <defs>
      <linearGradient id="grad" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="hsl(${hue1}, 70%, 15%)" />
        <stop offset="100%" stop-color="hsl(${hue2}, 85%, 25%)" />
      </linearGradient>
    </defs>
    <rect width="100%" height="100%" fill="url(#grad)" />
    <circle cx="150" cy="150" r="90" fill="none" stroke="#0becd5" stroke-width="3" stroke-opacity="0.3" stroke-dasharray="8 6" />
    <circle cx="150" cy="150" r="45" fill="#05070c" stroke="#1bc4bc" stroke-width="2" />
    <circle cx="150" cy="150" r="14" fill="#0becd5" />
    <path d="M140 100 L180 85 L180 135 M140 120 L140 145" stroke="#0becd5" stroke-width="4" stroke-linecap="round" fill="none" />
  </svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

/**
 * Extracts metadata and cover art from an audio File using music-metadata-browser
 */
export async function parseAudioFile(file: File): Promise<Track> {
  const fileId = `local-${file.name}-${file.size}-${file.lastModified}`;
  registerLocalFile(fileId, file);

  const cleanName = file.name.replace(/\.[^/.]+$/, '');
  let title = cleanName;
  let artist = 'Artista Desconocido';
  let album = 'Álbum Desconocido';
  let genre = 'General';
  let year: number | undefined;
  let duration = 0;
  let coverUrl = '';

  try {
    const metadata = await mm.parseBlob(file, { duration: true, skipCovers: false });
    
    if (metadata.common.title && metadata.common.title.trim().length > 0) {
      title = metadata.common.title.trim();
    }
    if (metadata.common.artist && metadata.common.artist.trim().length > 0) {
      artist = metadata.common.artist.trim();
    }
    if (metadata.common.album && metadata.common.album.trim().length > 0) {
      album = metadata.common.album.trim();
    }
    if (metadata.common.genre && metadata.common.genre.length > 0) {
      genre = metadata.common.genre[0];
    }
    if (metadata.common.year) {
      year = metadata.common.year;
    }
    if (metadata.format.duration && !isNaN(metadata.format.duration)) {
      duration = Math.round(metadata.format.duration);
    }

    // Extract cover picture if available
    if (metadata.common.picture && metadata.common.picture.length > 0) {
      const pic = metadata.common.picture[0];
      const blob = new Blob([pic.data as BlobPart], { type: pic.format || 'image/jpeg' });
      coverUrl = URL.createObjectURL(blob);
    }
  } catch (err) {
    console.warn(`No se pudieron leer los metadatos ID3 de ${file.name}, usando valores predeterminados:`, err);
  }

  if (!coverUrl) {
    coverUrl = generateDefaultCover(title, artist);
  }

  const audioUrl = URL.createObjectURL(file);

  return {
    id: fileId,
    title,
    artist,
    album,
    genre,
    year,
    duration,
    coverUrl,
    audioUrl,
    fileName: file.name,
    source: 'local',
    addedAt: Date.now(),
  };
}

/**
 * Checks synchronously whether the File System Access directory picker can be called.
 * Cross-origin iframes (such as embedded previews) throw SecurityError on showDirectoryPicker().
 */
export function isDirectoryPickerAvailable(): boolean {
  if (typeof window === 'undefined' || !('showDirectoryPicker' in window)) {
    return false;
  }
  try {
    return window.self === window.top;
  } catch {
    return false;
  }
}

const SUPPORTED_AUDIO_EXTENSIONS = ['.mp3', '.m4a', '.wav', '.ogg', '.flac'];

function isSupportedAudioFile(name: string): boolean {
  const lower = name.toLowerCase();
  return SUPPORTED_AUDIO_EXTENSIONS.some((ext) => lower.endsWith(ext));
}

/**
 * Scans files from directory picker (File System Access API).
 * Returns null if the user cancels the dialog.
 */
export async function scanLocalDirectory(): Promise<Track[] | null> {
  if (!isDirectoryPickerAvailable()) {
    throw new Error('FILE_SYSTEM_PICKER_NOT_SUPPORTED');
  }

  const tracks: Track[] = [];

  try {
    // @ts-expect-error - File System Access API
    const dirHandle = await window.showDirectoryPicker({
      id: 'music-folder',
      mode: 'read',
    });

    // Recursive scan
    async function readEntries(directoryHandle: any) {
      for await (const entry of directoryHandle.values()) {
        if (entry.kind === 'file') {
          if (isSupportedAudioFile(entry.name)) {
            try {
              const file = await entry.getFile();
              const track = await parseAudioFile(file);
              tracks.push(track);
            } catch (e) {
              console.error(`Error leyendo archivo ${entry.name}:`, e);
            }
          }
        } else if (entry.kind === 'directory') {
          await readEntries(entry);
        }
      }
    }

    await readEntries(dirHandle);
  } catch (err: any) {
    if (err?.name === 'AbortError') {
      return null;
    }
    if (err?.name === 'SecurityError' || err?.name === 'NotAllowedError') {
      throw new Error('FILE_SYSTEM_PICKER_NOT_SUPPORTED');
    }
    throw err;
  }

  return tracks;
}

/**
 * Parses an array of File objects from a standard <input webkitdirectory> or Drag & Drop
 */
export async function parseFileList(files: FileList | File[]): Promise<Track[]> {
  const tracks: Track[] = [];
  const fileArray = Array.from(files);

  for (const file of fileArray) {
    const fileName = file.name.toLowerCase();
    if (fileName.endsWith('.mp3') || fileName.endsWith('.m4a') || fileName.endsWith('.wav') || fileName.endsWith('.ogg') || fileName.endsWith('.flac')) {
      try {
        const track = await parseAudioFile(file);
        tracks.push(track);
      } catch (err) {
        console.error('Error parseando archivo:', file.name, err);
      }
    }
  }

  return tracks;
}
