import React from 'react';
import { User, Sparkles, Flame, Music2 } from 'lucide-react';
import { SearchFilters, QuickFilterTab } from '../types/music';

interface SearchBarProps {
  filters: SearchFilters;
  onChangeFilters: (filters: SearchFilters) => void;
  totalResults: number;
  showAdvanced: boolean;
}

const GENRES = [
  'Todos',
  'Pop',
  'Latin',
  'Indie',
  'Acoustic',
  'Electronic',
  'Rock',
  'Hip-Hop',
  'Synthwave',
  'Lo-Fi',
  'Jazz',
  'Classical',
];

export const SearchBar: React.FC<SearchBarProps> = ({
  filters,
  onChangeFilters,
  totalResults,
  showAdvanced,
}) => {
  const activeTab: QuickFilterTab = filters.quickTab || 'all';

  const handleSelectTab = (tab: QuickFilterTab) => {
    onChangeFilters({
      ...filters,
      quickTab: tab,
    });
  };

  const tabClass = (isActive: boolean) =>
    `px-4 py-2 text-xs font-semibold rounded-full whitespace-nowrap shrink-0 transition-all cursor-pointer flex items-center gap-1.5 border ${
      isActive
        ? 'bg-gradient-to-r from-[#18d2c2] to-[#1df0d8] text-[#070d14] border-transparent shadow-[0_0_20px_-6px_rgba(29,240,216,0.6)]'
        : 'bg-[#0e1825] text-slate-300 border-white/[0.08] hover:text-white hover:border-[#1df0d8]/35'
    }`;

  return (
    <div className="w-full space-y-4 mb-6">
      {/* Category Filter Pills Row */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar select-none">
        <button onClick={() => handleSelectTab('all')} className={tabClass(activeTab === 'all')}>
          <Sparkles className="w-3.5 h-3.5" />
          <span>Todo</span>
        </button>

        <button
          onClick={() => handleSelectTab('similar')}
          className={tabClass(activeTab === 'similar')}
        >
          <Music2 className="w-3.5 h-3.5" />
          <span>Canciones parecidas</span>
        </button>

        <button
          onClick={() => handleSelectTab('trending')}
          className={tabClass(activeTab === 'trending')}
        >
          <Flame className="w-3.5 h-3.5" />
          <span>Popular / Tendencias</span>
        </button>

        <button
          onClick={() => handleSelectTab('same-artist')}
          className={tabClass(activeTab === 'same-artist')}
        >
          <User className="w-3.5 h-3.5" />
          <span>Mismo Artista</span>
        </button>
      </div>

      {/* Collapsible Advanced Filters Drawer (controlled from header Filtros button) */}
      {showAdvanced && (
        <div className="p-4 rounded-2xl bg-[#0e1825]/95 border border-[#1df0d8]/25 space-y-3.5 animate-in fade-in slide-in-from-top-2 duration-150">
          {/* Mobile source selector inside filter drawer */}
          <div className="flex lg:hidden flex-wrap items-center gap-1.5 pb-2 border-b border-white/[0.06]">
            {[
              { id: 'all' as const, label: 'Todo' },
              { id: 'youtube' as const, label: 'En línea (YouTube)' },
              { id: 'local' as const, label: 'Local (MP3)' },
            ].map((opt) => (
              <button
                key={opt.id}
                onClick={() => onChangeFilters({ ...filters, source: opt.id })}
                className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-all cursor-pointer border ${
                  filters.source === opt.id
                    ? 'bg-[#1df0d8]/15 text-[#1df0d8] border-[#1df0d8]/40 font-semibold'
                    : 'bg-[#132030] text-slate-300 border-white/[0.06]'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="text-[11px] font-semibold text-slate-300 mb-1.5 flex items-center gap-1.5">
                <User className="w-3.5 h-3.5 text-[#1df0d8]" />
                Filtrar por Artista
              </label>
              <input
                type="text"
                value={filters.artist}
                onChange={(e) => onChangeFilters({ ...filters, artist: e.target.value })}
                placeholder="Nombre específico del artista..."
                className="w-full px-3 py-2 glass-input rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none"
              />
            </div>

            <div className="flex items-end justify-between sm:justify-end gap-3">
              <span className="text-xs text-slate-400 tabular-nums">
                {totalResults} {totalResults === 1 ? 'resultado' : 'resultados'}
              </span>
              <button
                onClick={() =>
                  onChangeFilters({
                    query: '',
                    genre: 'all',
                    artist: '',
                    source: 'all',
                    quickTab: 'all',
                  })
                }
                className="text-xs font-medium text-[#1df0d8] hover:underline underline-offset-4 cursor-pointer"
              >
                Limpiar filtros
              </button>
            </div>
          </div>

          <div>
            <div className="text-[10px] font-bold text-slate-500 uppercase tracking-[0.12em] mb-2">
              Género Musical
            </div>
            <div className="flex flex-wrap gap-1.5">
              {GENRES.map((g) => {
                const isSelected =
                  (filters.genre === 'all' && g === 'Todos') ||
                  filters.genre.toLowerCase() === g.toLowerCase();
                return (
                  <button
                    key={g}
                    onClick={() => onChangeFilters({ ...filters, genre: g === 'Todos' ? 'all' : g })}
                    className={`px-3 py-1.5 text-xs rounded-lg transition-all cursor-pointer border ${
                      isSelected
                        ? 'bg-[#1df0d8] text-[#070d14] border-transparent font-bold'
                        : 'bg-[#132030] text-slate-300 border-white/[0.06] hover:border-[#1df0d8]/35 hover:text-white'
                    }`}
                  >
                    {g}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
