import React from 'react';
import { TrendingArtist } from '../types/music';
import { Flame, Sparkles, Check } from 'lucide-react';

interface TrendingArtistsProps {
  artists: TrendingArtist[];
  selectedArtist: string;
  onSelectArtist: (artistName: string) => void;
}

export const TrendingArtists: React.FC<TrendingArtistsProps> = ({
  artists,
  selectedArtist,
  onSelectArtist,
}) => {
  return (
    <div className="w-full mb-8">
      <div className="flex items-center justify-between mb-3 px-1">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-[#1bc4bc]/20 to-[#0becd5]/30 border border-cyan-500/30 flex items-center justify-center text-[#0becd5]">
            <Flame className="w-4 h-4 fill-current animate-pulse text-[#0becd5]" />
          </div>
          <div>
            <h3 className="text-base font-bold text-white tracking-tight flex items-center gap-2">
              Cantantes del Momento
              <span className="text-[10px] font-semibold uppercase tracking-wider text-[#0becd5] bg-cyan-950/60 border border-cyan-500/30 px-2 py-0.5 rounded-full hidden sm:inline-block">
                Top Tendencias
              </span>
            </h3>
            <p className="text-xs text-slate-400">
              Explora y filtra las canciones de los artistas más escuchados
            </p>
          </div>
        </div>

        {selectedArtist && (
          <button
            onClick={() => onSelectArtist('')}
            className="text-xs text-cyan-400 hover:text-cyan-300 underline underline-offset-4 cursor-pointer"
          >
            Ver todos los artistas
          </button>
        )}
      </div>

      {/* Horizontal Scroll Carousel */}
      <div className="flex items-stretch gap-3 overflow-x-auto pb-2 pt-1 scroll-smooth no-scrollbar">
        {artists.map((artist) => {
          const isSelected = selectedArtist.toLowerCase() === artist.name.toLowerCase();
          return (
            <button
              key={artist.id}
              onClick={() => onSelectArtist(isSelected ? '' : artist.name)}
              className={`shrink-0 flex items-center gap-3 p-2.5 pr-4 rounded-2xl glass-card transition-all cursor-pointer group text-left ${
                isSelected
                  ? 'border-[#0becd5] bg-cyan-950/30 shadow-lg shadow-cyan-950/50 ring-1 ring-[#0becd5]'
                  : 'hover:border-cyan-500/40 hover:bg-slate-900/60'
              }`}
            >
              <div className="relative w-12 h-12 rounded-full overflow-hidden shrink-0 border-2 border-cyan-500/30 group-hover:border-[#0becd5] transition-colors">
                <img
                  src={artist.avatarUrl}
                  alt={artist.name}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                  onError={(e) => {
                    (e.target as HTMLImageElement).src =
                      'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="100" height="100"><rect width="100%" height="100%" fill="%230b0f19"/><circle cx="50" cy="50" r="25" fill="%231bc4bc"/></svg>';
                  }}
                />
                {isSelected && (
                  <div className="absolute inset-0 bg-[#0becd5]/30 flex items-center justify-center">
                    <Check className="w-5 h-5 text-white stroke-[3]" />
                  </div>
                )}
              </div>

              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <span className={`text-xs font-semibold truncate ${isSelected ? 'text-[#0becd5]' : 'text-white group-hover:text-[#0becd5]'}`}>
                    {artist.name}
                  </span>
                </div>
                <div className="text-[11px] text-slate-400 truncate">
                  {artist.genre}
                </div>
                <div className="text-[10px] text-cyan-400/90 font-mono tabular-nums">
                  {artist.monthlyListeners} oyentes
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};
