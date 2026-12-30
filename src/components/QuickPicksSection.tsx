import React, { useState, useMemo } from 'react';
import { Track } from '../types/music';
import {
  ChevronLeft,
  ChevronRight,
  Play,
  Pause,
  Heart,
  Plus,
} from 'lucide-react';

interface QuickPicksSectionProps {
  tracks: Track[];
  currentTrack: Track | null;
  seedTrackTitle?: string;
  seedTrackGenre?: string;
  isPlaying: boolean;
  favorites: string[];
  onPlayTrack: (track: Track, queue?: Track[]) => void;
  onPlayAll: (tracks: Track[]) => void;
  onToggleFavorite: (track: Track) => void;
  onAddToPlaylist: (track: Track) => void;
}

const ITEMS_PER_PAGE = 12; // 4 rows x 3 columns on desktop

function formatDuration(seconds: number): string {
  if (!seconds || isNaN(seconds)) return '--:--';
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
}

export const QuickPicksSection: React.FC<QuickPicksSectionProps> = ({
  tracks,
  currentTrack,
  seedTrackTitle,
  seedTrackGenre,
  isPlaying,
  favorites,
  onPlayTrack,
  onPlayAll,
  onToggleFavorite,
  onAddToPlaylist,
}) => {
  const [page, setPage] = useState(0);

  const totalPages = Math.max(1, Math.ceil(tracks.length / ITEMS_PER_PAGE));
  const safePage = Math.min(page, totalPages - 1);

  const visibleTracks = useMemo(() => {
    const start = safePage * ITEMS_PER_PAGE;
    return tracks.slice(start, start + ITEMS_PER_PAGE);
  }, [tracks, safePage]);

  if (tracks.length === 0) return null;

  const handlePrevPage = () => setPage((p) => Math.max(0, p - 1));
  const handleNextPage = () => setPage((p) => Math.min(totalPages - 1, p + 1));

  return (
    <section
      aria-label="Selección rápida"
      className="w-full mb-8 p-4 sm:p-6 rounded-2xl bg-[#0e1825]/88 border border-white/[0.06] shadow-[0_18px_50px_-20px_rgba(0,0,0,0.7)]"
    >
      {/* Header Row */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
        <div className="min-w-0">
          <h2 className="text-lg sm:text-xl font-bold text-white tracking-tight truncate">
            Selección rápida
          </h2>
          {(seedTrackTitle || currentTrack) && (
            <p className="text-xs text-slate-400 truncate mt-0.5">
              Recomendaciones basadas en{' '}
              <span className="text-slate-200 font-medium">{seedTrackTitle || currentTrack?.title}</span>
              {seedTrackGenre && (
                <>
                  <span className="mx-1.5 text-slate-600">·</span>
                  <span>{seedTrackGenre}</span>
                </>
              )}
            </p>
          )}
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            onClick={() => onPlayAll(tracks)}
            className="h-9 px-3.5 text-xs font-semibold text-white bg-[#132030] border border-white/[0.1] hover:border-[#1df0d8]/60 hover:text-[#1df0d8] active:scale-95 rounded-full transition-all cursor-pointer whitespace-nowrap flex items-center gap-1.5"
          >
            <Play className="w-3.5 h-3.5 fill-current" />
            <span>Reproducir todo</span>
          </button>

          <div className="flex items-center gap-1.5">
            <button
              onClick={handlePrevPage}
              disabled={safePage === 0}
              aria-label="Página anterior de selección rápida"
              title="Anterior"
              className="w-8 h-8 rounded-full border border-white/[0.08] bg-[#132030] hover:border-[#1df0d8]/60 hover:text-[#1df0d8] text-slate-300 flex items-center justify-center transition-colors cursor-pointer disabled:opacity-30 disabled:pointer-events-none"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              onClick={handleNextPage}
              disabled={safePage >= totalPages - 1}
              aria-label="Página siguiente de selección rápida"
              title="Siguiente"
              className="w-8 h-8 rounded-full border border-white/[0.08] bg-[#132030] hover:border-[#1df0d8]/60 hover:text-[#1df0d8] text-slate-300 flex items-center justify-center transition-colors cursor-pointer disabled:opacity-30 disabled:pointer-events-none"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* 3-Column x 4-Row Grid of Elevated Track Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 xl:grid-rows-4 xl:grid-flow-col gap-3">
        {visibleTracks.map((track, idx) => {
          const isCurrent = currentTrack?.id === track.id;
          const isFav = favorites.includes(track.id);

          return (
            <div
              key={`qp-${track.id}-${idx}`}
              onClick={() => onPlayTrack(track, tracks)}
              className={`group relative flex items-center gap-3 p-2.5 pr-3.5 rounded-xl border transition-all cursor-pointer select-none min-w-0 ${
                isCurrent
                  ? 'active-track-glow'
                  : 'bg-[#132030]/78 border-white/[0.06] hover:bg-[#17273b] hover:border-[#1df0d8]/35'
              }`}
            >
              {/* Square Album Thumbnail */}
              <div className="relative w-12 h-12 rounded-lg overflow-hidden shrink-0 bg-[#070d14] border border-white/[0.08]">
                <img
                  src={track.coverUrl}
                  alt={track.title}
                  referrerPolicy="no-referrer"
                  loading={idx < 3 ? 'eager' : 'lazy'}
                  decoding="async"
                  className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                  onError={(e) => {
                    (e.target as HTMLImageElement).src =
                      'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="100" height="100"><rect width="100%" height="100%" fill="%230b131d"/><circle cx="50" cy="50" r="24" fill="%2318d2c2" opacity="0.45"/></svg>';
                  }}
                />
                <div
                  className={`absolute inset-0 bg-black/55 flex items-center justify-center transition-opacity ${
                    isCurrent ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'
                  }`}
                >
                  {isCurrent && isPlaying ? (
                    <div className="flex items-end gap-[2.5px] h-4">
                      <span className="w-[3px] h-4 bg-[#1df0d8] rounded-full eq-bar [animation-delay:-0.35s]" />
                      <span className="w-[3px] h-4 bg-[#1df0d8] rounded-full eq-bar [animation-delay:-0.15s]" />
                      <span className="w-[3px] h-4 bg-[#1df0d8] rounded-full eq-bar" />
                    </div>
                  ) : isCurrent ? (
                    <Pause className="w-5 h-5 text-[#1df0d8] fill-[#1df0d8]" />
                  ) : (
                    <Play className="w-5 h-5 text-white fill-white ml-0.5" />
                  )}
                </div>
              </div>

              {/* Track Title & Subtitle */}
              <div className="min-w-0 flex-1">
                <h3
                  className={`text-[13.5px] font-semibold truncate transition-colors leading-snug ${
                    isCurrent ? 'text-[#1df0d8]' : 'text-white group-hover:text-[#1df0d8]'
                  }`}
                >
                  {track.title}
                </h3>

                <div className="flex items-center gap-1.5 text-[11.5px] text-slate-400 truncate mt-0.5">
                  {track.isExplicit && (
                    <span
                      title="Contenido explícito"
                      className="inline-flex items-center justify-center w-3.5 h-3.5 rounded-[3px] bg-slate-600/80 text-[9px] font-bold text-slate-100 shrink-0"
                    >
                      E
                    </span>
                  )}
                  <span className="truncate">{track.artist}</span>
                  {track.plays && (
                    <>
                      <span aria-hidden="true" className="text-slate-600 shrink-0">•</span>
                      <span className="shrink-0 tabular-nums">{track.plays} reprod.</span>
                    </>
                  )}
                </div>
              </div>

              {/* Duration (resting) & Quick Actions (hover) */}
              <div
                className="flex items-center gap-1 shrink-0"
                onClick={(e) => e.stopPropagation()}
              >
                <div className="hidden sm:flex items-center gap-0.5 opacity-0 group-hover:opacity-100 group-focus-within:opacity-100 transition-opacity">
                  <button
                    onClick={() => onToggleFavorite(track)}
                    title={isFav ? 'Quitar de favoritos' : 'Añadir a favoritos'}
                    aria-label={isFav ? `Quitar ${track.title} de favoritos` : `Añadir ${track.title} a favoritos`}
                    className={`p-1 rounded-md transition-colors cursor-pointer ${
                      isFav ? 'text-[#1df0d8]' : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    <Heart className={`w-3.5 h-3.5 ${isFav ? 'fill-[#1df0d8]' : ''}`} />
                  </button>
                  <button
                    onClick={() => onAddToPlaylist(track)}
                    title="Añadir a lista"
                    aria-label={`Añadir ${track.title} a una lista`}
                    className="p-1 rounded-md text-slate-400 hover:text-white transition-colors cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>

                <span
                  className={`text-[11.5px] font-mono tabular-nums pl-1 ${
                    isCurrent ? 'text-[#1df0d8] font-semibold' : 'text-slate-400'
                  }`}
                >
                  {formatDuration(track.duration)}
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
};
