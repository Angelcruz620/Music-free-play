import React, { useEffect, useState, useMemo, useRef, useCallback } from 'react';
import {
  ChevronDown,
  Play,
  Pause,
  Heart,
  ListPlus,
  RefreshCw,
  Copy,
  Check,
  LocateFixed,
  Minus,
  Plus,
  Radio,
} from 'lucide-react';
import { Track, LyricLine } from '../types/music';
import { fetchLyrics, parseLyricsToTimedLines } from '../services/lyricsService';

export type NowPlayingTab = 'queue' | 'lyrics' | 'similar';

interface NowPlayingViewProps {
  isOpen: boolean;
  onClose: () => void;
  activeTab: NowPlayingTab;
  onTabChange: (tab: NowPlayingTab) => void;
  currentTrack: Track | null;
  isPlaying: boolean;
  onPlayPause: () => void;
  queue: Track[];
  queueSourceLabel: string;
  similarTracks: Track[];
  favorites: string[];
  onPlayTrack: (track: Track) => void;
  onToggleFavorite: (track: Track) => void;
  onAddToPlaylist: (track: Track) => void;
  playbackTime: number;
  playbackDuration: number;
  audioElement: HTMLAudioElement | null;
  onSeek: (time: number) => void;
}

type QueueFilter = 'all' | 'popular' | 'same-genre';

function formatDuration(seconds: number): string {
  if (!seconds || isNaN(seconds)) return '--:--';
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
}

function formatTime(seconds: number): string {
  if (isNaN(seconds) || seconds < 0) return '0:00';
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
}

const COVER_FALLBACK_SVG =
  'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="400" height="400"><rect width="100%" height="100%" fill="%230b0f19"/><circle cx="200" cy="200" r="90" fill="%231bc4bc" opacity="0.35"/></svg>';

export const NowPlayingView: React.FC<NowPlayingViewProps> = ({
  isOpen,
  onClose,
  activeTab,
  onTabChange,
  currentTrack,
  isPlaying,
  onPlayPause,
  queue,
  queueSourceLabel,
  similarTracks,
  favorites,
  onPlayTrack,
  onToggleFavorite,
  onAddToPlaylist,
  playbackTime,
  playbackDuration,
  audioElement,
  onSeek,
}) => {
  const [queueFilter, setQueueFilter] = useState<QueueFilter>('all');

  // Lyrics state
  const [plainLyrics, setPlainLyrics] = useState<string>('');
  const [syncedLyrics, setSyncedLyrics] = useState<string | undefined>(undefined);
  const [lyricsSource, setLyricsSource] = useState<string>('');
  const [lyricsLoading, setLyricsLoading] = useState<boolean>(false);
  const [lyricsError, setLyricsError] = useState<string | null>(null);
  const [copied, setCopied] = useState<boolean>(false);
  const [liveTime, setLiveTime] = useState<number>(playbackTime);
  const [syncOffset, setSyncOffset] = useState<number>(0);
  const [autoScroll, setAutoScroll] = useState<boolean>(true);
  const [userScrolledAway, setUserScrolledAway] = useState<boolean>(false);

  const lyricsScrollRef = useRef<HTMLDivElement | null>(null);
  const lineRefs = useRef<Map<number, HTMLButtonElement>>(new Map());
  const isProgrammaticScrollRef = useRef<boolean>(false);
  const lastPlaybackSnapshotRef = useRef<{ time: number; perf: number }>({
    time: playbackTime,
    perf: performance.now(),
  });
  const loadedLyricsTrackIdRef = useRef<string | null>(null);

  const isHtmlAudioActive = Boolean(audioElement && audioElement.getAttribute('src'));

  // Escape closes expanded view
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  // Prevent background page scrolling while overlay is open
  useEffect(() => {
    if (!isOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [isOpen]);

  // Sync playback snapshot for smooth YouTube interpolation
  useEffect(() => {
    lastPlaybackSnapshotRef.current = {
      time: playbackTime,
      perf: performance.now(),
    };
    if (!isPlaying || !isHtmlAudioActive) {
      setLiveTime(playbackTime);
    }
  }, [playbackTime, isPlaying, isHtmlAudioActive]);

  // Fetch lyrics when the lyrics tab is active or track changes while open
  const loadLyricsForTrack = useCallback((track: Track) => {
    setLyricsLoading(true);
    setLyricsError(null);
    setPlainLyrics('');
    setSyncedLyrics(undefined);
    setLyricsSource('');
    setSyncOffset(0);
    setAutoScroll(true);
    setUserScrolledAway(false);
    loadedLyricsTrackIdRef.current = track.id;

    let cancelled = false;
    fetchLyrics(track.artist, track.title).then((res) => {
      if (cancelled) return;
      setLyricsLoading(false);
      if (res.lyrics || res.syncedLyrics) {
        setPlainLyrics(res.lyrics || '');
        setSyncedLyrics(res.syncedLyrics);
        setLyricsSource(res.source || 'lyrics.ovh');
      } else {
        setLyricsError(res.error || 'No se encontró la letra de esta canción.');
      }
    });

    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!isOpen || !currentTrack || activeTab !== 'lyrics') return;
    if (loadedLyricsTrackIdRef.current === currentTrack.id) return;
    return loadLyricsForTrack(currentTrack);
  }, [isOpen, currentTrack?.id, activeTab, loadLyricsForTrack]);

  // Clear cached lyrics id when track changes so next visit fetches fresh
  useEffect(() => {
    if (!currentTrack) {
      loadedLyricsTrackIdRef.current = null;
      return;
    }
    if (loadedLyricsTrackIdRef.current && loadedLyricsTrackIdRef.current !== currentTrack.id) {
      if (isOpen && activeTab === 'lyrics') {
        return loadLyricsForTrack(currentTrack);
      } else {
        loadedLyricsTrackIdRef.current = null;
      }
    }
  }, [currentTrack?.id, isOpen, activeTab, loadLyricsForTrack]);

  // 60fps karaoke loop only when expanded on lyrics tab
  useEffect(() => {
    if (!isOpen || activeTab !== 'lyrics') return;

    if (!isPlaying) {
      if (isHtmlAudioActive && audioElement && !isNaN(audioElement.currentTime)) {
        setLiveTime(audioElement.currentTime);
      } else {
        setLiveTime(playbackTime);
      }
      return;
    }

    let rafId: number;
    const tick = () => {
      if (isHtmlAudioActive && audioElement && !isNaN(audioElement.currentTime)) {
        setLiveTime(audioElement.currentTime);
      } else {
        const elapsed = (performance.now() - lastPlaybackSnapshotRef.current.perf) / 1000;
        const interpolated = lastPlaybackSnapshotRef.current.time + Math.min(elapsed, 0.5);
        setLiveTime(interpolated);
      }
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [isOpen, activeTab, isPlaying, audioElement, isHtmlAudioActive, playbackTime]);

  const effectiveDuration = useMemo(() => {
    if (isHtmlAudioActive && audioElement && !isNaN(audioElement.duration) && audioElement.duration > 0) {
      return audioElement.duration;
    }
    if (playbackDuration > 0) return playbackDuration;
    return currentTrack?.duration || 180;
  }, [audioElement, isHtmlAudioActive, playbackDuration, currentTrack?.duration]);

  const { lines, isExactSync } = useMemo(() => {
    if (!plainLyrics && !syncedLyrics) {
      return { lines: [] as LyricLine[], isExactSync: false };
    }
    return parseLyricsToTimedLines(plainLyrics, syncedLyrics, effectiveDuration);
  }, [plainLyrics, syncedLyrics, effectiveDuration]);

  const adjustedTime = Math.max(0, liveTime + syncOffset);

  const activeLineIndex = useMemo(() => {
    if (lines.length === 0) return -1;
    let found = -1;
    for (let i = 0; i < lines.length; i++) {
      if (adjustedTime >= lines[i].time) {
        found = i;
      } else {
        break;
      }
    }
    return found;
  }, [lines, adjustedTime]);

  const scrollToActiveLine = useCallback((index: number) => {
    if (index < 0) return;
    const el = lineRefs.current.get(index);
    const container = lyricsScrollRef.current;
    if (!el || !container) return;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    isProgrammaticScrollRef.current = true;
    const containerRect = container.getBoundingClientRect();
    const elRect = el.getBoundingClientRect();
    const targetTop =
      container.scrollTop +
      (elRect.top - containerRect.top) -
      containerRect.height / 2 +
      elRect.height / 2;

    container.scrollTo({
      top: Math.max(0, targetTop),
      behavior: prefersReducedMotion ? 'auto' : 'smooth',
    });

    setTimeout(() => {
      isProgrammaticScrollRef.current = false;
    }, 450);
  }, []);

  useEffect(() => {
    if (!isOpen || activeTab !== 'lyrics' || !autoScroll || userScrolledAway || activeLineIndex < 0) {
      return;
    }
    scrollToActiveLine(activeLineIndex);
  }, [isOpen, activeTab, autoScroll, userScrolledAway, activeLineIndex, scrollToActiveLine]);

  // Queue filtering without moving/mutating track order
  const filteredQueue = useMemo(() => {
    if (queueFilter === 'popular') {
      const trending = queue.filter((t) => t.isTrending);
      return trending.length > 0 ? trending : queue;
    }
    if (queueFilter === 'same-genre' && currentTrack?.genre) {
      const g = currentTrack.genre.toLowerCase();
      const matched = queue.filter((t) => t.genre && t.genre.toLowerCase().includes(g));
      return matched.length > 0 ? matched : queue;
    }
    return queue;
  }, [queue, queueFilter, currentTrack?.genre]);

  if (!isOpen || !currentTrack) return null;

  const isFav = favorites.includes(currentTrack.id);

  const activeProgressPct = (() => {
    if (activeLineIndex < 0 || !lines[activeLineIndex]) return 0;
    const line = lines[activeLineIndex];
    const span = Math.max(0.4, line.endTime - line.time);
    return Math.min(1, Math.max(0, (adjustedTime - line.time) / span));
  })();

  const handleLineClick = (line: LyricLine) => {
    const target = Math.max(0, line.time - syncOffset);
    setLiveTime(target);
    onSeek(target);
    setUserScrolledAway(false);
    if (!isPlaying) {
      onPlayPause();
    }
  };

  const handleCopyLyrics = () => {
    const textToCopy = plainLyrics || lines.map((l) => l.text).join('\n');
    if (!textToCopy) return;
    navigator.clipboard.writeText(textToCopy);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleRecenter = () => {
    setUserScrolledAway(false);
    setAutoScroll(true);
    if (activeLineIndex >= 0) scrollToActiveLine(activeLineIndex);
  };

  return (
    <div
      role="dialog"
      aria-label="Reproduciendo ahora"
      className="fixed inset-0 z-[35] bg-[#070d14] flex flex-col pb-[182px] sm:pb-[144px] lg:pb-[86px] animate-in fade-in slide-in-from-bottom-6 duration-250 overflow-hidden"
    >
      {/* Subtle Ambient Background Derived from Cover */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <img
          src={currentTrack.coverUrl}
          alt=""
          aria-hidden="true"
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover scale-125 opacity-[0.14] blur-3xl saturate-150"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#070d14]/70 via-[#070d14]/88 to-[#070d14]" />
      </div>

      {/* Top Header Strip */}
      <div className="relative z-10 flex items-center justify-between px-4 sm:px-8 py-3.5 border-b border-white/5 max-w-7xl w-full mx-auto shrink-0">
        <div className="flex items-center gap-2.5 min-w-0">
          <button
            onClick={onClose}
            aria-label="Minimizar reproductor"
            title="Minimizar reproductor"
            className="w-9 h-9 rounded-full bg-white/5 hover:bg-white/10 border border-white/10 text-slate-200 hover:text-[#0becd5] flex items-center justify-center transition-colors cursor-pointer shrink-0"
          >
            <ChevronDown className="w-5 h-5" />
          </button>
          <div className="min-w-0">
            <div className="text-[11px] uppercase tracking-wider text-slate-400 font-semibold">
              Reproduciendo ahora
            </div>
            <div className="text-xs text-[#0becd5] truncate font-medium">
              {queueSourceLabel}
            </div>
          </div>
        </div>

        <button
          onClick={() => onAddToPlaylist(currentTrack)}
          className="px-3.5 py-2 rounded-full bg-white text-[#05070c] hover:bg-[#0becd5] text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer shrink-0"
        >
          <ListPlus className="w-4 h-4" />
          <span>Guardar</span>
        </button>
      </div>

      {/* Main Split Content Area */}
      <div className="relative z-10 flex-1 min-h-0 max-w-7xl w-full mx-auto px-4 sm:px-8 py-4 sm:py-6 flex flex-col lg:grid lg:grid-cols-12 gap-6 lg:gap-10 overflow-y-auto lg:overflow-hidden">
        {/* Left Panel: Large Square Artwork & Metadata */}
        <div className="lg:col-span-7 flex flex-col items-center justify-center shrink-0 lg:min-h-0">
          <div className="w-full max-w-[300px] sm:max-w-[380px] lg:max-w-[460px] aspect-square rounded-2xl overflow-hidden bg-slate-900 border border-white/10 shadow-[0_24px_80px_rgba(0,0,0,0.65)] relative group">
            <img
              src={currentTrack.coverUrl}
              alt={currentTrack.title}
              referrerPolicy="no-referrer"
              className={`w-full h-full object-cover transition-transform duration-700 ${
                isPlaying ? 'scale-[1.015]' : 'scale-100'
              }`}
              onError={(e) => {
                (e.target as HTMLImageElement).src = COVER_FALLBACK_SVG;
              }}
            />
          </div>

          <div className="mt-5 w-full max-w-[300px] sm:max-w-[380px] lg:max-w-[460px] flex items-start justify-between gap-3">
            <div className="min-w-0">
              <h2 className="text-lg sm:text-2xl font-extrabold text-white tracking-tight truncate">
                {currentTrack.title}
              </h2>
              <div className="flex items-center gap-1.5 text-xs sm:text-sm text-slate-300 mt-1 truncate">
                {currentTrack.isExplicit && (
                  <span className="inline-flex items-center justify-center w-4 h-4 rounded-[3px] bg-slate-600/80 text-[10px] font-bold text-slate-100 shrink-0">
                    E
                  </span>
                )}
                <span className="truncate font-medium">{currentTrack.artist}</span>
                {currentTrack.album && (
                  <>
                    <span className="text-slate-500">·</span>
                    <span className="truncate text-slate-400">{currentTrack.album}</span>
                  </>
                )}
                {currentTrack.year && (
                  <>
                    <span className="text-slate-500">·</span>
                    <span className="text-slate-400 shrink-0 tabular-nums">{currentTrack.year}</span>
                  </>
                )}
              </div>
            </div>

            <button
              onClick={() => onToggleFavorite(currentTrack)}
              title={isFav ? 'Quitar de favoritos' : 'Añadir a favoritos'}
              aria-label={isFav ? `Quitar ${currentTrack.title} de favoritos` : `Añadir ${currentTrack.title} a favoritos`}
              className={`p-2.5 rounded-full border transition-colors cursor-pointer shrink-0 ${
                isFav
                  ? 'border-[#0becd5]/50 bg-cyan-500/15 text-[#0becd5]'
                  : 'border-white/10 bg-white/5 text-slate-300 hover:text-white'
              }`}
            >
              <Heart className={`w-4 h-4 ${isFav ? 'fill-[#0becd5]' : ''}`} />
            </button>
          </div>
        </div>

        {/* Right Panel: Tabs (A CONTINUACIÓN | LETRA | SIMILARES — Sin Comentarios) */}
        <div className="lg:col-span-5 flex flex-col min-h-[380px] lg:min-h-0 lg:h-full">
          {/* Underline Tab Bar */}
          <div className="flex items-center border-b border-white/10 shrink-0">
            {[
              { id: 'queue' as const, label: 'A CONTINUACIÓN' },
              { id: 'lyrics' as const, label: 'LETRA' },
              { id: 'similar' as const, label: 'SIMILARES' },
            ].map((tab) => {
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => onTabChange(tab.id)}
                  className={`flex-1 py-3 px-2 text-xs font-bold tracking-wider transition-colors relative cursor-pointer whitespace-nowrap ${
                    active ? 'text-white' : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {tab.label}
                  {active && (
                    <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#0becd5] shadow-[0_0_8px_rgba(11,236,213,0.7)]" />
                  )}
                </button>
              );
            })}
          </div>

          {/* Tab Panel: A CONTINUACIÓN */}
          {activeTab === 'queue' && (
            <div className="flex-1 flex flex-col min-h-0 pt-4">
              <div className="flex items-center justify-between gap-3 mb-3 shrink-0">
                <div className="min-w-0">
                  <div className="text-[11px] text-slate-400">Reproduciendo desde</div>
                  <div className="text-sm font-bold text-white truncate">
                    {queueSourceLabel}
                  </div>
                </div>
                <span className="text-[11px] font-mono tabular-nums text-slate-400 shrink-0">
                  {filteredQueue.length} pistas
                </span>
              </div>

              {/* Filter Chips */}
              <div className="flex items-center gap-2 overflow-x-auto pb-3 shrink-0">
                {[
                  { id: 'all' as const, label: 'Todo' },
                  { id: 'popular' as const, label: 'Populares' },
                  { id: 'same-genre' as const, label: 'Mismo género' },
                ].map((chip) => {
                  const selected = queueFilter === chip.id;
                  return (
                    <button
                      key={chip.id}
                      onClick={() => setQueueFilter(chip.id)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                        selected
                          ? 'bg-white text-[#05070c]'
                          : 'bg-white/10 text-slate-200 hover:bg-white/15'
                      }`}
                    >
                      {chip.label}
                    </button>
                  );
                })}
              </div>

              {/* Queue List */}
              <div className="flex-1 overflow-y-auto pr-1 space-y-1">
                {filteredQueue.map((track, idx) => {
                  const active = track.id === currentTrack.id;
                  return (
                    <div
                      key={`np-q-${track.id}-${idx}`}
                      onClick={() => onPlayTrack(track)}
                      className={`group flex items-center gap-3 p-2 rounded-xl cursor-pointer transition-colors ${
                        active
                          ? 'bg-white/12 border border-cyan-400/25'
                          : 'hover:bg-white/5 border border-transparent'
                      }`}
                    >
                      <div className="relative w-11 h-11 rounded-lg overflow-hidden bg-slate-900 shrink-0 border border-white/10">
                        <img
                          src={track.coverUrl}
                          alt={track.title}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover"
                          onError={(e) => {
                            (e.target as HTMLImageElement).src = COVER_FALLBACK_SVG;
                          }}
                        />
                        <div
                          className={`absolute inset-0 bg-black/55 flex items-center justify-center transition-opacity ${
                            active ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'
                          }`}
                        >
                          {active && isPlaying ? (
                            <Pause className="w-4 h-4 text-[#0becd5] fill-[#0becd5]" />
                          ) : (
                            <Play className="w-4 h-4 text-white fill-white ml-0.5" />
                          )}
                        </div>
                      </div>

                      <div className="min-w-0 flex-1">
                        <div
                          className={`text-sm font-semibold truncate ${
                            active ? 'text-[#0becd5]' : 'text-white'
                          }`}
                        >
                          {track.title}
                        </div>
                        <div className="flex items-center gap-1.5 text-xs text-slate-400 truncate mt-0.5">
                          {track.isExplicit && (
                            <span className="inline-flex items-center justify-center w-3.5 h-3.5 rounded-[3px] bg-slate-600/80 text-[9px] font-bold text-slate-100 shrink-0">
                              E
                            </span>
                          )}
                          <span className="truncate">{track.artist}</span>
                        </div>
                      </div>

                      <span className="text-xs font-mono tabular-nums text-slate-400 shrink-0 pr-1">
                        {formatDuration(track.duration)}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Tab Panel: LETRA (Karaoke sincronizado en tiempo real) */}
          {activeTab === 'lyrics' && (
            <div className="flex-1 flex flex-col min-h-0 pt-3">
              {!lyricsLoading && lines.length > 0 && (
                <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-white/5 shrink-0">
                  <span className="text-[11px] text-[#0becd5] font-medium">
                    {isExactSync ? 'Sincronía LRC' : 'Karaoke Auto'}
                  </span>
                  <div className="flex items-center gap-1.5">
                    <div className="flex items-center gap-1 rounded-lg bg-white/5 border border-white/10 px-1 py-0.5">
                      <button
                        onClick={() => setSyncOffset((o) => Math.round((o - 0.5) * 10) / 10)}
                        title="Retrasar letra 0.5s"
                        className="p-1 text-slate-400 hover:text-[#0becd5] cursor-pointer"
                      >
                        <Minus className="w-3 h-3" />
                      </button>
                      <button
                        onClick={() => setSyncOffset(0)}
                        title="Restablecer ajuste"
                        className="px-1 font-mono text-[11px] tabular-nums text-slate-300 hover:text-[#0becd5] cursor-pointer"
                      >
                        {syncOffset > 0 ? `+${syncOffset.toFixed(1)}s` : `${syncOffset.toFixed(1)}s`}
                      </button>
                      <button
                        onClick={() => setSyncOffset((o) => Math.round((o + 0.5) * 10) / 10)}
                        title="Adelantar letra 0.5s"
                        className="p-1 text-slate-400 hover:text-[#0becd5] cursor-pointer"
                      >
                        <Plus className="w-3 h-3" />
                      </button>
                    </div>

                    <button
                      onClick={() => {
                        const next = !autoScroll;
                        setAutoScroll(next);
                        if (next) {
                          setUserScrolledAway(false);
                          if (activeLineIndex >= 0) scrollToActiveLine(activeLineIndex);
                        }
                      }}
                      title="Auto-scroll"
                      className={`p-1.5 rounded-lg border transition-colors cursor-pointer ${
                        autoScroll && !userScrolledAway
                          ? 'bg-cyan-500/20 text-[#0becd5] border-cyan-500/35'
                          : 'bg-white/5 text-slate-400 border-white/10 hover:text-white'
                      }`}
                    >
                      <LocateFixed className="w-3.5 h-3.5" />
                    </button>

                    <button
                      onClick={handleCopyLyrics}
                      title="Copiar letra"
                      className="p-1.5 rounded-lg bg-white/5 border border-white/10 text-slate-400 hover:text-white transition-colors cursor-pointer"
                    >
                      {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                    </button>
                  </div>
                </div>
              )}

              <div
                ref={lyricsScrollRef}
                onWheel={() => {
                  if (!isProgrammaticScrollRef.current && autoScroll) setUserScrolledAway(true);
                }}
                onTouchMove={() => {
                  if (!isProgrammaticScrollRef.current && autoScroll) setUserScrolledAway(true);
                }}
                className="relative flex-1 overflow-y-auto py-5 pr-1 scroll-smooth"
              >
                {lyricsLoading && (
                  <div className="py-16 flex flex-col items-center justify-center gap-3">
                    <RefreshCw className="w-7 h-7 text-[#0becd5] animate-spin" />
                    <p className="text-xs text-slate-300">Cargando letra...</p>
                  </div>
                )}

                {!lyricsLoading && lyricsError && (
                  <div className="py-16 text-center space-y-3 px-4">
                    <p className="text-sm text-slate-300">{lyricsError}</p>
                    <button
                      onClick={() => currentTrack && loadLyricsForTrack(currentTrack)}
                      className="px-4 py-2 text-xs font-semibold text-[#05070c] bg-gradient-to-r from-[#1bc4bc] to-[#0becd5] rounded-xl cursor-pointer"
                    >
                      Reintentar
                    </button>
                  </div>
                )}

                {!lyricsLoading && lines.length > 0 && (
                  <div className="space-y-2 pb-10">
                    {lines.map((line, idx) => {
                      const active = idx === activeLineIndex;
                      const past = activeLineIndex >= 0 && idx < activeLineIndex;
                      const words = line.text.split(/(\s+)/);
                      const totalChars = Math.max(1, line.text.replace(/\s+/g, '').length);
                      let charCursor = 0;

                      return (
                        <button
                          key={line.id}
                          ref={(el) => {
                            if (el) lineRefs.current.set(idx, el);
                            else lineRefs.current.delete(idx);
                          }}
                          type="button"
                          onClick={() => handleLineClick(line)}
                          className={`w-full text-left px-3 py-2 rounded-xl transition-all duration-200 cursor-pointer flex items-baseline gap-3 ${
                            line.isSectionHeader
                              ? 'text-[11px] uppercase tracking-widest font-bold text-slate-500 mt-3'
                              : active
                              ? 'bg-cyan-500/12 border border-cyan-400/30 shadow-md'
                              : past
                              ? 'text-slate-500/80 hover:text-slate-300 hover:bg-white/5 border border-transparent'
                              : 'text-slate-300/85 hover:text-white hover:bg-white/5 border border-transparent'
                          }`}
                        >
                          {!line.isSectionHeader && (
                            <span className="text-[10px] font-mono tabular-nums text-slate-500 shrink-0 w-9">
                              {formatTime(line.time)}
                            </span>
                          )}
                          {line.isSectionHeader ? (
                            <span>{line.text}</span>
                          ) : active ? (
                            <span className="text-base sm:text-lg font-bold leading-snug">
                              {words.map((token, wIdx) => {
                                if (/^\s+$/.test(token)) return <span key={wIdx}>{token}</span>;
                                const wordStart = charCursor / totalChars;
                                charCursor += token.length;
                                const wordEnd = charCursor / totalChars;
                                const wordMid = (wordStart + wordEnd) / 2;
                                const isSung = activeProgressPct >= wordEnd;
                                const isCurrentWord =
                                  activeProgressPct >= wordStart && activeProgressPct < wordEnd;

                                return (
                                  <span
                                    key={wIdx}
                                    className={
                                      isSung
                                        ? 'text-[#0becd5]'
                                        : isCurrentWord
                                        ? activeProgressPct >= wordMid
                                          ? 'text-[#0becd5]'
                                          : 'text-white'
                                        : 'text-slate-200/70'
                                    }
                                  >
                                    {token}
                                  </span>
                                );
                              })}
                            </span>
                          ) : (
                            <span className="text-sm sm:text-base font-medium leading-snug">
                              {line.text}
                            </span>
                          )}
                        </button>
                      );
                    })}
                    {lyricsSource && (
                      <div className="pt-4 px-3 text-[11px] text-slate-500">
                        Fuente: {lyricsSource}
                      </div>
                    )}
                  </div>
                )}

                {userScrolledAway && lines.length > 0 && activeLineIndex >= 0 && (
                  <div className="sticky bottom-2 flex justify-center pointer-events-none">
                    <button
                      onClick={handleRecenter}
                      className="pointer-events-auto px-3.5 py-1.5 rounded-full bg-[#0becd5] text-[#05070c] text-xs font-bold shadow-lg flex items-center gap-1.5 cursor-pointer"
                    >
                      <LocateFixed className="w-3.5 h-3.5" />
                      <span>Ir a la línea actual</span>
                    </button>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Tab Panel: SIMILARES */}
          {activeTab === 'similar' && (
            <div className="flex-1 flex flex-col min-h-0 pt-4">
              <div className="flex items-center gap-2 text-xs text-slate-400 mb-3 shrink-0">
                <Radio className="w-4 h-4 text-[#0becd5]" />
                <span>
                  Ritmo y estilo similar ({currentTrack.genre || 'Música'}
                  {currentTrack.bpm ? ` · ~${currentTrack.bpm} BPM` : ''})
                </span>
              </div>

              {similarTracks.length === 0 ? (
                <div className="py-12 text-center text-sm text-slate-400">
                  No hay canciones similares disponibles por ahora.
                </div>
              ) : (
                <div className="flex-1 overflow-y-auto pr-1 space-y-1">
                  {similarTracks.map((track, idx) => {
                    const active = track.id === currentTrack.id;
                    const fav = favorites.includes(track.id);
                    return (
                      <div
                        key={`np-sim-${track.id}-${idx}`}
                        onClick={() => onPlayTrack(track)}
                        className={`group flex items-center gap-3 p-2 rounded-xl cursor-pointer transition-colors ${
                          active
                            ? 'bg-white/12 border border-cyan-400/25'
                            : 'hover:bg-white/5 border border-transparent'
                        }`}
                      >
                        <div className="relative w-11 h-11 rounded-lg overflow-hidden bg-slate-900 shrink-0 border border-white/10">
                          <img
                            src={track.coverUrl}
                            alt={track.title}
                            referrerPolicy="no-referrer"
                            className="w-full h-full object-cover"
                            onError={(e) => {
                              (e.target as HTMLImageElement).src = COVER_FALLBACK_SVG;
                            }}
                          />
                          <div
                            className={`absolute inset-0 bg-black/55 flex items-center justify-center transition-opacity ${
                              active ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'
                            }`}
                          >
                            {active && isPlaying ? (
                              <Pause className="w-4 h-4 text-[#0becd5] fill-[#0becd5]" />
                            ) : (
                              <Play className="w-4 h-4 text-white fill-white ml-0.5" />
                            )}
                          </div>
                        </div>

                        <div className="min-w-0 flex-1">
                          <div
                            className={`text-sm font-semibold truncate ${
                              active ? 'text-[#0becd5]' : 'text-white'
                            }`}
                          >
                            {track.title}
                          </div>
                          <div className="text-xs text-slate-400 truncate mt-0.5">
                            {track.artist}
                            {track.genre ? ` · ${track.genre}` : ''}
                          </div>
                        </div>

                        <span className="text-xs font-mono tabular-nums text-slate-400 shrink-0">
                          {formatDuration(track.duration)}
                        </span>

                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            onToggleFavorite(track);
                          }}
                          title={fav ? 'Quitar de favoritos' : 'Añadir a favoritos'}
                          className={`p-1.5 rounded-lg transition-colors cursor-pointer shrink-0 ${
                            fav ? 'text-[#0becd5]' : 'text-slate-500 hover:text-white'
                          }`}
                        >
                          <Heart className={`w-4 h-4 ${fav ? 'fill-[#0becd5]' : ''}`} />
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
