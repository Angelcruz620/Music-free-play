import React from 'react';
import { Track } from '../types/music';
import { Sparkles, Radio, Play, Pause, Heart, Download, Disc3 } from 'lucide-react';

interface SimilarTracksSectionProps {
  currentTrack: Track | null;
  similarTracks: Track[];
  isPlaying: boolean;
  activeTrackId?: string;
  favorites: string[];
  onPlayTrack: (track: Track, queue?: Track[]) => void;
  onPlayAllSimilar: (tracks: Track[]) => void;
  onToggleFavorite: (track: Track) => void;
  onDownload: (track: Track) => void;
}

function formatDuration(seconds: number): string {
  if (!seconds || isNaN(seconds)) return '--:--';
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
}

export const SimilarTracksSection: React.FC<SimilarTracksSectionProps> = ({
  currentTrack,
  similarTracks,
  isPlaying,
  activeTrackId,
  favorites,
  onPlayTrack,
  onPlayAllSimilar,
  onToggleFavorite,
  onDownload,
}) => {
  if (!currentTrack || similarTracks.length === 0) return null;

  return (
    <div className="w-full mb-8 p-5 sm:p-6 rounded-3xl glass-card border border-cyan-500/25 bg-gradient-to-br from-slate-950 via-[#0a121e] to-slate-950 shadow-xl shadow-cyan-950/20">
      {/* Header with Title and "Radio Similar" CTA */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 mb-4 border-b border-cyan-500/20">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#1bc4bc] to-[#0becd5] p-0.5 flex items-center justify-center shadow-lg shadow-cyan-500/30">
            <div className="w-full h-full bg-[#05070c] rounded-[10px] flex items-center justify-center">
              <Radio className="w-4 h-4 text-[#0becd5] animate-pulse" />
            </div>
          </div>
          <div>
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <span>Música Similar a</span>
              <span className="text-[#0becd5] truncate max-w-[200px] sm:max-w-xs font-semibold">
                "{currentTrack.title}"
              </span>
            </h3>
            <p className="text-xs text-slate-400">
              Canciones distintas con ritmo y género similar ({currentTrack.genre || 'Música'}
              {currentTrack.bpm ? ` · ~${currentTrack.bpm} BPM` : ''})
            </p>
          </div>
        </div>

        <button
          onClick={() => onPlayAllSimilar(similarTracks)}
          className="px-4 py-2 text-xs font-semibold text-[#05070c] bg-gradient-to-r from-[#1bc4bc] to-[#0becd5] rounded-xl hover:brightness-110 active:scale-95 transition-all flex items-center justify-center gap-2 shadow-md shadow-cyan-500/25 cursor-pointer whitespace-nowrap self-start sm:self-auto"
        >
          <Disc3 className="w-4 h-4 animate-spin [animation-duration:8s]" />
          <span>Iniciar Radio Similar</span>
        </button>
      </div>

      {/* Recommended Track Rows (inspired by YouTube Music screenshot) */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
        {similarTracks.map((track, idx) => {
          const isCurrent = activeTrackId === track.id;
          const isFav = favorites.includes(track.id);

          return (
            <div
              key={`sim-${track.id}-${idx}`}
              onClick={() => onPlayTrack(track, similarTracks)}
              className={`group flex items-center justify-between p-2.5 rounded-xl transition-all cursor-pointer select-none ${
                isCurrent
                  ? 'bg-cyan-500/20 border border-cyan-400/40 text-white shadow-md shadow-cyan-950/40'
                  : 'hover:bg-white/5 border border-transparent hover:border-cyan-500/20 text-slate-200'
              }`}
            >
              <div className="flex items-center gap-3 min-w-0 flex-1">
                {/* Thumbnail with hover play overlay */}
                <div className="relative w-12 h-12 rounded-lg overflow-hidden shrink-0 bg-slate-900 border border-cyan-500/20">
                  <img
                    src={track.coverUrl}
                    alt={track.title}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                    onError={(e) => {
                      (e.target as HTMLImageElement).src =
                        'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="100" height="100"><rect width="100%" height="100%" fill="%230b0f19"/><circle cx="50" cy="50" r="25" fill="%231bc4bc"/></svg>';
                    }}
                  />
                  <div
                    className={`absolute inset-0 bg-black/50 flex items-center justify-center transition-opacity ${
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

                {/* Track Details */}
                <div className="min-w-0 flex-1">
                  <h4
                    className={`text-xs sm:text-sm font-semibold truncate ${
                      isCurrent ? 'text-[#0becd5]' : 'text-slate-100 group-hover:text-white'
                    }`}
                  >
                    {track.title}
                  </h4>
                  <p className="text-[11px] text-slate-400 truncate mt-0.5">
                    {track.artist}
                    {track.genre ? ` · ${track.genre}` : ''}
                  </p>
                </div>
              </div>

              {/* Right Side: Duration and Quick Action Buttons */}
              <div className="flex items-center gap-2 shrink-0 ml-2" onClick={(e) => e.stopPropagation()}>
                <span className="text-xs font-mono tabular-nums text-slate-400 mr-1">
                  {formatDuration(track.duration)}
                </span>

                <button
                  onClick={() => onToggleFavorite(track)}
                  title={isFav ? 'Quitar de favoritos' : 'Añadir a favoritos'}
                  className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
                    isFav ? 'text-[#0becd5]' : 'text-slate-500 hover:text-white'
                  }`}
                >
                  <Heart className={`w-3.5 h-3.5 ${isFav ? 'fill-[#0becd5]' : ''}`} />
                </button>

                <button
                  onClick={() => onDownload(track)}
                  title="Descargar MP3"
                  className="p-1.5 rounded-lg text-slate-500 hover:text-[#0becd5] transition-colors cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
