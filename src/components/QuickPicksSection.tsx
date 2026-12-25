import React, { useState, useMemo } from 'react';
import { Track } from '../types/music';
import {
  ChevronLeft,
  ChevronRight,
  Play,
  Pause,
  Heart,
  Plus,
  Download,
} from 'lucide-react';

interface QuickPicksSectionProps {
  tracks: Track[];
  currentTrack: Track | null;
  isPlaying: boolean;
  favorites: string[];
  onPlayTrack: (track: Track, queue?: Track[]) => void;
  onPlayAll: (tracks: Track[]) => void;
  onToggleFavorite: (track: Track) => void;
  onAddToPlaylist: (track: Track) => void;
  onDownload: (track: Track) => void;
}

const ITEMS_PER_PAGE = 12; // 4 rows x 3 columns on desktop

export const QuickPicksSection: React.FC<QuickPicksSectionProps> = ({
  tracks,
  currentTrack,
  isPlaying,
  favorites,
  onPlayTrack,
  onPlayAll,
  onToggleFavorite,
  onAddToPlaylist,
  onDownload,
}) => {
  const [page, setPage] = useState(0);

  const totalPages = Math.max(1, Math.ceil(tracks.length / ITEMS_PER_PAGE));
  const safePage = Math.min(page, totalPages - 1);

  const visibleTracks = useMemo(() => {
    const start = safePage * ITEMS_PER_PAGE;
    return tracks.slice(start, start + ITEMS_PER_PAGE);
  }, [tracks, safePage]);

  if (tracks.length === 0) return null;

  const handlePrevPage = () => {
    setPage((p) => Math.max(0, p - 1));
  };

  const handleNextPage = () => {
    setPage((p) => Math.min(totalPages - 1, p + 1));
  };

  return (
    <section
      aria-label="Selección rápida"
      className="w-full mb-8 p-4 sm:p-6 rounded-3xl glass-panel border border-cyan-500/20 shadow-xl shadow-cyan-950/15"
    >
      {/* Header Row: Title + "Reproducir todo" + Carousel Arrows */}
      <div className="flex items-center justify-between gap-4 mb-5">
        <div className="min-w-0">
          <h2 className="text-xl sm:text-2xl font-extrabold text-white tracking-tight truncate">
            Selección rápida
          </h2>
          {currentTrack && (
            <p className="text-xs text-slate-400 truncate mt-0.5">
              Canciones distintas con ritmo y estilo similar a{' '}
              <span className="text-[#0becd5] font-medium">{currentTrack.title}</span>
            </p>
          )}
        </div>

        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          <button
            onClick={() => onPlayAll(tracks)}
            className="px-4 py-2 text-xs font-semibold text-white border border-cyan-500/35 bg-white/5 hover:bg-cyan-500/15 hover:border-[#0becd5] hover:text-[#0becd5] active:scale-95 rounded-full transition-all cursor-pointer whitespace-nowrap min-h-[40px] flex items-center gap-1.5"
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
              className="w-10 h-10 rounded-full border border-white/10 bg-white/5 hover:border-[#0becd5] hover:text-[#0becd5] text-slate-300 flex items-center justify-center transition-colors cursor-pointer disabled:opacity-30 disabled:pointer-events-none"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              onClick={handleNextPage}
              disabled={safePage >= totalPages - 1}
              aria-label="Página siguiente de selección rápida"
              title="Siguiente"
              className="w-10 h-10 rounded-full border border-white/10 bg-white/5 hover:border-[#0becd5] hover:text-[#0becd5] text-slate-300 flex items-center justify-center transition-colors cursor-pointer disabled:opacity-30 disabled:pointer-events-none"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* 3-Column x 4-Row Grid (flows top-to-bottom per column on lg+ like YouTube Music) */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 xl:grid-rows-4 xl:grid-flow-col gap-x-6 gap-y-2">
        {visibleTracks.map((track, idx) => {
          const isCurrent = currentTrack?.id === track.id;
          const isFav = favorites.includes(track.id);

          return (
            <div
              key={`qp-${track.id}-${idx}`}
              onClick={() => onPlayTrack(track, tracks)}
              className={`group flex items-center gap-3 p-2 rounded-xl transition-all cursor-pointer select-none min-w-0 ${
                isCurrent
                  ? 'bg-cyan-500/15 border border-cyan-400/35'
                  : 'hover:bg-white/5 border border-transparent hover:border-cyan-500/15'
              }`}
            >
              {/* Square Album Thumbnail with Play Overlay */}
              <div className="relative w-12 h-12 rounded-lg overflow-hidden shrink-0 bg-slate-900 border border-white/10">
                <img
                  src={track.coverUrl}
                  alt={track.title}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                  onError={(e) => {
                    (e.target as HTMLImageElement).src =
                      'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="100" height="100"><rect width="100%" height="100%" fill="%230b0f19"/><circle cx="50" cy="50" r="25" fill="%231bc4bc" opacity="0.45"/></svg>';
                  }}
                />
                <div
                  className={`absolute inset-0 bg-black/55 flex items-center justify-center transition-opacity ${
                    isCurrent ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'
                  }`}
                >
                  {isCurrent && isPlaying ? (
                    <Pause className="w-5 h-5 text-[#0becd5] fill-[#0becd5]" />
                  ) : (
                    <Play className="w-5 h-5 text-white fill-white ml-0.5" />
                  )}
                </div>
              </div>

              {/* Track Title & Unboxed Metadata Line */}
              <div className="min-w-0 flex-1">
                <h3
                  className={`text-sm font-semibold truncate transition-colors ${
                    isCurrent ? 'text-[#0becd5]' : 'text-white group-hover:text-[#0becd5]'
                  }`}
                >
                  {track.title}
                </h3>

                <div className="flex items-center gap-1.5 text-xs text-slate-400 truncate mt-0.5">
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
                      <span aria-hidden="true" className="text-slate-600 shrink-0">·</span>
                      <span className="shrink-0 tabular-nums">{track.plays}</span>
                    </>
                  )}
                  {track.album && (
                    <>
                      <span aria-hidden="true" className="text-slate-600 shrink-0">·</span>
                      <span className="truncate">{track.album}</span>
                    </>
                  )}
                </div>
              </div>

              {/* Quick Hover Actions */}
              <div
                className="flex items-center gap-0.5 shrink-0 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 sm:focus-within:opacity-100 transition-opacity"
                onClick={(e) => e.stopPropagation()}
              >
                <button
                  onClick={() => onToggleFavorite(track)}
                  title={isFav ? 'Quitar de favoritos' : 'Añadir a favoritos'}
                  className={`p-1.5 rounded-lg transition-colors cursor-pointer min-w-[32px] min-h-[32px] flex items-center justify-center ${
                    isFav ? 'text-[#0becd5]' : 'text-slate-400 hover:text-white'
                  }`}
                >
                  <Heart className={`w-3.5 h-3.5 ${isFav ? 'fill-[#0becd5]' : ''}`} />
                </button>
                <button
                  onClick={() => onAddToPlaylist(track)}
                  title="Añadir a lista"
                  className="p-1.5 rounded-lg text-slate-400 hover:text-white transition-colors cursor-pointer min-w-[32px] min-h-[32px] hidden sm:flex items-center justify-center"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={() => onDownload(track)}
                  title="Descargar MP3"
                  className="p-1.5 rounded-lg text-slate-400 hover:text-[#0becd5] transition-colors cursor-pointer min-w-[32px] min-h-[32px] flex items-center justify-center"
                >
                  <Download className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
};
