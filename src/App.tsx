import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import { Track, Playlist, ViewMode, SearchFilters } from './types/music';
import {
  scanLocalDirectory,
  parseFileList,
  isDirectoryPickerAvailable,
  removeLocalFile,
  clearLocalFiles,
} from './services/localMusicService';
import {
  searchYouTubeMusic,
  CURATED_ONLINE_TRACKS,
  TRENDING_ARTISTS,
  getSimilarTracks,
  getQuickPicksTracks,
  getDiverseExploreFeed,
  deduplicateDistinctSongs,
} from './services/youtubeService';
import {
  loadPlaylists,
  savePlaylists,
  createPlaylist,
  deletePlaylist,
  addTrackToPlaylist,
  removeTrackFromPlaylist,
  loadFavorites,
  toggleFavorite,
  exportLibraryToJson,
  importLibraryFromJson,
  loadSavedTracksMetadata,
  saveTracksMetadata,
  loadKnownTracksCache,
  saveKnownTrackToCache,
  removeTracksFromLibrary,
  FAVORITES_PLAYLIST_ID,
} from './services/storageService';

import { Navbar } from './components/Navbar';
import { Sidebar } from './components/Sidebar';
import { SearchBar } from './components/SearchBar';
import { SongList } from './components/SongList';
import { PlayerBar } from './components/PlayerBar';
import { LyricsModal } from './components/LyricsModal';
import { PlaylistModal } from './components/PlaylistModal';
import { ApiKeyModal } from './components/ApiKeyModal';
import { MobileBottomNav } from './components/MobileBottomNav';
import { TrendingArtists } from './components/TrendingArtists';
import { SimilarTracksSection } from './components/SimilarTracksSection';
import { QuickPicksSection } from './components/QuickPicksSection';
import { NowPlayingView, NowPlayingTab } from './components/NowPlayingView';

import {
  FolderPlus,
  Play,
  Shuffle,
  Trash2,
  HardDrive,
  LayoutGrid,
  List,
  Sparkles,
  Upload,
  FileAudio,
  ArrowLeft,
  X,
} from 'lucide-react';

export default function App() {
  // Navigation & View
  const [currentView, setCurrentView] = useState<ViewMode>('explore');
  const [selectedPlaylist, setSelectedPlaylist] = useState<Playlist | null>(null);
  const [viewType, setViewType] = useState<'grid' | 'table'>('grid');

  // Track Collections
  const [localTracks, setLocalTracks] = useState<Track[]>([]);
  const [onlineTracks, setOnlineTracks] = useState<Track[]>(CURATED_ONLINE_TRACKS);
  const [playlists, setPlaylists] = useState<Playlist[]>(() => loadPlaylists());
  const [favorites, setFavorites] = useState<string[]>(() => loadFavorites());
  const [cachedKnownTracks, setCachedKnownTracks] = useState<Track[]>(() => loadKnownTracksCache());

  // Search & Filter State
  const [filters, setFilters] = useState<SearchFilters>({
    query: '',
    genre: 'all',
    artist: '',
    source: 'all',
  });
  const [isSearchingOnline, setIsSearchingOnline] = useState<boolean>(false);

  // Playback Queue State
  const [queue, setQueue] = useState<Track[]>(CURATED_ONLINE_TRACKS);
  const [queueSourceLabel, setQueueSourceLabel] = useState<string>('Selección rápida');
  const [currentTrack, setCurrentTrack] = useState<Track | null>(CURATED_ONLINE_TRACKS[0] || null);
  // Fixed seed tracks so clicking a song never moves or removes it from its current section
  const [recommendationSeedTrack] = useState<Track | null>(() => CURATED_ONLINE_TRACKS[0] || null);
  const [similarSeedTrack] = useState<Track | null>(() => CURATED_ONLINE_TRACKS[0] || null);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [isShuffle, setIsShuffle] = useState<boolean>(false);
  const [repeatMode, setRepeatMode] = useState<'off' | 'all' | 'one'>('all');

  // Modals & UI Controls
  const [isScanning, setIsScanning] = useState<boolean>(false);
  const [isDraggingOver, setIsDraggingOver] = useState<boolean>(false);
  const [lyricsOpen, setLyricsOpen] = useState<boolean>(false);
  const [nowPlayingOpen, setNowPlayingOpen] = useState<boolean>(false);
  const [nowPlayingTab, setNowPlayingTab] = useState<NowPlayingTab>('queue');
  const [playlistModalOpen, setPlaylistModalOpen] = useState<boolean>(false);
  const [trackForPlaylist, setTrackForPlaylist] = useState<Track | null>(null);
  const [apiKeyModalOpen, setApiKeyModalOpen] = useState<boolean>(false);
  const [showFilters, setShowFilters] = useState<boolean>(false);
  const [helpOpen, setHelpOpen] = useState<boolean>(false);
  const [confirmClearLocalOpen, setConfirmClearLocalOpen] = useState<boolean>(false);
  const [statusNotification, setStatusNotification] = useState<string | null>(null);

  // Playback Time & Karaoke Sync State
  const [playbackTime, setPlaybackTime] = useState<number>(0);
  const [playbackDuration, setPlaybackDuration] = useState<number>(0);
  const [audioElement, setAudioElement] = useState<HTMLAudioElement | null>(null);
  const [seekRequest, setSeekRequest] = useState<{ time: number; seq: number } | null>(null);
  const playbackTimeRef = useRef<number>(0);
  const playbackDurationRef = useRef<number>(0);
  const needsLiveTimeRef = useRef<boolean>(false);

  useEffect(() => {
    const active = lyricsOpen || (nowPlayingOpen && nowPlayingTab === 'lyrics');
    needsLiveTimeRef.current = active;
    if (active) {
      setPlaybackTime(playbackTimeRef.current);
      setPlaybackDuration(playbackDurationRef.current);
    }
  }, [lyricsOpen, nowPlayingOpen, nowPlayingTab]);

  const handleTimeSync = useCallback((time: number, dur: number) => {
    playbackTimeRef.current = time;
    playbackDurationRef.current = dur;
    if (needsLiveTimeRef.current) {
      setPlaybackTime(time);
      setPlaybackDuration(dur);
    }
  }, []);

  const handleSeekFromLyrics = useCallback((time: number) => {
    playbackTimeRef.current = time;
    setPlaybackTime(time);
    setSeekRequest((prev) => ({ time, seq: (prev?.seq || 0) + 1 }));
  }, []);

  // Hidden file input references for universal folder & file upload
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const audioFilesInputRef = useRef<HTMLInputElement | null>(null);
  const jsonImportInputRef = useRef<HTMLInputElement | null>(null);

  // Load saved metadata on start (only tracks with valid playable URLs)
  useEffect(() => {
    const saved = loadSavedTracksMetadata();
    if (saved && saved.length > 0) {
      const playableLocals = saved.filter((t) => t.source === 'local' && Boolean(t.audioUrl));
      setLocalTracks(playableLocals);
    }
  }, []);

  // Show temporary status notifications
  const notify = (msg: string) => {
    setStatusNotification(msg);
    setTimeout(() => {
      setStatusNotification(null);
    }, 3500);
  };

  // Perform Online Search
  const handlePerformSearch = async () => {
    setIsSearchingOnline(true);
    try {
      const results = await searchYouTubeMusic(
        filters.query,
        filters.genre,
        filters.artist
      );
      setOnlineTracks(results);
      if (results.length > 0 && filters.source !== 'local') {
        notify(`Se encontraron ${results.length} canciones.`);
      }
    } catch (err) {
      console.error('Error buscando:', err);
    } finally {
      setIsSearchingOnline(false);
    }
  };

  // Trigger search on debounce or filter change for query / artist
  useEffect(() => {
    const hasQuery = filters.query.trim().length > 1;
    const hasArtist = filters.artist.trim().length > 1;

    if (!hasQuery && !hasArtist && filters.genre === 'all') {
      setOnlineTracks(CURATED_ONLINE_TRACKS);
      return;
    }

    // Si solo filtran por género sin búsqueda de texto, mantener el catálogo completo curado
    if (!hasQuery && !hasArtist) {
      setOnlineTracks(CURATED_ONLINE_TRACKS);
      return;
    }

    const timer = setTimeout(() => {
      if (hasQuery || hasArtist) {
        handlePerformSearch();
      }
    }, 400);
    return () => clearTimeout(timer);
  }, [filters.query, filters.genre, filters.artist]);

  // Folder scanning handler (synchronous fallback preserves user gesture in iframes/unsupported browsers)
  const handleOpenFolderPicker = async () => {
    if (!isDirectoryPickerAvailable()) {
      fileInputRef.current?.click();
      return;
    }

    setIsScanning(true);
    try {
      const scanned = await scanLocalDirectory();
      if (scanned === null) {
        return;
      }
      if (scanned.length > 0) {
        setLocalTracks((prev) => {
          // Merge unique by id
          const existingIds = new Set(prev.map((t) => t.id));
          const newUnique = scanned.filter((t) => !existingIds.has(t.id));
          const updated = [...prev, ...newUnique];
          saveTracksMetadata(updated);
          return updated;
        });
        notify(`¡Escaneo exitoso! Se detectaron ${scanned.length} canciones con carátulas y etiquetas.`);
        setCurrentView('local');
      } else {
        notify('No se encontraron archivos de audio (.mp3, .m4a, .wav, .ogg o .flac) en la carpeta seleccionada.');
      }
    } catch (err: any) {
      if (err?.message === 'FILE_SYSTEM_PICKER_NOT_SUPPORTED') {
        // Fallback to standard webkitdirectory file input
        fileInputRef.current?.click();
      } else if (err?.name !== 'AbortError') {
        console.warn('Escaneo cancelado o no soportado:', err);
      }
    } finally {
      setIsScanning(false);
    }
  };

  // Handle fallback file input change (for webkitdirectory or individual audio selection)
  const handleFileInputChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files || e.target.files.length === 0) return;
    setIsScanning(true);
    try {
      const scanned = await parseFileList(e.target.files);
      if (scanned.length > 0) {
        setLocalTracks((prev) => {
          const existingIds = new Set(prev.map((t) => t.id));
          const newUnique = scanned.filter((t) => !existingIds.has(t.id));
          const updated = [...prev, ...newUnique];
          saveTracksMetadata(updated);
          return updated;
        });
        notify(`¡Añadidas ${scanned.length} canciones locales correctamente!`);
        setCurrentView('local');
      } else {
        notify('No se encontraron archivos de audio (.mp3, .m4a, .wav, .ogg o .flac) en la selección.');
      }
    } catch (err) {
      console.error('Error procesando archivos locales:', err);
    } finally {
      setIsScanning(false);
      e.target.value = '';
    }
  };

  // Drag and Drop Handler
  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDraggingOver(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDraggingOver(false);
  };

  const handleDrop = async (e: React.DragEvent) => {
    e.preventDefault();
    setIsDraggingOver(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      setIsScanning(true);
      try {
        const scanned = await parseFileList(e.dataTransfer.files);
        if (scanned.length > 0) {
          setLocalTracks((prev) => {
            const existingIds = new Set(prev.map((t) => t.id));
            const newUnique = scanned.filter((t) => !existingIds.has(t.id));
            const updated = [...prev, ...newUnique];
            saveTracksMetadata(updated);
            return updated;
          });
          notify(`¡${scanned.length} canciones añadidas por arrastrar y soltar!`);
          setCurrentView('local');
        }
      } catch (err) {
        console.error('Error en arrastrar y soltar:', err);
      } finally {
        setIsScanning(false);
      }
    }
  };

  // Playback Control Handlers
  const handlePlayTrack = (track: Track, newQueue?: Track[], sourceLabel?: string) => {
    if (track.source === 'local' && !track.audioUrl) {
      notify('Archivo local desconectado. Pulsa "Escanear Carpeta" para volver a cargarlo.');
      return;
    }
    if (currentTrack?.id === track.id) {
      setIsPlaying((prev) => !prev);
      return;
    }
    if (newQueue) {
      setQueue(newQueue);
      if (sourceLabel) setQueueSourceLabel(sourceLabel);
    } else {
      // If track is not in queue, append without disturbing existing order
      if (!queue.some((t) => t.id === track.id)) {
        setQueue((prev) => [...prev, track]);
      }
    }
    setCurrentTrack(track);
    setIsPlaying(true);
  };

  const handlePlayPause = () => {
    if (!currentTrack && queue.length > 0) {
      handlePlayTrack(queue[0]);
      return;
    }
    setIsPlaying(!isPlaying);
  };

  const handleNextTrack = () => {
    if (queue.length === 0) return;
    if (isShuffle) {
      const randomIndex = Math.floor(Math.random() * queue.length);
      setCurrentTrack(queue[randomIndex]);
      setIsPlaying(true);
      return;
    }
    const currentIndex = queue.findIndex((t) => t.id === currentTrack?.id);
    if (currentIndex >= 0 && currentIndex < queue.length - 1) {
      setCurrentTrack(queue[currentIndex + 1]);
      setIsPlaying(true);
    } else if (repeatMode === 'all') {
      setCurrentTrack(queue[0]);
      setIsPlaying(true);
    } else {
      setIsPlaying(false);
    }
  };

  const handlePrevTrack = () => {
    if (queue.length === 0) return;
    const currentIndex = queue.findIndex((t) => t.id === currentTrack?.id);
    if (currentIndex > 0) {
      setCurrentTrack(queue[currentIndex - 1]);
      setIsPlaying(true);
    } else {
      setCurrentTrack(queue[queue.length - 1]);
      setIsPlaying(true);
    }
  };

  const handleToggleRepeat = () => {
    if (repeatMode === 'off') setRepeatMode('all');
    else if (repeatMode === 'all') setRepeatMode('one');
    else setRepeatMode('off');
  };

  // Favorites & Playlists Handlers
  const handleToggleFavorite = (track: Track) => {
    saveKnownTrackToCache(track);
    setCachedKnownTracks(loadKnownTracksCache());
    const isNowFav = toggleFavorite(track.id);
    setFavorites(loadFavorites());
    setPlaylists(loadPlaylists());
    notify(isNowFav ? `"${track.title}" añadida a Favoritos ❤️` : `Eliminada de Favoritos`);
  };

  const handleAddToPlaylistPrompt = (track: Track) => {
    setTrackForPlaylist(track);
    setPlaylistModalOpen(true);
  };

  const handleCreatePlaylist = (name: string, description?: string) => {
    const created = createPlaylist(name, description);
    setPlaylists(loadPlaylists());
    notify(`Lista "${created.name}" creada.`);
  };

  const handleDeletePlaylist = (id: string, name: string) => {
    if (confirm(`¿Eliminar la lista "${name}"?`)) {
      deletePlaylist(id);
      setPlaylists(loadPlaylists());
      if (selectedPlaylist?.id === id) {
        setSelectedPlaylist(null);
        setCurrentView('playlists');
      }
      notify(`Lista eliminada.`);
    }
  };

  const handleToggleTrackInPlaylist = (playlistId: string, trackId: string) => {
    const p = playlists.find((item) => item.id === playlistId);
    if (p) {
      if (p.trackIds.includes(trackId)) {
        removeTrackFromPlaylist(playlistId, trackId);
      } else {
        const trackObj =
          (trackForPlaylist && trackForPlaylist.id === trackId ? trackForPlaylist : null) ||
          allKnownTracksMap.get(trackId);
        if (trackObj) {
          saveKnownTrackToCache(trackObj);
          setCachedKnownTracks(loadKnownTracksCache());
        }
        addTrackToPlaylist(playlistId, trackId);
      }
      setPlaylists(loadPlaylists());
    }
  };

  // Remove local tracks ONLY from the app (never touches user files on disk)
  const revokeLocalBlobUrls = (track: Track) => {
    if (track.audioUrl?.startsWith('blob:')) {
      try {
        URL.revokeObjectURL(track.audioUrl);
      } catch {
        // Ignore already-revoked URLs
      }
    }
    if (track.coverUrl?.startsWith('blob:')) {
      try {
        URL.revokeObjectURL(track.coverUrl);
      } catch {
        // Ignore already-revoked URLs
      }
    }
  };

  const handleRemoveLocalTrack = (track: Track) => {
    if (track.source !== 'local') return;
    revokeLocalBlobUrls(track);
    removeLocalFile(track.id);

    setLocalTracks((prev) => {
      const updated = prev.filter((t) => t.id !== track.id);
      saveTracksMetadata(updated);
      return updated;
    });

    removeTracksFromLibrary([track.id]);
    const refreshedPlaylists = loadPlaylists();
    setFavorites(loadFavorites());
    setPlaylists(refreshedPlaylists);
    setSelectedPlaylist((prev) =>
      prev ? refreshedPlaylists.find((p) => p.id === prev.id) || null : null
    );

    const remainingQueue = queue.filter((t) => t.id !== track.id);
    setQueue(remainingQueue);
    if (currentTrack?.id === track.id) {
      setIsPlaying(false);
      setCurrentTrack(remainingQueue[0] || null);
    }

    notify(`"${track.title}" quitada de la app (tu archivo sigue en tu equipo).`);
  };

  const handleClearAllLocalTracks = () => {
    const count = localTracks.length;
    if (count === 0) {
      setConfirmClearLocalOpen(false);
      return;
    }

    const removedIds = localTracks.map((t) => t.id);
    const removedSet = new Set(removedIds);
    localTracks.forEach(revokeLocalBlobUrls);
    clearLocalFiles();

    setLocalTracks([]);
    saveTracksMetadata([]);

    removeTracksFromLibrary(removedIds);
    const refreshedPlaylists = loadPlaylists();
    setFavorites(loadFavorites());
    setPlaylists(refreshedPlaylists);
    setSelectedPlaylist((prev) =>
      prev ? refreshedPlaylists.find((p) => p.id === prev.id) || null : null
    );

    const remainingQueue = queue.filter((t) => !removedSet.has(t.id));
    setQueue(remainingQueue);
    if (currentTrack && removedSet.has(currentTrack.id)) {
      setIsPlaying(false);
      setCurrentTrack(remainingQueue[0] || null);
    }

    setConfirmClearLocalOpen(false);
    notify(`Se quitaron ${count} canciones locales de la app (tus archivos siguen en tu equipo).`);
  };

  // JSON Import & Export
  const handleExportJson = () => {
    exportLibraryToJson();
    notify('Copia de seguridad JSON descargada a tu equipo.');
  };

  const handleImportJsonFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files || e.target.files.length === 0) return;
    try {
      const res = await importLibraryFromJson(e.target.files[0]);
      setPlaylists(res.playlists);
      setFavorites(res.favorites);
      notify('¡Biblioteca y listas restauradas con éxito!');
    } catch (err: any) {
      alert(err.message || 'Error al importar archivo JSON');
    } finally {
      e.target.value = '';
    }
  };

  // Catalog of all known tracks keyed by ID to prevent duplicate instances
  const allKnownTracksMap = useMemo(() => {
    const map = new Map<string, Track>();
    for (const t of cachedKnownTracks) {
      map.set(t.id, t);
    }
    for (const t of CURATED_ONLINE_TRACKS) {
      map.set(t.id, t);
    }
    for (const t of onlineTracks) {
      map.set(t.id, t);
    }
    for (const t of localTracks) {
      map.set(t.id, t);
    }
    return map;
  }, [cachedKnownTracks, onlineTracks, localTracks]);

  // Exact counts of resolvable tracks so badges always match the displayed songs
  const visibleFavoritesCount = useMemo(() => {
    const seen = new Set<string>();
    for (const id of favorites) {
      if (allKnownTracksMap.has(id)) seen.add(id);
    }
    return seen.size;
  }, [favorites, allKnownTracksMap]);

  const getResolvedPlaylistCount = useCallback(
    (playlist: Playlist) => {
      const seen = new Set<string>();
      for (const id of playlist.trackIds) {
        if (allKnownTracksMap.has(id)) seen.add(id);
      }
      return seen.size;
    },
    [allKnownTracksMap]
  );

  const allKnownTracksList = useMemo(() => Array.from(allKnownTracksMap.values()), [allKnownTracksMap]);

  // Solo pistas completas (YouTube / Local) para recomendaciones y Selección rápida
  const fullLengthTracksList = useMemo(
    () => deduplicateDistinctSongs([...CURATED_ONLINE_TRACKS, ...localTracks, ...onlineTracks.filter((t) => !t.isPreview)]),
    [onlineTracks, localTracks]
  );

  // Canciones similares ancladas a una pista semilla con afinidad real de género/ritmo
  const similarTracks = useMemo(
    () => getSimilarTracks(similarSeedTrack, fullLengthTracksList, 6),
    [similarSeedTrack, fullLengthTracksList]
  );

  // Selección rápida curada anclada (excluye las pistas de Música Similar para no repetirlas)
  const quickPicksTracks = useMemo(() => {
    const similarIds = new Set(similarTracks.map((t) => t.id));
    return getQuickPicksTracks(recommendationSeedTrack, fullLengthTracksList, 24, similarIds);
  }, [recommendationSeedTrack, fullLengthTracksList, similarTracks]);

  // Filtered tracks for the active view with guaranteed unique & non-duplicate songs
  const displayedTracks = useMemo(() => {
    let pool: Track[] = [];

    if (currentView === 'explore') {
      // If quick tab is "similar"
      if (filters.quickTab === 'similar' && similarSeedTrack) {
        pool = [...similarTracks];
      } else if (filters.source === 'local') {
        pool = [...localTracks];
      } else if (filters.source === 'youtube') {
        pool = [...onlineTracks];
      } else {
        // Merge without duplicating IDs or same-song variants
        pool = deduplicateDistinctSongs([...onlineTracks, ...localTracks]);
      }

      // Quick tab: "trending" -> diverse genres among trending songs
      if (filters.quickTab === 'trending') {
        pool = getDiverseExploreFeed(pool.filter((t) => t.isTrending));
      } else if (filters.quickTab === 'same-artist' && (filters.artist || currentTrack)) {
        const artistQuery = (filters.artist || currentTrack?.artist || '').toLowerCase();
        pool = pool.filter((t) => t.artist.toLowerCase().includes(artistQuery));
      } else if (
        (!filters.quickTab || filters.quickTab === 'all') &&
        !filters.query &&
        !filters.artist &&
        filters.genre === 'all' &&
        filters.source === 'all'
      ) {
        // Explorar & Tendencias: mezcla multi-género sin repetir canciones de Selección rápida (pág. 1) ni de Música Similar
        const excludedIds = new Set([
          ...quickPicksTracks.slice(0, 12).map((t) => t.id),
          ...similarTracks.map((t) => t.id),
        ]);
        const freshPool = pool.filter((t) => !excludedIds.has(t.id));
        pool = getDiverseExploreFeed(freshPool.length > 0 ? freshPool : pool);
      }
    } else if (currentView === 'local') {
      pool = [...localTracks];
    } else if (currentView === 'favorites') {
      const favSet = new Set(favorites);
      pool = [];
      const seen = new Set<string>();
      for (const id of favSet) {
        const found = allKnownTracksMap.get(id);
        if (found && !seen.has(found.id)) {
          seen.add(found.id);
          pool.push(found);
        }
      }
    } else if (currentView === 'playlist-detail' && selectedPlaylist) {
      pool = [];
      const seen = new Set<string>();
      for (const id of selectedPlaylist.trackIds) {
        const found = allKnownTracksMap.get(id);
        if (found && !seen.has(found.id)) {
          seen.add(found.id);
          pool.push(found);
        }
      }
    }

    // Apply text, genre, and artist filters
    if (filters.query) {
      const q = filters.query.toLowerCase();
      pool = pool.filter(
        (t) =>
          t.title.toLowerCase().includes(q) ||
          t.artist.toLowerCase().includes(q) ||
          (t.album && t.album.toLowerCase().includes(q)) ||
          (t.genre && t.genre.toLowerCase().includes(q))
      );
    }

    if (filters.genre && filters.genre !== 'all' && filters.genre !== 'Todos') {
      const g = filters.genre.toLowerCase();
      pool = pool.filter((t) => t.genre && t.genre.toLowerCase().includes(g));
    }

    if (filters.artist && filters.artist.trim().length > 0) {
      const a = filters.artist.toLowerCase();
      pool = pool.filter((t) => t.artist.toLowerCase().includes(a));
    }

    // Strict deduplication by ID and song title in explore view
    if (currentView === 'explore') {
      return deduplicateDistinctSongs(pool);
    }

    const uniqueList: Track[] = [];
    const finalSeen = new Set<string>();
    for (const t of pool) {
      if (!finalSeen.has(t.id)) {
        finalSeen.add(t.id);
        uniqueList.push(t);
      }
    }

    return uniqueList;
  }, [currentView, localTracks, onlineTracks, favorites, selectedPlaylist, filters, allKnownTracksMap, similarTracks, quickPicksTracks, similarSeedTrack]);

  return (
    <div
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      className="min-h-screen w-full max-w-[100vw] overflow-x-clip bg-[#070d14] text-[#e8f0f7] flex font-sans relative selection:bg-[#18d2c2]/25 selection:text-[#1df0d8]"
    >
      {/* Hidden Universal File Inputs */}
      <input
        type="file"
        ref={fileInputRef}
        onChange={handleFileInputChange}
        aria-hidden="true"
        tabIndex={-1}
        // @ts-expect-error webkitdirectory
        webkitdirectory=""
        directory=""
        multiple
        accept="audio/*,.mp3,.m4a,.wav,.ogg,.flac"
        className="hidden"
      />
      <input
        type="file"
        ref={audioFilesInputRef}
        onChange={handleFileInputChange}
        aria-hidden="true"
        tabIndex={-1}
        multiple
        accept="audio/*,.mp3,.m4a,.wav,.ogg,.flac"
        className="hidden"
      />
      <input
        type="file"
        ref={jsonImportInputRef}
        onChange={handleImportJsonFile}
        aria-hidden="true"
        tabIndex={-1}
        accept=".json"
        className="hidden"
      />

      {/* Floating Status Notification Toast */}
      {statusNotification && (
        <div className="fixed top-20 right-6 z-50 bg-[#0e1825]/95 backdrop-blur-xl border border-[#1df0d8]/40 text-[#1df0d8] text-xs font-semibold px-4 py-2.5 rounded-xl shadow-2xl flex items-center gap-2 animate-in fade-in slide-in-from-top-3">
          <Sparkles className="w-4 h-4 text-[#1df0d8]" />
          <span>{statusNotification}</span>
        </div>
      )}

      {/* Drag & Drop Visual Overlay */}
      {isDraggingOver && (
        <div className="fixed inset-0 z-50 bg-[#070d14]/92 backdrop-blur-xl border-4 border-dashed border-[#1df0d8] flex flex-col items-center justify-center pointer-events-none animate-in fade-in">
          <Upload className="w-16 h-16 text-[#1df0d8] animate-bounce mb-4" />
          <h2 className="text-2xl font-bold text-white mb-2">Suelta tus canciones o carpetas aquí</h2>
          <p className="text-sm text-[#18d2c2]">MusicPlayFree extraerá carátulas, títulos y artistas automáticamente.</p>
        </div>
      )}

      {/* Fixed Full-Height Left Sidebar (Desktop) */}
      <Sidebar
        currentView={currentView}
        activeQuickTab={filters.quickTab}
        onSelectView={(v) => {
          setSelectedPlaylist(null);
          setCurrentView(v);
          if (v === 'explore') {
            setFilters((prev) => ({ ...prev, quickTab: 'all' }));
          }
        }}
        onJumpToArtists={() => {
          setSelectedPlaylist(null);
          setCurrentView('explore');
          setFilters((prev) => ({ ...prev, quickTab: 'all' }));
          setTimeout(() => {
            document.getElementById('cantantes-del-momento')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
          }, 80);
        }}
        onOpenSimilarRadio={() => {
          setSelectedPlaylist(null);
          setCurrentView('explore');
          setFilters((prev) => ({ ...prev, quickTab: 'similar' }));
        }}
        playlists={playlists}
        selectedPlaylistId={selectedPlaylist?.id || null}
        onSelectPlaylist={(p) => {
          setSelectedPlaylist(p);
          setCurrentView('playlist-detail');
        }}
        onOpenCreatePlaylist={() => {
          setTrackForPlaylist(null);
          setPlaylistModalOpen(true);
        }}
        onOpenSettings={() => setApiKeyModalOpen(true)}
        onOpenHelp={() => setHelpOpen(true)}
        localTrackCount={localTracks.length}
        favoritesCount={visibleFavoritesCount}
        getPlaylistCount={getResolvedPlaylistCount}
      />

      {/* Right Workspace Column (Consolidated Top Header + Scrollable Content) */}
      <div className="flex-1 flex flex-col min-w-0 min-h-screen">
        <Navbar
          currentView={currentView}
          onSelectView={(v) => {
            setSelectedPlaylist(null);
            setCurrentView(v);
          }}
          filters={filters}
          onChangeFilters={setFilters}
          onSearchSubmit={handlePerformSearch}
          showFilters={showFilters}
          onToggleFilters={() => setShowFilters((s) => !s)}
          onOpenFolderPicker={handleOpenFolderPicker}
          onOpenApiKeyModal={() => setApiKeyModalOpen(true)}
          onExportJson={handleExportJson}
          onImportJsonClick={() => jsonImportInputRef.current?.click()}
          isScanning={isScanning}
        />

        {/* Central Content Area */}
        <main className="flex-1 w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-52 sm:pb-44 lg:pb-28 min-w-0">
          {/* Explorar Online Page Title */}
          {currentView === 'explore' && (
            <div className="mb-4">
              <h1 className="text-xl sm:text-2xl font-extrabold text-white tracking-tight leading-tight">
                MusicPlayFree/ reproductor de música
              </h1>
              <p className="text-xs sm:text-sm text-slate-400 mt-1 max-w-3xl leading-relaxed">
                Escucha canciones en línea y sube tu música que tengas guardada en tu computadora.
              </p>
            </div>
          )}

          {/* Playlist Detail Header */}
          {currentView === 'playlist-detail' && selectedPlaylist && (
            <div className="mb-6 p-6 rounded-3xl glass-card border border-cyan-500/25 bg-gradient-to-r from-slate-950 via-slate-900 to-slate-950">
              <button
                onClick={() => setCurrentView('playlists')}
                className="text-xs text-slate-400 hover:text-[#0becd5] flex items-center gap-1.5 mb-4 cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Volver a Listas</span>
              </button>

              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div>
                  <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
                    {selectedPlaylist.name}
                  </h1>
                  {selectedPlaylist.description && (
                    <p className="text-xs sm:text-sm text-slate-400 mt-1">
                      {selectedPlaylist.description}
                    </p>
                  )}
                  <div className="text-xs text-slate-400 mt-2 font-mono tabular-nums">
                    {displayedTracks.length} {displayedTracks.length === 1 ? 'canción' : 'canciones'}
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => displayedTracks.length > 0 && handlePlayTrack(displayedTracks[0], displayedTracks, selectedPlaylist.name)}
                    disabled={displayedTracks.length === 0}
                    className="px-4 py-2 text-xs font-semibold text-[#05070c] bg-gradient-to-r from-[#1bc4bc] to-[#0becd5] rounded-xl hover:brightness-110 active:scale-95 transition-all flex items-center gap-2 shadow-lg shadow-cyan-500/30 cursor-pointer disabled:opacity-40"
                  >
                    <Play className="w-4 h-4 fill-current" />
                    <span>Reproducir Todo</span>
                  </button>

                  {!selectedPlaylist.isDefault && (
                    <button
                      onClick={() => handleDeletePlaylist(selectedPlaylist.id, selectedPlaylist.name)}
                      title="Eliminar esta lista"
                      className="p-2 text-slate-400 hover:text-red-400 rounded-xl glass-input transition-colors cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Local Music View Hero Banner if empty */}
          {currentView === 'local' && localTracks.length === 0 && (
            <div className="mb-6 p-8 rounded-3xl glass-card border border-cyan-500/30 bg-gradient-to-b from-cyan-950/20 to-transparent text-center space-y-4">
              <div className="w-16 h-16 mx-auto rounded-2xl bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center text-[#0becd5]">
                <HardDrive className="w-8 h-8 animate-pulse" />
              </div>
              <h2 className="text-xl sm:text-2xl font-bold text-white">Escanea tu carpeta de música</h2>
              <p className="text-xs sm:text-sm text-slate-400 max-w-md mx-auto leading-relaxed">
                Selecciona la carpeta donde guardas tus archivos MP3 o arrástralos directamente a la pantalla. MusicPlayFree leerá las carátulas incrustadas y los títulos sin subir nada a la nube.
              </p>
              <div className="flex flex-wrap items-center justify-center gap-3">
                <button
                  onClick={handleOpenFolderPicker}
                  disabled={isScanning}
                  className="px-5 py-2.5 text-xs sm:text-sm font-semibold text-[#05070c] bg-gradient-to-r from-[#1bc4bc] to-[#0becd5] rounded-xl hover:brightness-110 active:scale-95 transition-all inline-flex items-center gap-2 shadow-lg shadow-cyan-500/30 cursor-pointer disabled:opacity-50"
                >
                  <FolderPlus className="w-4 h-4" />
                  <span>{isScanning ? 'Escaneando archivos...' : 'Seleccionar Carpeta del Equipo'}</span>
                </button>
                <button
                  onClick={() => audioFilesInputRef.current?.click()}
                  disabled={isScanning}
                  className="px-5 py-2.5 text-xs sm:text-sm font-semibold text-[#1df0d8] bg-[#132030] border border-[#1df0d8]/30 rounded-xl hover:bg-[#18293d] hover:border-[#1df0d8]/60 active:scale-95 transition-all inline-flex items-center gap-2 cursor-pointer disabled:opacity-50"
                >
                  <FileAudio className="w-4 h-4" />
                  <span>Seleccionar Archivos de Audio</span>
                </button>
              </div>
            </div>
          )}

          {/* Category Pill Tabs & Collapsible Advanced Filters */}
          {currentView !== 'playlists' && (
            <SearchBar
              filters={filters}
              onChangeFilters={setFilters}
              totalResults={displayedTracks.length}
              showAdvanced={showFilters}
            />
          )}

          {/* Selección rápida (cuadrícula 3x4 paginada estilo MusicPlayFree) */}
          {currentView === 'explore' && !filters.query && !filters.artist && filters.genre === 'all' && (
            <QuickPicksSection
              tracks={quickPicksTracks}
              currentTrack={currentTrack}
              seedTrackTitle={recommendationSeedTrack?.title}
              seedTrackGenre={recommendationSeedTrack?.genre}
              isPlaying={isPlaying}
              favorites={favorites}
              onPlayTrack={(t, q) => handlePlayTrack(t, q || quickPicksTracks, 'Selección rápida')}
              onPlayAll={(tracks) => {
                if (tracks.length > 0) {
                  handlePlayTrack(tracks[0], tracks, 'Selección rápida');
                  notify(`Reproduciendo Selección rápida (${tracks.length} canciones).`);
                }
              }}
              onToggleFavorite={handleToggleFavorite}
              onAddToPlaylist={handleAddToPlaylistPrompt}
            />
          )}

          {/* Cantantes del Momento & Tendencias (Visible en Explorar) */}
          {currentView === 'explore' && (
            <TrendingArtists
              artists={TRENDING_ARTISTS}
              selectedArtist={filters.artist}
              onSelectArtist={(artistName) => {
                setFilters({
                  ...filters,
                  artist: artistName,
                  quickTab: artistName ? 'same-artist' : 'all',
                });
                if (artistName) {
                  notify(`Filtrando canciones de ${artistName}`);
                }
              }}
            />
          )}

          {/* Zona de Música Similar o Relacionada (anclada para que no desaparezca al elegir una canción) */}
          {currentView === 'explore' && similarSeedTrack && similarTracks.length > 0 && (
            <SimilarTracksSection
              currentTrack={similarSeedTrack}
              similarTracks={similarTracks}
              isPlaying={isPlaying}
              activeTrackId={currentTrack?.id}
              favorites={favorites}
              onPlayTrack={(t, q) => handlePlayTrack(t, q || similarTracks, `Radio Similar a ${similarSeedTrack.title}`)}
              onPlayAllSimilar={(tracks) => {
                if (tracks.length > 0) {
                  handlePlayTrack(tracks[0], tracks, `Radio Similar a ${similarSeedTrack.title}`);
                  notify(`Iniciando Radio Similar a "${similarSeedTrack.title}" con ${tracks.length} canciones.`);
                }
              }}
              onToggleFavorite={handleToggleFavorite}
            />
          )}

          {/* View Toolbar: Title and Layout Toggles */}
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <h2 className="text-lg font-bold text-white tracking-tight">
                {currentView === 'explore' && (
                  filters.quickTab === 'similar'
                    ? `Canciones Parecidas a "${similarSeedTrack?.title || 'actual'}"`
                    : filters.quickTab === 'trending'
                    ? 'Éxitos Populares & En Tendencia'
                    : filters.quickTab === 'same-artist' && filters.artist
                    ? `Canciones de ${filters.artist}`
                    : 'Explorar & Tendencias'
                )}
                {currentView === 'local' && 'Música en tu Computadora'}
                {currentView === 'favorites' && 'Tus Canciones Favoritas'}
                {currentView === 'playlists' && 'Todas las Listas'}
                {currentView === 'playlist-detail' && selectedPlaylist?.name}
              </h2>
              <span className="text-xs font-mono tabular-nums text-slate-400">
                ({currentView === 'playlists' ? playlists.length : displayedTracks.length})
              </span>
            </div>

            {currentView !== 'playlists' && (
              <div className="flex items-center gap-2">
                {currentView === 'local' && localTracks.length > 0 && (
                  <button
                    onClick={() => setConfirmClearLocalOpen(true)}
                    title="Quitar toda la música local de la app (no borra tus archivos)"
                    className="px-3 py-1.5 rounded-xl text-xs font-medium text-red-300 bg-red-500/10 border border-red-500/25 hover:bg-red-500/20 hover:border-red-400/50 transition-colors flex items-center gap-1.5 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span className="hidden sm:inline">Vaciar lista</span>
                  </button>
                )}

                <div className="flex items-center p-1 rounded-xl glass-input gap-1">
                  <button
                    onClick={() => setViewType('grid')}
                    title="Vista en cuadrícula"
                    aria-label="Cambiar a vista en cuadrícula"
                    className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
                      viewType === 'grid' ? 'bg-[#1bc4bc] text-slate-950' : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    <LayoutGrid className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => setViewType('table')}
                    title="Vista en lista"
                    aria-label="Cambiar a vista en lista"
                    className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
                      viewType === 'table' ? 'bg-[#1bc4bc] text-slate-950' : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    <List className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Subtle inline hint only when search results include 30s previews */}
          {currentView === 'explore' && displayedTracks.some((t) => t.isPreview) && (
            <div className="mb-4 px-4 py-2.5 rounded-2xl glass-card border border-amber-500/25 bg-amber-950/15 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
              <span className="text-amber-200/90">
                Algunos resultados externos muestran solo una <strong>vista previa de 30s</strong>. Añade tu clave gratuita de YouTube Data API para buscar y reproducir cualquier canción completa.
              </span>
              <button
                onClick={() => setApiKeyModalOpen(true)}
                className="text-xs font-semibold text-[#0becd5] hover:underline shrink-0 text-left sm:text-right cursor-pointer"
              >
                Configurar YouTube API
              </button>
            </div>
          )}

          {/* View: Playlists Grid */}
          {currentView === 'playlists' ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
              {playlists.map((playlist) => (
                <div
                  key={playlist.id}
                  onClick={() => {
                    setSelectedPlaylist(playlist);
                    setCurrentView('playlist-detail');
                  }}
                  className="group p-5 rounded-2xl glass-card cursor-pointer border border-cyan-500/15 hover:border-cyan-400/50 flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <div className="w-10 h-10 rounded-xl bg-cyan-500/15 border border-cyan-500/30 flex items-center justify-center text-[#0becd5] group-hover:scale-105 transition-transform">
                        <Sparkles className="w-5 h-5" />
                      </div>
                      <span className="text-xs font-mono tabular-nums text-slate-400">
                        {getResolvedPlaylistCount(playlist)} canciones
                      </span>
                    </div>
                    <h3 className="text-base font-bold text-white group-hover:text-[#0becd5] transition-colors truncate">
                      {playlist.name}
                    </h3>
                    <p className="text-xs text-slate-400 mt-1 line-clamp-2">
                      {playlist.description || 'Lista de reproducción personalizada.'}
                    </p>
                  </div>

                  <div className="pt-4 mt-4 border-t border-white/5 flex items-center justify-between text-xs text-slate-400">
                    <span className="text-[11px] text-cyan-400 font-medium">Ver canciones →</span>
                    {!playlist.isDefault && (
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDeletePlaylist(playlist.id, playlist.name);
                        }}
                        aria-label={`Eliminar la lista ${playlist.name}`}
                        title="Eliminar lista"
                        className="text-slate-500 hover:text-red-400 p-1 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            /* View: Songs (Grid or Table) */
            <SongList
              tracks={displayedTracks}
              currentTrack={currentTrack}
              isPlaying={isPlaying}
              favorites={favorites}
              viewType={viewType}
              emptyMessage={
                currentView === 'local'
                  ? 'No hay canciones locales aún'
                  : currentView === 'favorites'
                  ? 'Aún no tienes canciones favoritas'
                  : 'No se encontraron resultados'
              }
              emptySubtext={
                currentView === 'local'
                  ? 'Pulsa "Escanear Carpeta" para auto-detectar tus archivos MP3 descargados.'
                  : currentView === 'favorites'
                  ? 'Pulsa en el corazón de cualquier canción para guardarla aquí.'
                  : 'Prueba buscando con otros términos o seleccionando otro género musical.'
              }
              onPlay={(t) => {
                const label =
                  currentView === 'explore'
                    ? filters.artist
                      ? `Canciones de ${filters.artist}`
                      : filters.quickTab === 'trending'
                      ? 'Éxitos Populares'
                      : 'Explorar y Tendencias'
                    : currentView === 'local'
                    ? 'Música Local'
                    : currentView === 'favorites'
                    ? 'Tus Favoritos'
                    : selectedPlaylist?.name || 'Lista';
                handlePlayTrack(t, displayedTracks, label);
              }}
              onToggleFavorite={handleToggleFavorite}
              onAddToPlaylist={handleAddToPlaylistPrompt}
              onDeleteLocal={handleRemoveLocalTrack}
              onPrimaryEmptyAction={
                currentView === 'local' ? handleOpenFolderPicker : () => setFilters({ query: '', genre: 'all', artist: '', source: 'all' })
              }
              primaryEmptyActionLabel={
                currentView === 'local' ? 'Escanear Carpeta de Música' : 'Limpiar Filtros'
              }
            />
          )}

          {/* Compact Indexable Info & FAQ Section */}
          <section
            aria-labelledby="sobre-musicplayfree"
            className="mt-10 pt-6 border-t border-white/[0.06] text-slate-400"
          >
            <h2
              id="sobre-musicplayfree"
              className="text-sm font-bold text-slate-200 tracking-tight mb-2"
            >
              Sobre MusicPlayFree
            </h2>
            <p className="text-xs leading-relaxed max-w-3xl mb-4">
              MusicPlayFree es un reproductor web pensado para escuchar música en línea y archivos MP3 locales desde computadora o móvil, con una interfaz limpia sin banners, lectura automática de carátulas y letras sincronizadas.
            </p>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <h3 className="text-xs font-semibold text-slate-200 mb-1">
                  ¿Se suben mis archivos MP3 a algún servidor?
                </h3>
                <p className="text-xs leading-relaxed text-slate-400">
                  No. Tus archivos de audio locales (.mp3, .m4a, .wav, .ogg o .flac) se leen directamente en tu navegador y nunca abandonan tu dispositivo.
                </p>
              </div>
              <div>
                <h3 className="text-xs font-semibold text-slate-200 mb-1">
                  ¿Dónde se guardan mis listas y favoritos?
                </h3>
                <p className="text-xs leading-relaxed text-slate-400">
                  Cada persona tiene su propia biblioteca almacenada en el navegador mediante almacenamiento local, con opción para exportar o importar copias en JSON.
                </p>
              </div>
              <div>
                <h3 className="text-xs font-semibold text-slate-200 mb-1">
                  ¿Cómo funcionan las letras sincronizadas?
                </h3>
                <p className="text-xs leading-relaxed text-slate-400">
                  Al abrir el panel de Letra o la vista expandida, MusicPlayFree busca la letra sincronizada para seguir cada verso en tiempo real durante la reproducción.
                </p>
              </div>
            </div>
          </section>
        </main>
      </div>

      {/* Expandable Now Playing View (A continuación | Letra | Similares — Sin Comentarios) */}
      <NowPlayingView
        isOpen={nowPlayingOpen}
        onClose={() => setNowPlayingOpen(false)}
        activeTab={nowPlayingTab}
        onTabChange={setNowPlayingTab}
        currentTrack={currentTrack}
        isPlaying={isPlaying}
        onPlayPause={handlePlayPause}
        queue={queue}
        queueSourceLabel={queueSourceLabel}
        similarTracks={similarTracks}
        favorites={favorites}
        onPlayTrack={(t) => handlePlayTrack(t)}
        onToggleFavorite={handleToggleFavorite}
        onAddToPlaylist={handleAddToPlaylistPrompt}
        playbackTime={playbackTime}
        playbackDuration={playbackDuration}
        audioElement={audioElement}
        onSeek={handleSeekFromLyrics}
      />

      {/* Floating Bottom Player Bar */}
      <PlayerBar
        currentTrack={currentTrack}
        isPlaying={isPlaying}
        onPlayPause={handlePlayPause}
        onNext={handleNextTrack}
        onPrev={handlePrevTrack}
        isShuffle={isShuffle}
        onToggleShuffle={() => setIsShuffle(!isShuffle)}
        repeatMode={repeatMode}
        onToggleRepeat={handleToggleRepeat}
        isFavorite={currentTrack ? favorites.includes(currentTrack.id) : false}
        onToggleFavorite={handleToggleFavorite}
        onAddToPlaylist={handleAddToPlaylistPrompt}
        onOpenLyrics={() => {
          if (nowPlayingOpen && nowPlayingTab === 'lyrics') {
            setNowPlayingOpen(false);
          } else {
            setNowPlayingTab('lyrics');
            setNowPlayingOpen(true);
          }
        }}
        isExpanded={nowPlayingOpen}
        onToggleExpand={() => setNowPlayingOpen((prev) => !prev)}
        onPlaybackError={(msg) => notify(msg)}
        onPlaybackStateSync={(playing) => setIsPlaying(playing)}
        onTimeSync={handleTimeSync}
        onAudioElement={setAudioElement}
        seekRequest={seekRequest}
      />

      {/* Mobile Bottom Thumb Navigation */}
      <MobileBottomNav
        currentView={currentView}
        onSelectView={(v) => {
          setSelectedPlaylist(null);
          setCurrentView(v);
        }}
        localCount={localTracks.length}
        favoritesCount={visibleFavoritesCount}
      />

      {/* Modals */}
      <LyricsModal
        track={currentTrack}
        isOpen={lyricsOpen}
        onClose={() => setLyricsOpen(false)}
        isPlaying={isPlaying}
        onPlayPause={handlePlayPause}
        playbackTime={playbackTime}
        playbackDuration={playbackDuration}
        audioElement={audioElement}
        onSeek={handleSeekFromLyrics}
      />

      <PlaylistModal
        isOpen={playlistModalOpen}
        onClose={() => {
          setPlaylistModalOpen(false);
          setTrackForPlaylist(null);
        }}
        playlists={playlists}
        trackToAddTo={trackForPlaylist}
        onCreatePlaylist={handleCreatePlaylist}
        onToggleTrackInPlaylist={handleToggleTrackInPlaylist}
      />

      <ApiKeyModal
        isOpen={apiKeyModalOpen}
        onClose={() => setApiKeyModalOpen(false)}
        onKeySaved={() => {
          notify('Configuración de YouTube actualizada.');
          handlePerformSearch();
        }}
      />

      {/* Help Modal */}
      {helpOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-md animate-in fade-in duration-150"
          onClick={() => setHelpOpen(false)}
        >
          <div
            className="w-full max-w-md rounded-2xl bg-[#0e1825] border border-white/10 shadow-2xl p-6 space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-white">Ayuda de MusicPlayFree</h3>
              <button
                onClick={() => setHelpOpen(false)}
                aria-label="Cerrar ayuda"
                className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/5 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="space-y-3 text-xs text-slate-300 leading-relaxed">
              <p>
                <strong className="text-[#1df0d8]">Música en línea:</strong> reproduce canciones directamente en streaming desde YouTube y añade tu clave gratuita de YouTube Data API en <em>Ajustes / Herramientas</em> si deseas ampliar la búsqueda a pistas completas.
              </p>
              <p>
                <strong className="text-[#1df0d8]">Música local (MP3):</strong> pulsa <em>Escanear Carpeta</em> o arrastra tus archivos de audio a la ventana para leer carátulas y metadatos sin subirlos a ningún servidor.
              </p>
              <p>
                <strong className="text-[#1df0d8]">Vista expandida y letras:</strong> pulsa la flecha hacia arriba en la barra inferior o el botón <em>Letra</em> para abrir la carátula grande, la cola, el karaoke sincronizado y las canciones similares.
              </p>
              <p>
                <strong className="text-[#1df0d8]">Respaldo de listas:</strong> desde <em>Ajustes / Herramientas</em> puedes exportar e importar tus listas y favoritos en formato JSON.
              </p>
            </div>
          </div>
        </div>
      )}
      {/* Confirm Clear Local Music Modal */}
      {confirmClearLocalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-md animate-in fade-in duration-150"
          onClick={() => setConfirmClearLocalOpen(false)}
        >
          <div
            className="w-full max-w-sm rounded-2xl bg-[#0e1825] border border-white/10 shadow-2xl p-6 space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-red-500/15 border border-red-500/30 flex items-center justify-center text-red-400 shrink-0">
                <Trash2 className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-bold text-white">Vaciar música local</h3>
                <p className="text-xs text-slate-400">Solo se quitará de MusicPlayFree</p>
              </div>
            </div>
            <p className="text-xs text-slate-300 leading-relaxed">
              ¿Deseas quitar las <strong>{localTracks.length}</strong> canciones locales de la app? Tus archivos originales en tu equipo <strong>no serán eliminados</strong>.
            </p>
            <div className="flex items-center justify-end gap-2 pt-1">
              <button
                onClick={() => setConfirmClearLocalOpen(false)}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-300 hover:text-white bg-white/5 hover:bg-white/10 transition-colors cursor-pointer"
              >
                Cancelar
              </button>
              <button
                onClick={handleClearAllLocalTracks}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-white bg-red-500/85 hover:bg-red-500 transition-colors cursor-pointer"
              >
                Quitar de la app
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
