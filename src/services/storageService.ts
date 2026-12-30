import { Playlist, Track } from '../types/music';

const PLAYLISTS_KEY = 'cyanpulse_playlists';
const FAVORITES_KEY = 'cyanpulse_favorites';
const TRACKS_METADATA_KEY = 'cyanpulse_saved_tracks';
const KNOWN_TRACKS_KEY = 'cyanpulse_known_tracks';

export const FAVORITES_PLAYLIST_ID = 'favorites-default';

const LEGACY_ID_MIGRATION: Record<string, string> = {
  'online-1': 'online-blinding-lights',
  'online-2': 'online-chachacha',
  'online-3': 'online-faded',
  'online-4': 'qp-doma',
  'online-5': 'online-alone2',
  'online-6': 'online-titi-me-pregunto',
  'online-7': 'online-birds-of-a-feather',
  'online-8': 'online-shape-of-you',
  'online-9': 'online-despacito',
  'online-10': 'qp-careless',
  'online-ignite': 'qp-ignite-seungri',
};

function migrateLegacyIds(ids: string[]): string[] {
  const seen = new Set<string>();
  const result: string[] = [];
  for (const id of ids) {
    const mapped = LEGACY_ID_MIGRATION[id] || id;
    if (!seen.has(mapped)) {
      seen.add(mapped);
      result.push(mapped);
    }
  }
  return result;
}

const DEFAULT_PLAYLISTS: Playlist[] = [
  {
    id: FAVORITES_PLAYLIST_ID,
    name: 'Favoritos',
    description: 'Tus canciones favoritas guardadas',
    trackIds: ['qp-doma', 'online-chachacha'],
    createdAt: 1700000000000,
    updatedAt: 1700000000000,
    isDefault: true,
  },
  {
    id: 'playlist-chill',
    name: 'Chill & Acústico',
    description: 'Temas acústicos, indie y pop suave para disfrutar',
    trackIds: ['qp-doma', 'online-chachacha', 'online-birds-of-a-feather', 'online-shape-of-you'],
    createdAt: 1700000001000,
    updatedAt: 1700000001000,
  },
  {
    id: 'playlist-workout',
    name: 'Energía & Éxitos',
    description: 'Ritmos electrónicos y urbanos de alta energía',
    trackIds: ['online-blinding-lights', 'online-faded', 'online-heroes-tonight', 'qp-careless'],
    createdAt: 1700000002000,
    updatedAt: 1700000002000,
  },
];

export function loadPlaylists(): Playlist[] {
  try {
    const raw = localStorage.getItem(PLAYLISTS_KEY);
    if (!raw) {
      localStorage.setItem(PLAYLISTS_KEY, JSON.stringify(DEFAULT_PLAYLISTS));
      return DEFAULT_PLAYLISTS;
    }
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.length > 0) {
      const migrated = parsed.map((p: Playlist) => ({
        ...p,
        trackIds: Array.isArray(p.trackIds) ? migrateLegacyIds(p.trackIds) : [],
      }));
      // Ensure Favorites exists
      const hasFav = migrated.some((p: Playlist) => p.id === FAVORITES_PLAYLIST_ID);
      if (!hasFav) {
        migrated.unshift(DEFAULT_PLAYLISTS[0]);
      }
      return migrated;
    }
    return DEFAULT_PLAYLISTS;
  } catch (err) {
    console.error('Error cargando playlists:', err);
    return DEFAULT_PLAYLISTS;
  }
}

export function savePlaylists(playlists: Playlist[]): void {
  try {
    localStorage.setItem(PLAYLISTS_KEY, JSON.stringify(playlists));
  } catch (err) {
    console.error('Error guardando playlists:', err);
  }
}

export function createPlaylist(name: string, description?: string): Playlist {
  const playlists = loadPlaylists();
  const newPlaylist: Playlist = {
    id: `playlist-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
    name: name.trim() || 'Nueva Lista',
    description: description?.trim() || '',
    trackIds: [],
    createdAt: Date.now(),
    updatedAt: Date.now(),
    isDefault: false,
  };
  playlists.push(newPlaylist);
  savePlaylists(playlists);
  return newPlaylist;
}

export function deletePlaylist(id: string): boolean {
  if (id === FAVORITES_PLAYLIST_ID) return false;
  const playlists = loadPlaylists().filter((p) => p.id !== id);
  savePlaylists(playlists);
  return true;
}

export function addTrackToPlaylist(playlistId: string, trackId: string): void {
  const playlists = loadPlaylists();
  const playlist = playlists.find((p) => p.id === playlistId);
  if (playlist && !playlist.trackIds.includes(trackId)) {
    playlist.trackIds.push(trackId);
    playlist.updatedAt = Date.now();
    savePlaylists(playlists);
  }
}

export function removeTrackFromPlaylist(playlistId: string, trackId: string): void {
  const playlists = loadPlaylists();
  const playlist = playlists.find((p) => p.id === playlistId);
  if (playlist) {
    playlist.trackIds = playlist.trackIds.filter((id) => id !== trackId);
    playlist.updatedAt = Date.now();
    savePlaylists(playlists);
  }
}

export function loadFavorites(): string[] {
  try {
    const raw = localStorage.getItem(FAVORITES_KEY);
    if (!raw) return ['qp-doma', 'online-chachacha'];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? migrateLegacyIds(parsed) : [];
  } catch {
    return [];
  }
}

export function saveFavorites(favorites: string[]): void {
  try {
    const uniqueFavs = migrateLegacyIds(favorites);
    localStorage.setItem(FAVORITES_KEY, JSON.stringify(uniqueFavs));
    // Keep favorites playlist in sync
    const playlists = loadPlaylists();
    const favPlaylist = playlists.find((p) => p.id === FAVORITES_PLAYLIST_ID);
    if (favPlaylist) {
      favPlaylist.trackIds = uniqueFavs;
      savePlaylists(playlists);
    }
  } catch (err) {
    console.error('Error guardando favoritos:', err);
  }
}

export function toggleFavorite(trackId: string): boolean {
  const currentFavs = loadFavorites();
  const isCurrentlyFav = currentFavs.includes(trackId);
  let updated: string[];
  if (isCurrentlyFav) {
    updated = currentFavs.filter((id) => id !== trackId);
  } else {
    updated = [...currentFavs, trackId];
  }
  saveFavorites(updated);
  return !isCurrentlyFav;
}

export function isTrackFavorite(trackId: string): boolean {
  return loadFavorites().includes(trackId);
}

export function removeTracksFromLibrary(trackIds: string[]): void {
  if (trackIds.length === 0) return;
  const removeSet = new Set(trackIds);
  const currentFavs = loadFavorites().filter((id) => !removeSet.has(id));
  saveFavorites(currentFavs);
  const playlists = loadPlaylists().map((p) => ({
    ...p,
    trackIds: p.trackIds.filter((id) => !removeSet.has(id)),
    updatedAt: p.trackIds.some((id) => removeSet.has(id)) ? Date.now() : p.updatedAt,
  }));
  savePlaylists(playlists);
}

// Saved tracks catalog across sessions (excluding large raw blob data)
export function saveTracksMetadata(tracks: Track[]): void {
  try {
    const serializable = tracks.map((t) => ({
      ...t,
      audioUrl: t.source === 'local' ? undefined : t.audioUrl,
    }));
    localStorage.setItem(TRACKS_METADATA_KEY, JSON.stringify(serializable));
  } catch (err) {
    console.warn('Almacenamiento de metadatos de pistas excedió cuota o falló:', err);
  }
}

export function loadSavedTracksMetadata(): Track[] {
  try {
    const raw = localStorage.getItem(TRACKS_METADATA_KEY);
    if (!raw) return [];
    return JSON.parse(raw);
  } catch {
    return [];
  }
}

// Persistent metadata cache for favorited / playlist online tracks (e.g. search results)
export function loadKnownTracksCache(): Track[] {
  try {
    const raw = localStorage.getItem(KNOWN_TRACKS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((t: Track) => t && t.id && t.source !== 'local') : [];
  } catch {
    return [];
  }
}

export function saveKnownTrackToCache(track: Track): void {
  if (!track || !track.id || track.source === 'local') return;
  try {
    const existing = loadKnownTracksCache();
    const idx = existing.findIndex((t) => t.id === track.id);
    if (idx >= 0) {
      existing[idx] = track;
    } else {
      existing.push(track);
    }
    // Keep cache bounded reasonably (up to 300 entries)
    const trimmed = existing.slice(-300);
    localStorage.setItem(KNOWN_TRACKS_KEY, JSON.stringify(trimmed));
  } catch (err) {
    console.warn('No se pudo guardar metadatos de la pista en caché:', err);
  }
}

/**
 * Exports current playlists, favorites and metadata as a downloadable JSON file
 */
export function exportLibraryToJson(): void {
  const payload = {
    exportedAt: new Date().toISOString(),
    version: '1.0',
    playlists: loadPlaylists(),
    favorites: loadFavorites(),
    savedTracks: loadSavedTracksMetadata(),
  };

  const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(payload, null, 2));
  const downloadAnchor = document.createElement('a');
  downloadAnchor.setAttribute('href', dataStr);
  downloadAnchor.setAttribute('download', `musicplayfree_backup_${new Date().toISOString().slice(0, 10)}.json`);
  document.body.appendChild(downloadAnchor);
  downloadAnchor.click();
  downloadAnchor.remove();
}

/**
 * Imports playlists and favorites from a user provided JSON file
 */
export function importLibraryFromJson(file: File): Promise<{ playlists: Playlist[]; favorites: string[] }> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const parsed = JSON.parse(event.target?.result as string);
        if (parsed.playlists && Array.isArray(parsed.playlists)) {
          savePlaylists(parsed.playlists);
        }
        if (parsed.favorites && Array.isArray(parsed.favorites)) {
          saveFavorites(parsed.favorites);
        }
        if (parsed.savedTracks && Array.isArray(parsed.savedTracks)) {
          saveTracksMetadata(parsed.savedTracks);
        }
        resolve({
          playlists: loadPlaylists(),
          favorites: loadFavorites(),
        });
      } catch (err) {
        reject(new Error('El archivo JSON no tiene un formato válido de MusicPlayFree.'));
      }
    };
    reader.onerror = () => reject(new Error('No se pudo leer el archivo.'));
    reader.readAsText(file);
  });
}
