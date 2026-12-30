import React, { useRef } from 'react';
import { TrendingArtist } from '../types/music';
import { Check, ChevronLeft, ChevronRight } from 'lucide-react';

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
  const scrollRef = useRef<HTMLDivElement | null>(null);

  const handleScroll = (direction: 'left' | 'right') => {
    const el = scrollRef.current;
    if (!el) return;
    const offset = direction === 'left' ? -320 : 320;
    el.scrollBy({ left: offset, behavior: 'smooth' });
  };

  return (
    <section id="cantantes-del-momento" className="w-full mb-8 scroll-mt-24">
      <div className="flex items-center justify-between gap-3 mb-3.5">
        <div className="flex items-center gap-2.5 min-w-0">
          <h2 className="text-lg font-bold text-white tracking-tight truncate">
            Cantantes del Momento
          </h2>
          <span className="text-[10px] font-bold uppercase tracking-[0.08em] text-[#1df0d8] bg-[#1df0d8]/10 border border-[#1df0d8]/30 px-2.5 py-0.5 rounded-full hidden sm:inline-flex shrink-0">
            Top Tendencias
          </span>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {selectedArtist && (
            <button
              onClick={() => onSelectArtist('')}
              className="text-xs font-medium text-[#1df0d8] hover:underline underline-offset-4 cursor-pointer mr-1"
            >
              Ver todos
            </button>
          )}
          <button
            onClick={() => handleScroll('left')}
            aria-label="Artistas anteriores"
            className="w-8 h-8 rounded-full border border-white/[0.08] bg-[#132030] hover:border-[#1df0d8]/60 hover:text-[#1df0d8] text-slate-300 flex items-center justify-center transition-colors cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <button
            onClick={() => handleScroll('right')}
            aria-label="Siguientes artistas"
            className="w-8 h-8 rounded-full border border-white/[0.08] bg-[#132030] hover:border-[#1df0d8]/60 hover:text-[#1df0d8] text-slate-300 flex items-center justify-center transition-colors cursor-pointer"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Horizontal Scroll Carousel */}
      <div
        ref={scrollRef}
        className="flex items-stretch gap-3 overflow-x-auto pb-2 pt-0.5 scroll-smooth no-scrollbar"
      >
        {artists.map((artist) => {
          const isSelected = selectedArtist.toLowerCase() === artist.name.toLowerCase();
          return (
            <button
              key={artist.id}
              onClick={() => onSelectArtist(isSelected ? '' : artist.name)}
              className={`shrink-0 flex items-center gap-3 p-3 pr-5 rounded-xl border transition-all cursor-pointer group text-left min-w-[205px] ${
                isSelected
                  ? 'active-track-glow'
                  : 'bg-[#132030]/75 border-white/[0.06] hover:bg-[#17273b] hover:border-[#1df0d8]/35'
              }`}
            >
              <div className="relative w-12 h-12 rounded-full overflow-hidden shrink-0 border border-white/10 group-hover:border-[#1df0d8]/60 transition-colors bg-[#0b131d]">
                <img
                  src={artist.avatarUrl}
                  alt={artist.name}
                  referrerPolicy="no-referrer"
                  loading="lazy"
                  decoding="async"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  onError={(e) => {
                    (e.target as HTMLImageElement).src =
                      'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="100" height="100"><rect width="100%" height="100%" fill="%230b131d"/><circle cx="50" cy="50" r="24" fill="%2318d2c2" opacity="0.5"/></svg>';
                  }}
                />
                {isSelected && (
                  <div className="absolute inset-0 bg-[#1df0d8]/35 flex items-center justify-center">
                    <Check className="w-5 h-5 text-[#070d14] stroke-[3]" />
                  </div>
                )}
              </div>

              <div className="min-w-0">
                <div
                  className={`text-[13px] font-semibold truncate ${
                    isSelected ? 'text-[#1df0d8]' : 'text-white group-hover:text-[#1df0d8]'
                  }`}
                >
                  {artist.name}
                </div>
                <div className="text-[11px] text-slate-300 font-mono tabular-nums mt-0.5">
                  {artist.monthlyListeners} oyentes
                </div>
                <div className="text-[11px] text-slate-400 truncate">
                  {artist.genre}
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
};
