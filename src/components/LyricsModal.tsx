import React, { useEffect, useState, useMemo, useRef, useCallback } from 'react';
import {
  X,
  Mic2,
  RefreshCw,
  Copy,
  Check,
  Play,
  Pause,
  LocateFixed,
  Minus,
  Plus,
} from 'lucide-react';
import { Track, LyricLine } from '../types/music';
import { fetchLyrics, parseLyricsToTimedLines } from '../services/lyricsService';

interface LyricsModalProps {
  track: Track | null;
  isOpen: boolean;
  onClose: () => void;
  isPlaying: boolean;
  onPlayPause: () => void;
  playbackTime: number;
  playbackDuration: number;
  audioElement: HTMLAudioElement | null;
  onSeek: (time: number) => void;
}

function formatTime(seconds: number): string {
  if (isNaN(seconds) || seconds < 0) return '0:00';
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
}

export const LyricsModal: React.FC<LyricsModalProps> = ({
  track,
  isOpen,
  onClose,
  isPlaying,
  onPlayPause,
  playbackTime,
  playbackDuration,
  audioElement,
  onSeek,
}) => {
  const [plainLyrics, setPlainLyrics] = useState<string>('');
  const [syncedLyrics, setSyncedLyrics] = useState<string | undefined>(undefined);
  const [lyricsSource, setLyricsSource] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState<boolean>(false);
  const [fontSize, setFontSize] = useState<'sm' | 'base' | 'lg'>('base');

  // Real-time karaoke state
  const [liveTime, setLiveTime] = useState<number>(playbackTime);
  const [syncOffset, setSyncOffset] = useState<number>(0);
  const [autoScroll, setAutoScroll] = useState<boolean>(true);
  const [userScrolledAway, setUserScrolledAway] = useState<boolean>(false);

  const scrollContainerRef = useRef<HTMLDivElement | null>(null);
  const lineRefs = useRef<Map<number, HTMLButtonElement>>(new Map());
  const isProgrammaticScrollRef = useRef<boolean>(false);
  const lastPlaybackSnapshotRef = useRef<{ time: number; perf: number }>({
    time: playbackTime,
    perf: performance.now(),
  });

  // Update snapshot whenever parent playbackTime changes (e.g. YouTube poll or manual seek)
  const isHtmlAudioActive = Boolean(audioElement && audioElement.getAttribute('src'));

  useEffect(() => {
    lastPlaybackSnapshotRef.current = {
      time: playbackTime,
      perf: performance.now(),
    };
    if (!isPlaying || !isHtmlAudioActive) {
      setLiveTime(playbackTime);
    }
  }, [playbackTime, isPlaying, isHtmlAudioActive]);

  // Reset offset & fetch lyrics when track or modal open changes
  const loadTrackLyrics = useCallback(() => {
    if (!track) return;
    let isMounted = true;
    setLoading(true);
    setError(null);
    setPlainLyrics('');
    setSyncedLyrics(undefined);
    setLyricsSource('');

    fetchLyrics(track.artist, track.title).then((res) => {
      if (!isMounted) return;
      setLoading(false);
      if (res.lyrics || res.syncedLyrics) {
        setPlainLyrics(res.lyrics || '');
        setSyncedLyrics(res.syncedLyrics);
        setLyricsSource(res.source || 'lyrics.ovh');
      } else {
        setError(res.error || 'No se encontró la letra de esta canción.');
      }
    });

    return () => {
      isMounted = false;
    };
  }, [track]);

  useEffect(() => {
    if (!isOpen || !track) return;
    setSyncOffset(0);
    setAutoScroll(true);
    setUserScrolledAway(false);
    return loadTrackLyrics();
  }, [isOpen, track?.id, loadTrackLyrics]);

  // Close on Escape key
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  // 60fps real-time synchronization loop
  useEffect(() => {
    if (!isOpen) return;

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
        // Smooth interpolation between YouTube 300ms polls
        const elapsed = (performance.now() - lastPlaybackSnapshotRef.current.perf) / 1000;
        const interpolated = lastPlaybackSnapshotRef.current.time + Math.min(elapsed, 0.5);
        setLiveTime(interpolated);
      }
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [isOpen, isPlaying, audioElement, isHtmlAudioActive, playbackTime]);

  const effectiveDuration = useMemo(() => {
    if (isHtmlAudioActive && audioElement && !isNaN(audioElement.duration) && audioElement.duration > 0) {
      return audioElement.duration;
    }
    if (playbackDuration > 0) return playbackDuration;
    return track?.duration || 180;
  }, [audioElement, isHtmlAudioActive, playbackDuration, track?.duration]);

  const { lines, isExactSync } = useMemo(() => {
    if (!plainLyrics && !syncedLyrics) {
      return { lines: [] as LyricLine[], isExactSync: false };
    }
    return parseLyricsToTimedLines(plainLyrics, syncedLyrics, effectiveDuration);
  }, [plainLyrics, syncedLyrics, effectiveDuration]);

  const adjustedTime = Math.max(0, liveTime + syncOffset);

  // Determine currently active lyric line index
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
    const container = scrollContainerRef.current;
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

  // Auto-scroll when active line changes
  useEffect(() => {
    if (!isOpen || !autoScroll || userScrolledAway || activeLineIndex < 0) return;
    scrollToActiveLine(activeLineIndex);
  }, [isOpen, autoScroll, userScrolledAway, activeLineIndex, scrollToActiveLine]);

  if (!isOpen || !track) return null;

  const handleUserScrollIntent = () => {
    if (!isProgrammaticScrollRef.current && autoScroll) {
      setUserScrolledAway(true);
    }
  };

  const handleRecenter = () => {
    setUserScrolledAway(false);
    setAutoScroll(true);
    if (activeLineIndex >= 0) {
      scrollToActiveLine(activeLineIndex);
    }
  };

  const handleLineClick = (line: LyricLine) => {
    const target = Math.max(0, line.time - syncOffset);
    setLiveTime(target);
    onSeek(target);
    setUserScrolledAway(false);
    if (!isPlaying) {
      onPlayPause();
    }
  };

  const handleCopy = () => {
    const textToCopy = plainLyrics || lines.map((l) => l.text).join('\n');
    if (!textToCopy) return;
    navigator.clipboard.writeText(textToCopy);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const fontSizeClasses = {
    sm: 'text-sm sm:text-base leading-relaxed',
    base: 'text-base sm:text-xl leading-relaxed',
    lg: 'text-lg sm:text-2xl leading-relaxed',
  };

  const activeProgressPct = (() => {
    if (activeLineIndex < 0 || !lines[activeLineIndex]) return 0;
    const line = lines[activeLineIndex];
    const span = Math.max(0.4, line.endTime - line.time);
    return Math.min(1, Math.max(0, (adjustedTime - line.time) / span));
  })();

  const trackProgressPct = effectiveDuration > 0 ? Math.min(100, Math.max(0, (liveTime / effectiveDuration) * 100)) : 0;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-200"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-2xl max-h-[88vh] flex flex-col rounded-3xl glass-panel border border-cyan-500/30 shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-5 sm:px-6 py-4 border-b border-cyan-500/20 bg-slate-950/70">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-11 h-11 rounded-xl overflow-hidden shrink-0 border border-cyan-500/30 shadow-md">
              <img
                src={track.coverUrl}
                alt={track.title}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="min-w-0">
              <h3 className="text-sm sm:text-base font-bold text-white truncate flex items-center gap-2">
                <Mic2 className="w-4 h-4 text-[#0becd5] shrink-0" />
                <span className="truncate">{track.title}</span>
              </h3>
              <div className="flex items-center gap-1.5 text-xs text-slate-400 truncate mt-0.5">
                <span className="truncate">{track.artist}</span>
                {lines.length > 0 && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="text-[#0becd5] shrink-0">
                      {isExactSync ? 'Karaoke LRC' : 'Karaoke Auto'}
                    </span>
                  </>
                )}
              </div>
            </div>
          </div>

          {/* Action buttons in header */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <div className="hidden sm:flex items-center p-1 rounded-lg glass-input text-xs">
              <button
                onClick={() => setFontSize('sm')}
                className={`px-2 py-1 rounded cursor-pointer ${fontSize === 'sm' ? 'bg-[#1bc4bc] text-slate-950 font-bold' : 'text-slate-400 hover:text-white'}`}
              >
                A-
              </button>
              <button
                onClick={() => setFontSize('base')}
                className={`px-2 py-1 rounded cursor-pointer ${fontSize === 'base' ? 'bg-[#1bc4bc] text-slate-950 font-bold' : 'text-slate-400 hover:text-white'}`}
              >
                A
              </button>
              <button
                onClick={() => setFontSize('lg')}
                className={`px-2 py-1 rounded cursor-pointer ${fontSize === 'lg' ? 'bg-[#1bc4bc] text-slate-950 font-bold' : 'text-slate-400 hover:text-white'}`}
              >
                A+
              </button>
            </div>

            {lines.length > 0 && (
              <button
                onClick={handleCopy}
                title="Copiar letra"
                className="p-2 rounded-xl text-slate-400 hover:text-white glass-input transition-colors cursor-pointer min-h-[40px] min-w-[40px] flex items-center justify-center"
              >
                {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
              </button>
            )}

            <button
              onClick={onClose}
              aria-label="Cerrar ventana de letras"
              className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-white/10 transition-colors cursor-pointer min-h-[40px] min-w-[40px] flex items-center justify-center"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Karaoke Sync Sub-toolbar */}
        {!loading && lines.length > 0 && (
          <div className="flex flex-wrap items-center justify-between gap-2 px-5 sm:px-6 py-2.5 border-b border-white/5 bg-slate-950/45 text-xs">
            <span className="text-[11px] text-slate-400">
              Toca cualquier verso para saltar a ese momento
            </span>

            <div className="flex items-center gap-2 ml-auto">
              {/* Timing Offset Adjustment */}
              <div className="flex items-center gap-1 rounded-lg glass-input px-1.5 py-0.5">
                <button
                  onClick={() => setSyncOffset((o) => Math.round((o - 0.5) * 10) / 10)}
                  title="Retrasar letra 0.5s"
                  className="p-1 text-slate-400 hover:text-[#0becd5] cursor-pointer"
                >
                  <Minus className="w-3 h-3" />
                </button>
                <button
                  onClick={() => setSyncOffset(0)}
                  title="Restablecer ajuste de tiempo"
                  className="px-1.5 font-mono text-[11px] tabular-nums text-slate-300 hover:text-[#0becd5] cursor-pointer"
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

              {/* Auto-scroll toggle */}
              <button
                onClick={() => {
                  const next = !autoScroll;
                  setAutoScroll(next);
                  if (next) {
                    setUserScrolledAway(false);
                    if (activeLineIndex >= 0) scrollToActiveLine(activeLineIndex);
                  }
                }}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-medium transition-colors cursor-pointer flex items-center gap-1.5 ${
                  autoScroll && !userScrolledAway
                    ? 'bg-cyan-500/20 text-[#0becd5] border border-cyan-500/35'
                    : 'glass-input text-slate-400 hover:text-white'
                }`}
              >
                <LocateFixed className="w-3 h-3" />
                <span>Auto-scroll</span>
              </button>
            </div>
          </div>
        )}

        {/* Content Body */}
        <div
          ref={scrollContainerRef}
          onWheel={handleUserScrollIntent}
          onTouchMove={handleUserScrollIntent}
          className="relative flex-1 overflow-y-auto px-5 sm:px-8 py-8 scroll-smooth"
        >
          {loading && (
            <div className="py-20 flex flex-col items-center justify-center gap-3">
              <RefreshCw className="w-8 h-8 text-[#0becd5] animate-spin" />
              <p className="text-sm text-slate-300">Cargando y sincronizando letra...</p>
            </div>
          )}

          {!loading && error && (
            <div className="py-16 max-w-md mx-auto text-center space-y-4">
              <p className="text-sm text-slate-300 leading-relaxed">{error}</p>
              <button
                onClick={loadTrackLyrics}
                className="px-4 py-2 text-xs font-semibold text-[#05070c] bg-gradient-to-r from-[#1bc4bc] to-[#0becd5] rounded-xl hover:brightness-110 active:scale-95 transition-all cursor-pointer shadow-md shadow-cyan-500/20"
              >
                Reintentar búsqueda
              </button>
            </div>
          )}

          {!loading && lines.length > 0 && (
            <div className="flex flex-col items-center space-y-2.5 py-8">
              {lines.map((line, index) => {
                const isActive = index === activeLineIndex;
                const isPast = activeLineIndex >= 0 && index < activeLineIndex;

                // Split active line into words for smooth real-time karaoke sweep
                const words = line.text.split(/(\s+)/);
                const totalChars = Math.max(1, line.text.replace(/\s+/g, '').length);
                let charCursor = 0;

                return (
                  <button
                    key={line.id}
                    ref={(el) => {
                      if (el) lineRefs.current.set(index, el);
                      else lineRefs.current.delete(index);
                    }}
                    type="button"
                    onClick={() => handleLineClick(line)}
                    className={`group relative w-full max-w-xl text-center px-4 sm:px-6 py-2.5 rounded-2xl transition-all duration-200 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 ${
                      line.isSectionHeader
                        ? isActive
                          ? 'bg-cyan-500/10 border border-cyan-500/30 text-[#0becd5] text-xs uppercase tracking-widest font-bold my-2'
                          : 'text-slate-500 text-xs uppercase tracking-widest font-semibold hover:text-slate-300 my-1'
                        : isActive
                        ? 'bg-cyan-500/12 border border-cyan-400/35 shadow-lg shadow-cyan-950/40 scale-[1.03] my-2'
                        : isPast
                        ? 'text-slate-500/75 hover:text-slate-300 hover:bg-white/5 border border-transparent'
                        : 'text-slate-400/85 hover:text-slate-100 hover:bg-white/5 border border-transparent'
                    }`}
                  >
                    {/* Timestamp hint on hover */}
                    <span className="hidden sm:inline-block absolute left-3 top-1/2 -translate-y-1/2 text-[10px] font-mono tabular-nums text-cyan-400/75 opacity-0 group-hover:opacity-100 transition-opacity">
                      {formatTime(line.time)}
                    </span>

                    {line.isSectionHeader ? (
                      <span>{line.text}</span>
                    ) : isActive ? (
                      <div className={`${fontSizeClasses[fontSize]} font-bold tracking-wide px-2`}>
                        {words.map((token, wIdx) => {
                          if (/^\s+$/.test(token)) {
                            return <span key={wIdx}>{token}</span>;
                          }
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
                              className={`transition-colors duration-100 ${
                                isSung
                                  ? 'text-[#0becd5] drop-shadow-[0_0_8px_rgba(11,236,213,0.45)]'
                                  : isCurrentWord
                                  ? activeProgressPct >= wordMid
                                    ? 'text-[#0becd5] drop-shadow-[0_0_10px_rgba(11,236,213,0.65)]'
                                    : 'text-white drop-shadow-[0_0_8px_rgba(255,255,255,0.45)]'
                                  : 'text-slate-200/70'
                              }`}
                            >
                              {token}
                            </span>
                          );
                        })}
                        {/* Real-time progress underline for active line */}
                        <div className="mt-2 mx-auto w-40 h-0.5 bg-white/10 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-gradient-to-r from-[#1bc4bc] to-[#0becd5] rounded-full transition-[width] duration-75"
                            style={{ width: `${Math.round(activeProgressPct * 100)}%` }}
                          />
                        </div>
                      </div>
                    ) : (
                      <div className={`${fontSizeClasses[fontSize]} font-medium tracking-wide px-2`}>
                        {line.text}
                      </div>
                    )}
                  </button>
                );
              })}
            </div>
          )}

          {/* Re-center floating button when user manually scrolled */}
          {userScrolledAway && lines.length > 0 && activeLineIndex >= 0 && (
            <div className="sticky bottom-3 flex justify-center pointer-events-none">
              <button
                onClick={handleRecenter}
                className="pointer-events-auto px-4 py-2 rounded-full bg-gradient-to-r from-[#1bc4bc] to-[#0becd5] text-[#05070c] text-xs font-bold shadow-xl shadow-cyan-500/35 hover:brightness-110 active:scale-95 transition-all flex items-center gap-1.5 cursor-pointer"
              >
                <LocateFixed className="w-3.5 h-3.5" />
                <span>Volver a la línea actual</span>
              </button>
            </div>
          )}
        </div>

        {/* Footer with Mini Synced Playback Controls */}
        <div className="px-5 sm:px-6 py-3 border-t border-cyan-500/15 bg-slate-950/75 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 flex-1 min-w-0">
            <button
              onClick={onPlayPause}
              title={isPlaying ? 'Pausar' : 'Reproducir'}
              className="w-10 h-10 rounded-full bg-gradient-to-r from-[#1bc4bc] to-[#0becd5] text-[#05070c] flex items-center justify-center shadow-md shadow-cyan-500/30 hover:scale-105 active:scale-95 transition-transform shrink-0 cursor-pointer"
            >
              {isPlaying ? (
                <Pause className="w-4 h-4 fill-current" />
              ) : (
                <Play className="w-4 h-4 fill-current ml-0.5" />
              )}
            </button>

            <span className="text-[11px] font-mono tabular-nums text-slate-300 shrink-0">
              {formatTime(liveTime)}
            </span>

            <div className="flex-1 h-1.5 bg-white/10 rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-[#1bc4bc] to-[#0becd5] rounded-full transition-[width] duration-100"
                style={{ width: `${trackProgressPct}%` }}
              />
            </div>

            <span className="text-[11px] font-mono tabular-nums text-slate-400 shrink-0">
              {formatTime(effectiveDuration)}
            </span>
          </div>

          <span className="hidden md:inline text-[11px] text-slate-500 shrink-0">
            Fuente: {lyricsSource || 'lyrics.ovh'}
          </span>
        </div>
      </div>
    </div>
  );
};
