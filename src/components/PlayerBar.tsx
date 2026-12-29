import React, { useEffect, useRef, useState } from 'react';
import {
  Play,
  Pause,
  SkipBack,
  SkipForward,
  Volume2,
  VolumeX,
  Volume1,
  Shuffle,
  Repeat,
  Repeat1,
  Heart,
  FileText,
  Loader2,
  ChevronUp,
  ChevronDown,
} from 'lucide-react';
import { Track } from '../types/music';
import { resolveRealAudioFallback } from '../services/youtubeService';

interface PlayerBarProps {
  currentTrack: Track | null;
  isPlaying: boolean;
  onPlayPause: () => void;
  onNext: () => void;
  onPrev: () => void;
  isShuffle: boolean;
  onToggleShuffle: () => void;
  repeatMode: 'off' | 'all' | 'one';
  onToggleRepeat: () => void;
  isFavorite: boolean;
  onToggleFavorite: (track: Track) => void;
  onOpenLyrics: () => void;
  isExpanded: boolean;
  onToggleExpand: () => void;
  onPlaybackError?: (message: string) => void;
  onPlaybackStateSync?: (playing: boolean) => void;
  onTimeSync?: (currentTime: number, duration: number) => void;
  onAudioElement?: (audio: HTMLAudioElement | null) => void;
  seekRequest?: { time: number; seq: number } | null;
}

function formatTime(seconds: number): string {
  if (isNaN(seconds) || seconds < 0) return '0:00';
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
}

export const PlayerBar: React.FC<PlayerBarProps> = ({
  currentTrack,
  isPlaying,
  onPlayPause,
  onNext,
  onPrev,
  isShuffle,
  onToggleShuffle,
  repeatMode,
  onToggleRepeat,
  isFavorite,
  onToggleFavorite,
  onOpenLyrics,
  isExpanded,
  onToggleExpand,
  onPlaybackError,
  onPlaybackStateSync,
  onTimeSync,
  onAudioElement,
  seekRequest,
}) => {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const ytPlayerRef = useRef<any>(null);
  const ytPlayerReadyRef = useRef<boolean>(false);
  const loadedTrackKeyRef = useRef<string | null>(null);
  const triedYtIdsRef = useRef<Set<string>>(new Set());
  const pendingYtLoadRef = useRef<{ videoId: string; shouldPlay: boolean } | null>(null);

  // Refs to avoid stale closures inside YouTube callbacks
  const repeatModeRef = useRef(repeatMode);
  const onNextRef = useRef(onNext);
  const onPlaybackErrorRef = useRef(onPlaybackError);
  const onPlaybackStateSyncRef = useRef(onPlaybackStateSync);
  const currentTrackRef = useRef(currentTrack);
  const isPlayingRef = useRef(isPlaying);
  const volumeRef = useRef(0.85);
  const isMutedRef = useRef(false);

  const [currentTime, setCurrentTime] = useState<number>(0);
  const [duration, setDuration] = useState<number>(0);
  const [volume, setVolume] = useState<number>(0.85);
  const [isMuted, setIsMuted] = useState<boolean>(false);
  const [isSeeking, setIsSeeking] = useState<boolean>(false);
  const [isBuffering, setIsBuffering] = useState<boolean>(false);
  const [ytApiLoaded, setYtApiLoaded] = useState<boolean>(false);
  const [engineMode, setEngineMode] = useState<'youtube' | 'html5'>('html5');
  const engineModeRef = useRef<'youtube' | 'html5'>('html5');

  useEffect(() => {
    repeatModeRef.current = repeatMode;
  }, [repeatMode]);

  useEffect(() => {
    onNextRef.current = onNext;
  }, [onNext]);

  useEffect(() => {
    onPlaybackErrorRef.current = onPlaybackError;
  }, [onPlaybackError]);

  useEffect(() => {
    onPlaybackStateSyncRef.current = onPlaybackStateSync;
  }, [onPlaybackStateSync]);

  useEffect(() => {
    currentTrackRef.current = currentTrack;
  }, [currentTrack]);

  useEffect(() => {
    isPlayingRef.current = isPlaying;
  }, [isPlaying]);

  useEffect(() => {
    volumeRef.current = volume;
    isMutedRef.current = isMuted;
  }, [volume, isMuted]);

  const onTimeSyncRef = useRef(onTimeSync);
  useEffect(() => {
    onTimeSyncRef.current = onTimeSync;
  }, [onTimeSync]);

  // Expose audio element to parent for high-precision 60fps karaoke sync
  useEffect(() => {
    onAudioElement?.(audioRef.current);
    return () => onAudioElement?.(null);
  }, [onAudioElement]);

  // Handle external seek requests (e.g., clicking a lyric line in LyricsModal)
  useEffect(() => {
    if (!seekRequest || isNaN(seekRequest.time)) return;
    const targetTime = Math.max(0, seekRequest.time);
    setCurrentTime(targetTime);
    onTimeSyncRef.current?.(targetTime, duration);

    if (engineModeRef.current === 'youtube') {
      if (ytPlayerReadyRef.current && ytPlayerRef.current?.seekTo) {
        ytPlayerRef.current.seekTo(targetTime, true);
      }
    } else if (audioRef.current) {
      audioRef.current.currentTime = targetTime;
    }
  }, [seekRequest]);

  // Load YouTube Iframe API script once
  useEffect(() => {
    if ((window as any).YT && (window as any).YT.Player) {
      setYtApiLoaded(true);
      return;
    }

    const prevCallback = (window as any).onYouTubeIframeAPIReady;
    (window as any).onYouTubeIframeAPIReady = () => {
      if (typeof prevCallback === 'function') prevCallback();
      setYtApiLoaded(true);
    };

    if (!document.querySelector('script[src="https://www.youtube.com/iframe_api"]')) {
      const tag = document.createElement('script');
      tag.src = 'https://www.youtube.com/iframe_api';
      tag.async = true;
      document.head.appendChild(tag);
    }
  }, []);

  // Initialize YouTube player instance once API is ready
  useEffect(() => {
    if (!ytApiLoaded || ytPlayerRef.current) return;

    try {
      ytPlayerRef.current = new (window as any).YT.Player('cyanpulse-yt-embed', {
        height: '200',
        width: '200',
        playerVars: {
          autoplay: 0,
          controls: 0,
          disablekb: 1,
          fs: 0,
          modestbranding: 1,
          playsinline: 1,
          rel: 0,
          origin: window.location.origin,
        },
        events: {
          onReady: () => {
            ytPlayerReadyRef.current = true;
            if (ytPlayerRef.current?.setVolume) {
              ytPlayerRef.current.setVolume((isMutedRef.current ? 0 : volumeRef.current) * 100);
            }
            if (pendingYtLoadRef.current) {
              const { videoId, shouldPlay } = pendingYtLoadRef.current;
              pendingYtLoadRef.current = null;
              if (shouldPlay) {
                ytPlayerRef.current.loadVideoById(videoId);
              } else {
                ytPlayerRef.current.cueVideoById(videoId);
              }
            }
          },
          onStateChange: (event: any) => {
            if (engineModeRef.current !== 'youtube') return;
            // -1 = unstarted, 0 = ended, 1 = playing, 2 = paused, 3 = buffering, 5 = cued
            if (event.data === 3) {
              setIsBuffering(true);
            } else if (event.data === 1 || event.data === 2 || event.data === 0 || event.data === 5) {
              setIsBuffering(false);
            }
            if (event.data === 0) {
              if (repeatModeRef.current === 'one') {
                ytPlayerRef.current?.seekTo(0);
                ytPlayerRef.current?.playVideo();
              } else {
                onNextRef.current();
              }
            }
          },
          onError: async (event: any) => {
            const track = currentTrackRef.current;
            console.warn('YouTube player error code:', event?.data, 'para:', track?.title);

            if (!track) {
              setIsBuffering(false);
              return;
            }

            // 1. Intenta primero cualquier fuente alternativa completa de YouTube (ej. Lyric Video / Audio Oficial)
            const candidateIds = [
              ...(track.youtubeId ? [track.youtubeId] : []),
              ...(Array.isArray(track.altYoutubeIds) ? track.altYoutubeIds : []),
            ];
            const nextYtId = candidateIds.find((id) => id && !triedYtIdsRef.current.has(id));

            if (nextYtId && ytPlayerReadyRef.current && ytPlayerRef.current?.loadVideoById) {
              triedYtIdsRef.current.add(nextYtId);
              setIsBuffering(true);
              engineModeRef.current = 'youtube';
              setEngineMode('youtube');
              if (isPlayingRef.current) {
                ytPlayerRef.current.loadVideoById(nextYtId);
              } else {
                ytPlayerRef.current.cueVideoById(nextYtId);
              }
              return;
            }

            // 2. Solo si ninguna fuente completa de YouTube está disponible, usar respaldo de audio real (vista previa 30s)
            setIsBuffering(true);
            const fallbackUrl = await resolveRealAudioFallback(track);

            // Verifica que el usuario siga en la misma canción
            if (currentTrackRef.current?.id !== track.id) return;

            if (fallbackUrl && audioRef.current) {
              engineModeRef.current = 'html5';
              setEngineMode('html5');
              audioRef.current.src = fallbackUrl;
              audioRef.current.volume = isMutedRef.current ? 0 : volumeRef.current;
              audioRef.current.load();
              onPlaybackErrorRef.current?.(
                `YouTube restringió la reproducción completa de "${track.title}". Reproduciendo vista previa de 30s.`
              );
              if (isPlayingRef.current) {
                audioRef.current.play().catch(() => {
                  setIsBuffering(false);
                  onPlaybackStateSyncRef.current?.(false);
                });
              } else {
                setIsBuffering(false);
              }
              return;
            }

            setIsBuffering(false);
            onPlaybackErrorRef.current?.(
              `No se pudo reproducir "${track.title}" porque el propietario restringió la reproducción externa.`
            );
            onPlaybackStateSyncRef.current?.(false);
          },
        },
      });
    } catch (err) {
      console.warn('YouTube Iframe Player initialization error:', err);
    }
  }, [ytApiLoaded]);

  // Unified Track Loading & Play/Pause Synchronization
  useEffect(() => {
    const audio = audioRef.current;

    if (!currentTrack) {
      loadedTrackKeyRef.current = null;
      engineModeRef.current = 'html5';
      setEngineMode('html5');
      setCurrentTime(0);
      setDuration(0);
      setIsBuffering(false);
      if (audio) {
        audio.pause();
        audio.removeAttribute('src');
      }
      if (ytPlayerReadyRef.current && ytPlayerRef.current?.pauseVideo) {
        ytPlayerRef.current.pauseVideo();
      }
      return;
    }

    const prefersYoutube = currentTrack.source === 'youtube' && Boolean(currentTrack.youtubeId);
    const trackKey = `${currentTrack.id}::${prefersYoutube ? currentTrack.youtubeId : currentTrack.audioUrl || ''}`;
    const isNewTrack = loadedTrackKeyRef.current !== trackKey;

    if (isNewTrack) {
      loadedTrackKeyRef.current = trackKey;
      triedYtIdsRef.current = new Set(prefersYoutube && currentTrack.youtubeId ? [currentTrack.youtubeId] : []);
      const initialDuration = currentTrack.duration || 0;
      setCurrentTime(0);
      setDuration(initialDuration);
      onTimeSyncRef.current?.(0, initialDuration);

      if (prefersYoutube && currentTrack.youtubeId) {
        engineModeRef.current = 'youtube';
        setEngineMode('youtube');

        // Stop HTML5 audio cleanly
        if (audio) {
          audio.pause();
          audio.removeAttribute('src');
          audio.load();
        }

        if (ytPlayerReadyRef.current && ytPlayerRef.current?.loadVideoById) {
          if (isPlaying) {
            setIsBuffering(true);
            ytPlayerRef.current.loadVideoById(currentTrack.youtubeId);
          } else {
            setIsBuffering(false);
            ytPlayerRef.current.cueVideoById(currentTrack.youtubeId);
          }
        } else {
          pendingYtLoadRef.current = {
            videoId: currentTrack.youtubeId,
            shouldPlay: isPlaying,
          };
          if (isPlaying) setIsBuffering(true);
        }
      } else {
        engineModeRef.current = 'html5';
        setEngineMode('html5');

        // Pause YouTube if active
        if (ytPlayerReadyRef.current && ytPlayerRef.current?.pauseVideo) {
          ytPlayerRef.current.pauseVideo();
        }
        pendingYtLoadRef.current = null;

        if (audio) {
          if (!currentTrack.audioUrl) {
            setIsBuffering(false);
            if (isPlaying) {
              onPlaybackErrorRef.current?.(
                currentTrack.source === 'local'
                  ? 'Archivo local desconectado tras recargar. Vuelve a seleccionar tu carpeta de música para reproducirlo.'
                  : 'Esta pista no tiene una fuente de audio disponible.'
              );
              onPlaybackStateSyncRef.current?.(false);
            }
            return;
          }

          audio.src = currentTrack.audioUrl;
          audio.volume = isMuted ? 0 : volume;
          audio.load();

          if (isPlaying) {
            setIsBuffering(true);
            const playPromise = audio.play();
            if (playPromise !== undefined) {
              playPromise.catch((err) => {
                setIsBuffering(false);
                if (err?.name !== 'AbortError') {
                  console.warn('Error al iniciar reproducción:', err);
                  onPlaybackErrorRef.current?.(
                    'No se pudo iniciar el audio automáticamente. Pulsa Play nuevamente.'
                  );
                  onPlaybackStateSyncRef.current?.(false);
                }
              });
            }
          }
        }
      }
      return;
    }

    // Same track: only sync play/pause state according to active engine
    if (engineModeRef.current === 'youtube') {
      if (ytPlayerReadyRef.current && ytPlayerRef.current) {
        if (isPlaying) {
          ytPlayerRef.current.playVideo?.();
        } else {
          ytPlayerRef.current.pauseVideo?.();
          setIsBuffering(false);
        }
      } else if (pendingYtLoadRef.current) {
        pendingYtLoadRef.current.shouldPlay = isPlaying;
      }
    } else if (audio) {
      if (isPlaying) {
        if (audio.src) {
          const playPromise = audio.play();
          if (playPromise !== undefined) {
            playPromise.catch((err) => {
              setIsBuffering(false);
              if (err?.name !== 'AbortError') {
                console.warn('Error al reanudar audio:', err);
              }
            });
          }
        } else {
          onPlaybackErrorRef.current?.(
            'Archivo local no disponible. Vuelve a escanear tu carpeta de música.'
          );
          onPlaybackStateSyncRef.current?.(false);
        }
      } else {
        audio.pause();
        setIsBuffering(false);
      }
    }
  }, [currentTrack, isPlaying]);

  // Sync Volume
  useEffect(() => {
    const effectiveVol = isMuted ? 0 : volume;

    if (audioRef.current) {
      audioRef.current.volume = effectiveVol;
    }
    if (ytPlayerReadyRef.current && ytPlayerRef.current?.setVolume) {
      ytPlayerRef.current.setVolume(effectiveVol * 100);
      if (isMuted) {
        ytPlayerRef.current.mute?.();
      } else {
        ytPlayerRef.current.unMute?.();
      }
    }
  }, [volume, isMuted]);

  // Poll YouTube Current Time only while YouTube engine is active
  useEffect(() => {
    if (!currentTrack || engineMode !== 'youtube' || !isPlaying || isSeeking) return;

    const interval = setInterval(() => {
      if (ytPlayerReadyRef.current && ytPlayerRef.current?.getCurrentTime) {
        const time = ytPlayerRef.current.getCurrentTime();
        const dur = ytPlayerRef.current.getDuration();
        const nextDur = typeof dur === 'number' && dur > 0 ? dur : duration;
        if (typeof time === 'number' && !isNaN(time)) {
          setCurrentTime(time);
          onTimeSyncRef.current?.(time, nextDur);
        }
        if (typeof dur === 'number' && dur > 0) {
          setDuration(dur);
        }
      }
    }, 300);

    return () => clearInterval(interval);
  }, [currentTrack, engineMode, isPlaying, isSeeking, duration]);

  // HTML5 Audio Event Handlers
  const handleAudioTimeUpdate = () => {
    if (engineModeRef.current !== 'html5') return;
    if (!isSeeking && audioRef.current) {
      const t = audioRef.current.currentTime;
      const d = !isNaN(audioRef.current.duration) && audioRef.current.duration > 0
        ? audioRef.current.duration
        : duration;
      setCurrentTime(t);
      onTimeSyncRef.current?.(t, d);
    }
  };

  const handleAudioLoadedMetadata = () => {
    if (engineModeRef.current !== 'html5') return;
    if (audioRef.current && !isNaN(audioRef.current.duration) && audioRef.current.duration > 0) {
      setDuration(audioRef.current.duration);
      onTimeSyncRef.current?.(audioRef.current.currentTime, audioRef.current.duration);
    }
  };

  const handleAudioError = () => {
    setIsBuffering(false);
    const audio = audioRef.current;
    if (!audio || !audio.getAttribute('src')) return;

    console.warn('Error cargando flujo de audio:', audio.error);
    onPlaybackErrorRef.current?.(
      `No se pudo cargar el audio de "${currentTrackRef.current?.title || 'esta canción'}". Intenta con otra pista o revisa tu conexión.`
    );
    onPlaybackStateSyncRef.current?.(false);
  };

  const handleAudioEnded = () => {
    setIsBuffering(false);
    if (repeatMode === 'one') {
      if (audioRef.current) {
        audioRef.current.currentTime = 0;
        audioRef.current.play().catch(() => {});
      }
    } else {
      onNext();
    }
  };

  // Seek Handling
  const handleSeekChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newTime = parseFloat(e.target.value);
    setCurrentTime(newTime);
  };

  const handleSeekStart = () => {
    setIsSeeking(true);
  };

  const handleSeekEnd = (e: React.MouseEvent<HTMLInputElement> | React.TouchEvent<HTMLInputElement>) => {
    setIsSeeking(false);
    const target = e.currentTarget as HTMLInputElement;
    const newTime = parseFloat(target.value);
    onTimeSyncRef.current?.(newTime, duration);

    if (engineModeRef.current === 'youtube') {
      if (ytPlayerReadyRef.current && ytPlayerRef.current?.seekTo) {
        ytPlayerRef.current.seekTo(newTime, true);
      }
    } else {
      if (audioRef.current && !isNaN(newTime)) {
        audioRef.current.currentTime = newTime;
      }
    }
  };

  const handleToggleMute = () => {
    setIsMuted(!isMuted);
  };

  const progressPercent = duration > 0 ? (currentTime / duration) * 100 : 0;

  return (
    <>
      {/* Hidden audio element and offscreen 200x200 YouTube iframe container */}
      <audio
        ref={audioRef}
        preload="auto"
        onTimeUpdate={handleAudioTimeUpdate}
        onLoadedMetadata={handleAudioLoadedMetadata}
        onCanPlay={() => setIsBuffering(false)}
        onPlaying={() => setIsBuffering(false)}
        onWaiting={() => setIsBuffering(true)}
        onError={handleAudioError}
        onEnded={handleAudioEnded}
      />
      <div
        aria-hidden="true"
        className="fixed -left-[9999px] -top-[9999px] w-[200px] h-[200px] opacity-[0.01] pointer-events-none overflow-hidden"
      >
        <div id="cyanpulse-yt-embed" />
      </div>

      {/* Floating Glassmorphic Player Bar */}
      <div className="fixed bottom-0 left-0 right-0 z-40 glass-panel border-t border-cyan-500/25 px-4 sm:px-6 py-2.5 shadow-2xl backdrop-blur-2xl">
        {/* Responsive Seekbar Header on top */}
        <div className="max-w-7xl mx-auto flex items-center gap-3 mb-1">
          <span className="text-[11px] font-mono tabular-nums text-slate-400 w-10 text-right shrink-0">
            {formatTime(currentTime)}
          </span>

          <div className="relative flex-1 flex items-center group py-1">
            {/* Visual colored fill bar */}
            <div
              className="absolute left-0 top-1/2 -translate-y-1/2 h-1 bg-gradient-to-r from-[#1bc4bc] to-[#0becd5] rounded-full pointer-events-none group-hover:h-1.5 transition-all shadow-[0_0_8px_rgba(11,236,213,0.5)]"
              style={{ width: `${Math.min(100, Math.max(0, progressPercent))}%` }}
            />
            <input
              type="range"
              min={0}
              max={duration || 100}
              step={0.5}
              value={currentTime}
              onChange={handleSeekChange}
              onMouseDown={handleSeekStart}
              onMouseUp={handleSeekEnd}
              onTouchStart={handleSeekStart}
              onTouchEnd={handleSeekEnd}
              className="w-full relative z-10"
            />
          </div>

          <span className="text-[11px] font-mono tabular-nums text-slate-400 w-10 text-left shrink-0">
            {formatTime(duration)}
          </span>
        </div>

        {/* Player Controls Grid: 3 Balanced Zones (center cluster truly centered on desktop) */}
        <div className="max-w-7xl mx-auto flex sm:grid sm:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center justify-between gap-2 sm:gap-4">
          {/* Zone 1: Current Track Info & Quick Actions */}
          <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
            {currentTrack ? (
              <>
                <button
                  type="button"
                  onClick={onToggleExpand}
                  title={isExpanded ? 'Minimizar vista de canción' : 'Abrir vista de canción'}
                  className="flex items-center gap-2.5 sm:gap-3 min-w-0 text-left group cursor-pointer"
                >
                  <div className="relative w-11 h-11 sm:w-12 sm:h-12 rounded-xl overflow-hidden shrink-0 bg-slate-900 border border-cyan-500/30 shadow-md">
                    <img
                      src={currentTrack.coverUrl}
                      alt={currentTrack.title}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                      onError={(e) => {
                        (e.target as HTMLImageElement).src =
                          'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="100" height="100"><rect width="100%" height="100%" fill="%230b0f19"/><circle cx="50" cy="50" r="25" fill="%231bc4bc" opacity="0.45"/></svg>';
                      }}
                    />
                  </div>

                  <div className="min-w-0">
                    <div className="text-xs sm:text-sm font-semibold text-white truncate group-hover:text-[#0becd5] transition-colors">
                      {currentTrack.title}
                    </div>
                    <div className="text-[11px] text-slate-400 truncate">
                      {currentTrack.artist}
                    </div>
                  </div>
                </button>

                <button
                  onClick={() => onToggleFavorite(currentTrack)}
                  title={isFavorite ? 'Quitar de favoritos' : 'Añadir a favoritos'}
                  className={`hidden sm:flex p-2 rounded-lg transition-colors cursor-pointer min-h-[40px] min-w-[40px] items-center justify-center shrink-0 ${
                    isFavorite ? 'text-[#0becd5]' : 'text-slate-400 hover:text-white'
                  }`}
                >
                  <Heart className={`w-4 h-4 ${isFavorite ? 'fill-[#0becd5]' : ''}`} />
                </button>
              </>
            ) : (
              <div className="text-xs text-slate-500 italic truncate">
                Selecciona una canción para comenzar
              </div>
            )}
          </div>

          {/* Zone 2: Centered Playback Control Cluster */}
          <div className="flex items-center justify-center gap-1 sm:gap-3 shrink-0">
            <button
              onClick={onToggleShuffle}
              title={isShuffle ? 'Desactivar aleatorio' : 'Activar aleatorio'}
              className={`hidden sm:flex p-2 rounded-lg transition-colors cursor-pointer min-h-[44px] min-w-[44px] items-center justify-center ${
                isShuffle ? 'text-[#0becd5]' : 'text-slate-400 hover:text-white'
              }`}
            >
              <Shuffle className="w-4 h-4" />
            </button>

            <button
              onClick={onPrev}
              title="Canción anterior"
              disabled={!currentTrack}
              className="p-1.5 sm:p-2 text-slate-300 hover:text-white active:scale-95 transition-all cursor-pointer min-h-[40px] min-w-[40px] sm:min-h-[44px] sm:min-w-[44px] flex items-center justify-center disabled:opacity-40"
            >
              <SkipBack className="w-5 h-5 fill-current" />
            </button>

            {/* Main Play/Pause Button */}
            <button
              onClick={onPlayPause}
              disabled={!currentTrack}
              title={isPlaying ? 'Pausar' : 'Reproducir'}
              className="w-11 h-11 sm:w-12 sm:h-12 rounded-full bg-gradient-to-r from-[#1bc4bc] to-[#0becd5] text-[#05070c] flex items-center justify-center shadow-lg shadow-cyan-500/40 hover:scale-105 active:scale-95 transition-all cursor-pointer disabled:opacity-40"
            >
              {isBuffering ? (
                <Loader2 className="w-5 h-5 sm:w-6 sm:h-6 animate-spin" />
              ) : isPlaying ? (
                <Pause className="w-5 h-5 sm:w-6 sm:h-6 fill-current" />
              ) : (
                <Play className="w-5 h-5 sm:w-6 sm:h-6 fill-current ml-0.5" />
              )}
            </button>

            <button
              onClick={onNext}
              title="Siguiente canción"
              disabled={!currentTrack}
              className="p-1.5 sm:p-2 text-slate-300 hover:text-white active:scale-95 transition-all cursor-pointer min-h-[40px] min-w-[40px] sm:min-h-[44px] sm:min-w-[44px] flex items-center justify-center disabled:opacity-40"
            >
              <SkipForward className="w-5 h-5 fill-current" />
            </button>

            <button
              onClick={onToggleRepeat}
              title={`Repetición: ${repeatMode === 'off' ? 'Desactivada' : repeatMode === 'all' ? 'Toda la lista' : 'Canción actual'}`}
              className={`hidden sm:flex p-2 rounded-lg transition-colors cursor-pointer min-h-[44px] min-w-[44px] items-center justify-center ${
                repeatMode !== 'off' ? 'text-[#0becd5]' : 'text-slate-400 hover:text-white'
              }`}
            >
              {repeatMode === 'one' ? (
                <Repeat1 className="w-4 h-4" />
              ) : (
                <Repeat className="w-4 h-4" />
              )}
            </button>
          </div>

          {/* Zone 3: Lyrics, Volume & Expand Arrow */}
          <div className="flex items-center justify-end gap-1.5 sm:gap-3 shrink-0">
            {/* Lyrics Button */}
            <button
              onClick={onOpenLyrics}
              disabled={!currentTrack}
              title="Ver letra de la canción"
              className="hidden sm:flex p-2 sm:px-3 sm:py-2 rounded-xl glass-input text-xs font-medium text-slate-300 hover:text-[#0becd5] hover:border-cyan-500/40 transition-colors items-center gap-1.5 min-h-[44px] cursor-pointer disabled:opacity-40"
            >
              <FileText className="w-4 h-4 text-[#1bc4bc]" />
              <span className="hidden md:inline">Letra</span>
            </button>

            {/* Volume Control */}
            <div className="hidden lg:flex items-center gap-2 pl-1">
              <button
                onClick={handleToggleMute}
                title={isMuted ? 'Activar sonido' : 'Silenciar'}
                className="text-slate-400 hover:text-white transition-colors cursor-pointer"
              >
                {isMuted || volume === 0 ? (
                  <VolumeX className="w-4 h-4 text-red-400" />
                ) : volume < 0.5 ? (
                  <Volume1 className="w-4 h-4" />
                ) : (
                  <Volume2 className="w-4 h-4 text-[#1bc4bc]" />
                )}
              </button>
              <input
                type="range"
                min={0}
                max={1}
                step={0.02}
                value={isMuted ? 0 : volume}
                onChange={(e) => {
                  setVolume(parseFloat(e.target.value));
                  if (isMuted) setIsMuted(false);
                }}
                className="w-20 cursor-pointer"
              />
            </div>

            {/* Expand / Collapse Arrow Button */}
            <button
              onClick={onToggleExpand}
              disabled={!currentTrack}
              aria-label={isExpanded ? 'Cerrar vista de canción' : 'Abrir vista de canción'}
              title={isExpanded ? 'Minimizar canción' : 'Ver cola, letra y similares'}
              className={`p-2 rounded-xl transition-colors cursor-pointer min-h-[40px] min-w-[40px] sm:min-h-[44px] sm:min-w-[44px] flex items-center justify-center disabled:opacity-40 ${
                isExpanded
                  ? 'bg-cyan-500/20 text-[#0becd5] border border-cyan-400/40'
                  : 'glass-input text-slate-300 hover:text-[#0becd5] hover:border-cyan-500/40'
              }`}
            >
              {isExpanded ? (
                <ChevronDown className="w-5 h-5" />
              ) : (
                <ChevronUp className="w-5 h-5" />
              )}
            </button>
          </div>
        </div>
      </div>
    </>
  );
};
