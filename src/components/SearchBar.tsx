import React from 'react';
import { Search, X, SlidersHorizontal, User, Sparkles, Flame, Radio, Layers } from 'lucide-react';
import { SearchFilters, QuickFilterTab } from '../types/music';

interface SearchBarProps {
  filters: SearchFilters;
  onChangeFilters: (filters: SearchFilters) => void;
  onSearchSubmit: () => void;
  totalResults: number;
  currentTrackTitle?: string;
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
  onSearchSubmit,
  totalResults,
  currentTrackTitle,
}) => {
  const [showAdvanced, setShowAdvanced] = React.useState(false);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      onSearchSubmit();
    }
  };

  const activeTab: QuickFilterTab = filters.quickTab || 'all';

  const handleSelectTab = (tab: QuickFilterTab) => {
    onChangeFilters({
      ...filters,
      quickTab: tab,
    });
  };

  return (
    <div className="w-full space-y-3 mb-6">
      {/* Quick Category Filter Bar (inspired directly by user reference) */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1 pt-0.5 no-scrollbar select-none">
        <button
          onClick={() => handleSelectTab('all')}
          className={`px-3.5 py-1.5 text-xs font-medium rounded-xl whitespace-nowrap shrink-0 transition-all cursor-pointer flex items-center gap-1.5 ${
            activeTab === 'all'
              ? 'bg-gradient-to-r from-[#1bc4bc] to-[#0becd5] text-[#05070c] font-bold shadow-md shadow-cyan-500/20'
              : 'glass-card text-slate-300 hover:text-white hover:border-cyan-500/30'
          }`}
        >
          <Layers className="w-3.5 h-3.5" />
          <span>Todo</span>
        </button>

        <button
          onClick={() => handleSelectTab('similar')}
          className={`px-3.5 py-1.5 text-xs font-medium rounded-xl whitespace-nowrap shrink-0 transition-all cursor-pointer flex items-center gap-1.5 ${
            activeTab === 'similar'
              ? 'bg-gradient-to-r from-[#1bc4bc] to-[#0becd5] text-[#05070c] font-bold shadow-md shadow-cyan-500/20'
              : 'glass-card text-slate-300 hover:text-white hover:border-cyan-500/30'
          }`}
        >
          <Radio className="w-3.5 h-3.5" />
          <span>Canciones parecidas</span>
          {currentTrackTitle && (
            <span className="text-[10px] opacity-80 max-w-[100px] truncate hidden sm:inline">
              ({currentTrackTitle})
            </span>
          )}
        </button>

        <button
          onClick={() => handleSelectTab('trending')}
          className={`px-3.5 py-1.5 text-xs font-medium rounded-xl whitespace-nowrap shrink-0 transition-all cursor-pointer flex items-center gap-1.5 ${
            activeTab === 'trending'
              ? 'bg-gradient-to-r from-[#1bc4bc] to-[#0becd5] text-[#05070c] font-bold shadow-md shadow-cyan-500/20'
              : 'glass-card text-slate-300 hover:text-white hover:border-cyan-500/30'
          }`}
        >
          <Flame className="w-3.5 h-3.5 fill-current" />
          <span>Popular / En tendencia</span>
        </button>

        <button
          onClick={() => handleSelectTab('same-artist')}
          className={`px-3.5 py-1.5 text-xs font-medium rounded-xl whitespace-nowrap shrink-0 transition-all cursor-pointer flex items-center gap-1.5 ${
            activeTab === 'same-artist'
              ? 'bg-gradient-to-r from-[#1bc4bc] to-[#0becd5] text-[#05070c] font-bold shadow-md shadow-cyan-500/20'
              : 'glass-card text-slate-300 hover:text-white hover:border-cyan-500/30'
          }`}
        >
          <User className="w-3.5 h-3.5" />
          <span>Mismo Artista</span>
        </button>
      </div>

      {/* Main Search Input Strip */}
      <div className="flex flex-col sm:flex-row gap-2.5 items-stretch">
        <div className="relative flex-1">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
          <input
            type="text"
            value={filters.query}
            onChange={(e) => onChangeFilters({ ...filters, query: e.target.value })}
            onKeyDown={handleKeyDown}
            placeholder="Buscar por canción, álbum o artista..."
            className="w-full pl-10 pr-10 py-2.5 glass-input text-slate-100 placeholder-slate-500 rounded-xl text-sm focus:outline-none transition-all"
          />
          {filters.query && (
            <button
              onClick={() => onChangeFilters({ ...filters, query: '' })}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white p-1 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Source Switcher */}
        <div className="flex items-center p-1 glass-input rounded-xl gap-1 shrink-0">
          <button
            onClick={() => onChangeFilters({ ...filters, source: 'all' })}
            className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors cursor-pointer ${
              filters.source === 'all'
                ? 'bg-gradient-to-r from-[#1bc4bc] to-[#0becd5] text-[#05070c] font-semibold shadow-sm'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            Todo
          </button>
          <button
            onClick={() => onChangeFilters({ ...filters, source: 'youtube' })}
            className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors cursor-pointer ${
              filters.source === 'youtube'
                ? 'bg-gradient-to-r from-[#1bc4bc] to-[#0becd5] text-[#05070c] font-semibold shadow-sm'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            En Línea (YouTube)
          </button>
          <button
            onClick={() => onChangeFilters({ ...filters, source: 'local' })}
            className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors cursor-pointer ${
              filters.source === 'local'
                ? 'bg-gradient-to-r from-[#1bc4bc] to-[#0becd5] text-[#05070c] font-semibold shadow-sm'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            Local (MP3)
          </button>
        </div>

        {/* Advanced Filters Toggle */}
        <button
          onClick={() => setShowAdvanced(!showAdvanced)}
          className={`px-3.5 py-2.5 glass-input rounded-xl text-xs font-medium flex items-center justify-center gap-2 transition-colors cursor-pointer min-h-[44px] ${
            showAdvanced || filters.genre !== 'all' || filters.artist
              ? 'border-cyan-400 text-[#0becd5] bg-cyan-500/10'
              : 'text-slate-300 hover:text-white'
          }`}
        >
          <SlidersHorizontal className="w-4 h-4" />
          <span className="hidden sm:inline">Filtros</span>
        </button>

        <button
          onClick={onSearchSubmit}
          className="px-4 py-2.5 bg-gradient-to-r from-[#1bc4bc] to-[#0becd5] text-[#05070c] font-semibold text-xs rounded-xl hover:brightness-110 active:scale-[0.98] transition-all flex items-center justify-center gap-1.5 min-h-[44px] cursor-pointer"
        >
          <Sparkles className="w-4 h-4" />
          <span>Buscar</span>
        </button>
      </div>

      {/* Advanced Filter Drawer */}
      {showAdvanced && (
        <div className="p-4 rounded-2xl glass-card border border-cyan-500/25 space-y-3 animate-in fade-in duration-200">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {/* Filter by Specific Artist */}
            <div>
              <label className="text-[11px] font-semibold text-slate-300 mb-1 flex items-center gap-1.5">
                <User className="w-3.5 h-3.5 text-cyan-400" />
                Filtrar por Artista
              </label>
              <input
                type="text"
                value={filters.artist}
                onChange={(e) => onChangeFilters({ ...filters, artist: e.target.value })}
                placeholder="Nombre específico del artista..."
                className="w-full px-3 py-2 glass-input rounded-lg text-xs text-white placeholder-slate-500 focus:outline-none"
              />
            </div>

            {/* Quick Reset */}
            <div className="flex items-end justify-between sm:justify-end gap-3">
              <span className="text-xs text-slate-400 tabular-nums">
                {totalResults} {totalResults === 1 ? 'resultado' : 'resultados'}
              </span>
              <button
                onClick={() => onChangeFilters({ query: '', genre: 'all', artist: '', source: 'all', quickTab: 'all' })}
                className="text-xs text-cyan-400 hover:text-cyan-300 underline underline-offset-4 cursor-pointer"
              >
                Limpiar filtros
              </button>
            </div>
          </div>

          {/* Genre Segmented Chips */}
          <div>
            <div className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider mb-2">
              Género Musical
            </div>
            <div className="flex flex-wrap gap-1.5">
              {GENRES.map((g) => {
                const isSelected = (filters.genre === 'all' && g === 'Todos') || filters.genre.toLowerCase() === g.toLowerCase();
                return (
                  <button
                    key={g}
                    onClick={() => onChangeFilters({ ...filters, genre: g === 'Todos' ? 'all' : g })}
                    className={`px-3 py-1 text-xs rounded-lg transition-all cursor-pointer ${
                      isSelected
                        ? 'bg-[#1bc4bc] text-slate-950 font-semibold shadow-sm shadow-cyan-500/30'
                        : 'bg-white/5 text-slate-300 hover:bg-white/10 hover:text-white'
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
