import React from 'react';
import { Track } from '../types/music';
import { SongCard } from './SongCard';
import { Play, Pause, Heart, Plus, Music, Trash2 } from 'lucide-react';

interface SongListProps {
  tracks: Track[];
  currentTrack: Track | null;
  isPlaying: boolean;
  favorites: string[];
  viewType: 'grid' | 'table';
  emptyMessage?: string;
  emptySubtext?: string;
  onPlay: (track: Track) => void;
  onToggleFavorite: (track: Track) => void;
  onAddToPlaylist: (track: Track) => void;
  onDeleteLocal?: (track: Track) => void;
  onPrimaryEmptyAction?: () => void;
  primaryEmptyActionLabel?: string;
}

function formatDuration(seconds: number): string {
  if (!seconds || isNaN(seconds)) return '--:--';
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
}

export const SongList: React.FC<SongListProps> = ({
  tracks,
  currentTrack,
  isPlaying,
  favorites,
  viewType,
  emptyMessage = 'No se encontraron canciones',
  emptySubtext = 'Prueba ajustando los términos de búsqueda o añade música a tu biblioteca.',
  onPlay,
  onToggleFavorite,
  onAddToPlaylist,
  onDeleteLocal,
  onPrimaryEmptyAction,
  primaryEmptyActionLabel,
}) => {
  if (tracks.length === 0) {
    return (
      <div className="py-16 px-4 flex flex-col items-center justify-center text-center rounded-3xl glass-card border border-cyan-500/20 max-w-lg mx-auto my-8">
        <div className="w-16 h-16 rounded-2xl bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center mb-4 text-[#0becd5]">
          <Music className="w-8 h-8 animate-pulse" />
        </div>
        <h3 className="text-lg font-semibold text-white mb-1.5">{emptyMessage}</h3>
        <p className="text-xs text-slate-400 max-w-sm mb-6 leading-relaxed">
          {emptySubtext}
        </p>
        {onPrimaryEmptyAction && primaryEmptyActionLabel && (
          <button
            onClick={onPrimaryEmptyAction}
            className="px-4 py-2 text-xs font-semibold text-[#05070c] bg-gradient-to-r from-[#1bc4bc] to-[#0becd5] rounded-xl hover:brightness-110 active:scale-95 transition-all shadow-md shadow-cyan-500/20 cursor-pointer"
          >
            {primaryEmptyActionLabel}
          </button>
        )}
      </div>
    );
  }

  if (viewType === 'grid') {
    return (
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
        {tracks.map((track, idx) => (
          <SongCard
            key={`${track.id}-${idx}`}
            track={track}
            isPlaying={isPlaying}
            isCurrent={currentTrack?.id === track.id}
            isFavorite={favorites.includes(track.id)}
            onPlay={onPlay}
            onToggleFavorite={onToggleFavorite}
            onAddToPlaylist={onAddToPlaylist}
            onDeleteLocal={onDeleteLocal}
          />
        ))}
      </div>
    );
  }

  // Table / List View
  return (
    <div className="w-full rounded-2xl glass-card overflow-hidden border border-white/10">
      <div className="hidden sm:grid grid-cols-12 gap-4 px-4 py-3 text-[11px] font-semibold text-slate-400 uppercase tracking-wider border-b border-white/5 bg-slate-950/40">
        <div className="col-span-1 text-center">#</div>
        <div className="col-span-5">Título & Artista</div>
        <div className="col-span-3">Álbum / Género</div>
        <div className="col-span-1 text-right">Duración</div>
        <div className="col-span-2 text-center">Acciones</div>
      </div>

      <div className="divide-y divide-white/5">
        {tracks.map((track, index) => {
          const isCurrent = currentTrack?.id === track.id;
          const isFav = favorites.includes(track.id);

          return (
            <div
              key={`${track.id}-${index}`}
              className={`group flex items-center sm:grid sm:grid-cols-12 gap-3 px-4 py-3 text-sm transition-colors cursor-pointer ${
                isCurrent
                  ? 'bg-cyan-500/15 text-white'
                  : 'hover:bg-white/5 text-slate-300'
              }`}
              onClick={() => onPlay(track)}
            >
              {/* Index or Equalizer */}
              <div className="col-span-1 hidden sm:flex items-center justify-center font-mono text-xs tabular-nums text-slate-500">
                {isCurrent && isPlaying ? (
                  <div className="flex items-end gap-0.5 h-3">
                    <span className="w-1 bg-[#0becd5] rounded-full animate-bounce [animation-delay:-0.3s] h-3" />
                    <span className="w-1 bg-[#0becd5] rounded-full animate-bounce [animation-delay:-0.15s] h-2" />
                    <span className="w-1 bg-[#0becd5] rounded-full animate-bounce h-3" />
                  </div>
                ) : (
                  <span>{index + 1}</span>
                )}
              </div>

              {/* Title & Cover & Artist */}
              <div className="col-span-5 flex items-center gap-3 min-w-0 flex-1">
                <div className="relative w-10 h-10 rounded-lg overflow-hidden shrink-0 bg-slate-900">
                  <img
                    src={track.coverUrl}
                    alt={track.title}
                    referrerPolicy="no-referrer"
                    loading="lazy"
                    decoding="async"
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
                    {isCurrent && isPlaying ? (
                      <Pause className="w-4 h-4 text-white fill-white" />
                    ) : (
                      <Play className="w-4 h-4 text-white fill-white ml-0.5" />
                    )}
                  </div>
                </div>

                <div className="min-w-0 flex-1">
                  <div
                    className={`font-medium truncate ${
                      isCurrent ? 'text-[#0becd5]' : 'text-slate-100'
                    }`}
                  >
                    {track.title}
                  </div>
                  <div className="text-xs text-slate-400 truncate">
                    {track.artist}
                  </div>
                </div>
              </div>

              {/* Album & Genre */}
              <div className="col-span-3 hidden sm:flex flex-col justify-center min-w-0">
                <span className="text-xs text-slate-300 truncate">
                  {track.album || '—'}
                </span>
                <span className={`text-[11px] truncate ${track.isPreview ? 'text-amber-400/90' : 'text-slate-500'}`}>
                  {track.isPreview ? 'Vista previa 30s' : track.genre || (track.source === 'local' ? 'Local' : 'En línea')}
                </span>
              </div>

              {/* Duration */}
              <div className="col-span-1 hidden sm:flex items-center justify-end font-mono text-xs tabular-nums text-slate-400">
                {formatDuration(track.duration)}
              </div>

              {/* Action Buttons */}
              <div
                className="col-span-2 flex items-center justify-end sm:justify-center gap-1"
                onClick={(e) => e.stopPropagation()}
              >
                <button
                  onClick={() => onToggleFavorite(track)}
                  title={isFav ? 'Quitar de favoritos' : 'Añadir a favoritos'}
                  aria-label={isFav ? `Quitar ${track.title} de favoritos` : `Añadir ${track.title} a favoritos`}
                  className={`p-2 rounded-lg transition-colors cursor-pointer min-h-[40px] min-w-[40px] flex items-center justify-center ${
                    isFav
                      ? 'text-[#0becd5]'
                      : 'text-slate-500 hover:text-white'
                  }`}
                >
                  <Heart className={`w-4 h-4 ${isFav ? 'fill-[#0becd5]' : ''}`} />
                </button>

                <button
                  onClick={() => onAddToPlaylist(track)}
                  title="Añadir a lista personalizada"
                  aria-label={`Añadir ${track.title} a lista personalizada`}
                  className="p-2 rounded-lg text-slate-500 hover:text-white transition-colors cursor-pointer min-h-[40px] min-w-[40px] flex items-center justify-center"
                >
                  <Plus className="w-4 h-4" />
                </button>

                {track.source === 'local' && onDeleteLocal && (
                  <button
                    onClick={() => onDeleteLocal(track)}
                    title="Quitar de la app (no borra el archivo de tu equipo)"
                    aria-label={`Quitar ${track.title} de la app`}
                    className="p-2 rounded-lg text-slate-500 hover:text-red-400 hover:bg-red-500/10 transition-colors cursor-pointer min-h-[40px] min-w-[40px] flex items-center justify-center"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
