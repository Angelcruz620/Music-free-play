import React from 'react';
import { Play, Pause, Heart, Plus, Trash2 } from 'lucide-react';
import { Track } from '../types/music';

interface SongCardProps {
  track: Track;
  isPlaying: boolean;
  isCurrent: boolean;
  isFavorite: boolean;
  onPlay: (track: Track) => void;
  onToggleFavorite: (track: Track) => void;
  onAddToPlaylist: (track: Track) => void;
  onDeleteLocal?: (track: Track) => void;
}

function formatDuration(seconds: number): string {
  if (!seconds || isNaN(seconds)) return '--:--';
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
}

export const SongCard: React.FC<SongCardProps> = ({
  track,
  isPlaying,
  isCurrent,
  isFavorite,
  onPlay,
  onToggleFavorite,
  onAddToPlaylist,
  onDeleteLocal,
}) => {
  return (
    <div
      className={`group relative flex flex-col justify-between p-3.5 rounded-2xl glass-card transition-all ${
        isCurrent
          ? 'border-cyan-400/60 bg-cyan-950/20 shadow-lg shadow-cyan-950/40'
          : 'hover:border-cyan-500/30'
      }`}
    >
      {/* Cover and Play Overlay */}
      <div className="relative aspect-square w-full rounded-xl overflow-hidden bg-slate-900 mb-3 select-none">
        <img
          src={track.coverUrl}
          alt={track.title}
          referrerPolicy="no-referrer"
          loading="lazy"
          decoding="async"
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
          onError={(e) => {
            // Fallback SVG if cover fails
            (e.target as HTMLImageElement).src =
              'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="200" height="200" viewBox="0 0 200 200"><rect width="100%" height="100%" fill="%230b0f19"/><circle cx="100" cy="100" r="40" fill="%231bc4bc" opacity="0.3"/></svg>';
          }}
        />

        {/* Ambient Gradient Scrim */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent opacity-60 group-hover:opacity-80 transition-opacity" />

        {/* Center Play Button Overlay */}
        <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
          <button
            onClick={() => onPlay(track)}
            title={isCurrent && isPlaying ? 'Pausar' : 'Reproducir'}
            aria-label={isCurrent && isPlaying ? `Pausar ${track.title}` : `Reproducir ${track.title}`}
            className="w-12 h-12 rounded-full bg-gradient-to-br from-[#1bc4bc] to-[#0becd5] text-[#05070c] flex items-center justify-center shadow-xl shadow-cyan-500/40 hover:scale-110 active:scale-95 transition-all cursor-pointer"
          >
            {isCurrent && isPlaying ? (
              <Pause className="w-6 h-6 fill-current" />
            ) : (
              <Play className="w-6 h-6 fill-current ml-0.5" />
            )}
          </button>
        </div>

        {/* Duration Chip on Cover */}
        <div className="absolute bottom-2 right-2 px-2 py-0.5 rounded-md bg-black/75 backdrop-blur-md text-[10px] font-mono tabular-nums text-slate-200">
          {formatDuration(track.duration)}
        </div>

        {/* Active Audio Wave Indicator */}
        {isCurrent && isPlaying && (
          <div className="absolute top-2 left-2 flex items-end gap-0.5 h-4 px-2 py-1 rounded bg-black/80 backdrop-blur-sm">
            <span className="w-1 bg-[#0becd5] rounded-full animate-bounce [animation-delay:-0.3s] h-3" />
            <span className="w-1 bg-[#0becd5] rounded-full animate-bounce [animation-delay:-0.15s] h-4" />
            <span className="w-1 bg-[#0becd5] rounded-full animate-bounce h-2" />
          </div>
        )}
      </div>

      {/* Track Information */}
      <div className="flex-1 min-w-0">
        <h3
          title={track.title}
          className={`text-sm font-semibold truncate transition-colors cursor-pointer ${
            isCurrent ? 'text-[#0becd5]' : 'text-slate-100 group-hover:text-white'
          }`}
          onClick={() => onPlay(track)}
        >
          {track.title}
        </h3>

        <p title={track.artist} className="text-xs text-slate-400 truncate mt-0.5">
          {track.artist}
        </p>

        {/* Unboxed Metadata Line with typographic separators */}
        <div className="flex items-center gap-1.5 text-[11px] text-slate-400 mt-1.5 truncate">
          <span className="truncate">{track.genre || 'Música'}</span>
          <span aria-hidden="true" className="text-slate-600">·</span>
          <span className={`shrink-0 font-medium ${track.isPreview ? 'text-amber-400/90' : 'text-cyan-400/90'}`}>
            {track.source === 'local' ? 'Local MP3' : track.isPreview ? 'Vista previa 30s' : 'Completa'}
          </span>
        </div>
      </div>

      {/* Action Footer Bar */}
      <div className="flex items-center justify-between pt-3 mt-2 border-t border-white/5">
        <button
          onClick={() => onToggleFavorite(track)}
          title={isFavorite ? 'Quitar de favoritos' : 'Añadir a favoritos'}
          aria-label={isFavorite ? `Quitar ${track.title} de favoritos` : `Añadir ${track.title} a favoritos`}
          className={`p-2 rounded-lg transition-colors cursor-pointer min-h-[40px] min-w-[40px] flex items-center justify-center ${
            isFavorite
              ? 'text-[#0becd5] hover:text-[#0becd5]/80'
              : 'text-slate-400 hover:text-white hover:bg-white/5'
          }`}
        >
          <Heart className={`w-4 h-4 ${isFavorite ? 'fill-[#0becd5]' : ''}`} />
        </button>

        <div className="flex items-center gap-0.5">
          {track.source === 'local' && onDeleteLocal && (
            <button
              onClick={() => onDeleteLocal(track)}
              title="Quitar de la app (no borra el archivo de tu equipo)"
              aria-label={`Quitar ${track.title} de la app`}
              className="p-2 rounded-lg text-slate-400 hover:text-red-400 hover:bg-red-500/10 transition-colors cursor-pointer min-h-[40px] min-w-[40px] flex items-center justify-center"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          )}
          <button
            onClick={() => onAddToPlaylist(track)}
            title="Añadir a lista personalizada"
            aria-label={`Añadir ${track.title} a lista personalizada`}
            className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-white/5 transition-colors cursor-pointer min-h-[40px] min-w-[40px] flex items-center justify-center"
          >
            <Plus className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
