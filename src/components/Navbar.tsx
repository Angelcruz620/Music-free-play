import React, { useState, useRef, useEffect } from 'react';
import {
  Search,
  X,
  FolderPlus,
  Settings,
  SlidersHorizontal,
  ChevronDown,
  KeyRound,
  DownloadCloud,
  UploadCloud,
  AudioLines,
} from 'lucide-react';
import { SearchFilters, ViewMode } from '../types/music';

interface NavbarProps {
  currentView: ViewMode;
  onSelectView: (view: ViewMode) => void;
  filters: SearchFilters;
  onChangeFilters: (filters: SearchFilters) => void;
  onSearchSubmit: () => void;
  showFilters: boolean;
  onToggleFilters: () => void;
  onOpenFolderPicker: () => void;
  onOpenApiKeyModal: () => void;
  onExportJson: () => void;
  onImportJsonClick: () => void;
  isScanning: boolean;
}

export const Navbar: React.FC<NavbarProps> = ({
  onSelectView,
  filters,
  onChangeFilters,
  onSearchSubmit,
  showFilters,
  onToggleFilters,
  onOpenFolderPicker,
  onOpenApiKeyModal,
  onExportJson,
  onImportJsonClick,
  isScanning,
}) => {
  const [toolsOpen, setToolsOpen] = useState(false);
  const toolsRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!toolsOpen) return;
    const handleClickOutside = (e: MouseEvent) => {
      if (toolsRef.current && !toolsRef.current.contains(e.target as Node)) {
        setToolsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [toolsOpen]);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      onSearchSubmit();
    }
  };

  const hasActiveAdvancedFilter = filters.genre !== 'all' || Boolean(filters.artist);

  return (
    <header className="sticky top-0 z-20 w-full bg-[#070d14]/88 backdrop-blur-xl border-b border-white/[0.06] px-4 sm:px-6 lg:px-8 py-3">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        {/* Top Row on Mobile: Brand + Action Buttons | On Desktop: Search + Source Chips */}
        <div className="flex items-center justify-between gap-3 lg:flex-1 min-w-0">
          {/* Mobile Brand Logo (desktop has it in Sidebar) */}
          <button
            onClick={() => onSelectView('explore')}
            className="flex lg:hidden items-center gap-2 shrink-0 cursor-pointer"
          >
            <div className="w-8 h-8 rounded-lg bg-[#1df0d8]/12 border border-[#1df0d8]/30 flex items-center justify-center text-[#1df0d8]">
              <AudioLines className="w-4 h-4" />
            </div>
            <span className="text-base font-extrabold tracking-tight text-white whitespace-nowrap">
              MusicPlay<span className="text-[#1df0d8]">Free</span>
            </span>
          </button>

          {/* Desktop Consolidated Search + Inline Filter Chips */}
          <div className="hidden lg:flex items-center gap-2.5 flex-1 min-w-0">
            <div className="relative flex-1 max-w-[380px] min-w-[200px]">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
              <input
                type="text"
                value={filters.query}
                onChange={(e) => onChangeFilters({ ...filters, query: e.target.value })}
                onKeyDown={handleKeyDown}
                placeholder="Buscar canciones, álbumes o artistas..."
                className="w-full h-10 pl-10 pr-9 glass-input rounded-xl text-[13px] text-slate-100 placeholder-slate-500 focus:outline-none transition-all"
              />
              {filters.query && (
                <button
                  onClick={() => onChangeFilters({ ...filters, query: '' })}
                  title="Limpiar búsqueda"
                  aria-label="Limpiar búsqueda"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white p-1 cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            {/* Inline Source Chips */}
            <div className="flex items-center gap-1 p-1 rounded-xl bg-[#0e1825]/85 border border-white/[0.06] shrink-0">
              {[
                { id: 'all' as const, label: 'Todo' },
                { id: 'youtube' as const, label: 'En línea (YouTube)' },
                { id: 'local' as const, label: 'Local (MP3)' },
              ].map((opt) => {
                const active = filters.source === opt.id;
                return (
                  <button
                    key={opt.id}
                    onClick={() => onChangeFilters({ ...filters, source: opt.id })}
                    className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-all whitespace-nowrap cursor-pointer ${
                      active
                        ? 'bg-[#1df0d8]/16 text-[#1df0d8] border border-[#1df0d8]/35 font-semibold'
                        : 'text-slate-400 hover:text-white border border-transparent'
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>

            {/* Filtros Dropdown Toggle */}
            <button
              onClick={onToggleFilters}
              className={`h-10 px-3 rounded-xl border text-xs font-medium flex items-center gap-1.5 transition-all shrink-0 cursor-pointer ${
                showFilters || hasActiveAdvancedFilter
                  ? 'bg-[#1df0d8]/12 border-[#1df0d8]/45 text-[#1df0d8]'
                  : 'bg-[#0e1825]/85 border-white/[0.08] text-slate-300 hover:text-white hover:border-white/20'
              }`}
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
              <span>Filtros</span>
              <ChevronDown
                className={`w-3.5 h-3.5 transition-transform ${showFilters ? 'rotate-180' : ''}`}
              />
            </button>
          </div>

          {/* Right Utility Actions (Desktop & Mobile) */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={onOpenFolderPicker}
              disabled={isScanning}
              aria-label={isScanning ? 'Escaneando carpeta de música' : 'Escanear carpeta de música'}
              className="h-10 px-3 sm:px-3.5 rounded-xl bg-[#0e1825] border border-[#18d2c2]/30 hover:border-[#1df0d8] hover:bg-[#132030] text-xs font-semibold text-slate-100 hover:text-[#1df0d8] transition-all flex items-center gap-2 whitespace-nowrap cursor-pointer disabled:opacity-50"
            >
              <FolderPlus className={`w-4 h-4 text-[#1df0d8] ${isScanning ? 'animate-spin' : ''}`} />
              <span className="hidden sm:inline">{isScanning ? 'Escaneando...' : 'Escanear Carpeta'}</span>
            </button>

            {/* Ajustes / Herramientas Dropdown */}
            <div ref={toolsRef} className="relative">
              <button
                onClick={() => setToolsOpen((o) => !o)}
                aria-label="Ajustes y herramientas"
                aria-expanded={toolsOpen}
                className={`h-10 px-3 rounded-xl border text-xs font-semibold flex items-center gap-2 transition-all whitespace-nowrap cursor-pointer ${
                  toolsOpen
                    ? 'bg-[#132030] border-[#1df0d8]/50 text-[#1df0d8]'
                    : 'bg-[#0e1825] border-white/[0.08] hover:border-white/20 text-slate-200 hover:text-white'
                }`}
              >
                <Settings className="w-4 h-4 text-[#18d2c2]" />
                <span className="hidden xl:inline">Ajustes / Herramientas</span>
                <span className="hidden sm:inline xl:hidden">Ajustes</span>
              </button>

              {toolsOpen && (
                <div className="absolute right-0 mt-2 w-60 rounded-2xl bg-[#0e1825] border border-white/10 shadow-2xl p-1.5 z-40 animate-in fade-in slide-in-from-top-2 duration-150">
                  <button
                    onClick={() => {
                      setToolsOpen(false);
                      onOpenApiKeyModal();
                    }}
                    className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-xs font-medium text-slate-200 hover:text-[#1df0d8] hover:bg-white/[0.05] transition-colors cursor-pointer text-left"
                  >
                    <KeyRound className="w-4 h-4 text-[#1df0d8] shrink-0" />
                    <div>
                      <div className="font-semibold">YouTube API Key</div>
                      <div className="text-[10px] text-slate-400">Búsqueda de pistas completas</div>
                    </div>
                  </button>

                  <div className="my-1 border-t border-white/[0.06]" />

                  <button
                    onClick={() => {
                      setToolsOpen(false);
                      onExportJson();
                    }}
                    className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-xs font-medium text-slate-200 hover:text-[#1df0d8] hover:bg-white/[0.05] transition-colors cursor-pointer text-left"
                  >
                    <DownloadCloud className="w-4 h-4 text-[#18d2c2] shrink-0" />
                    <div>
                      <div className="font-semibold">Exportar JSON</div>
                      <div className="text-[10px] text-slate-400">Respaldar listas y favoritos</div>
                    </div>
                  </button>

                  <button
                    onClick={() => {
                      setToolsOpen(false);
                      onImportJsonClick();
                    }}
                    className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-xs font-medium text-slate-200 hover:text-[#1df0d8] hover:bg-white/[0.05] transition-colors cursor-pointer text-left"
                  >
                    <UploadCloud className="w-4 h-4 text-[#18d2c2] shrink-0" />
                    <div>
                      <div className="font-semibold">Importar JSON</div>
                      <div className="text-[10px] text-slate-400">Restaurar tu biblioteca local</div>
                    </div>
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Mobile Search Row */}
        <div className="flex lg:hidden items-center gap-2">
          <div className="relative flex-1 min-w-0">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
            <input
              type="text"
              value={filters.query}
              onChange={(e) => onChangeFilters({ ...filters, query: e.target.value })}
              onKeyDown={handleKeyDown}
              placeholder="Buscar canciones o artistas..."
              className="w-full h-10 pl-9 pr-8 glass-input rounded-xl text-xs text-slate-100 placeholder-slate-500 focus:outline-none"
            />
            {filters.query && (
              <button
                onClick={() => onChangeFilters({ ...filters, query: '' })}
                aria-label="Limpiar búsqueda"
                className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white p-1 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          <button
            onClick={onToggleFilters}
            className={`h-10 px-3 rounded-xl border text-xs font-medium flex items-center gap-1.5 shrink-0 cursor-pointer ${
              showFilters || hasActiveAdvancedFilter
                ? 'bg-[#1df0d8]/12 border-[#1df0d8]/45 text-[#1df0d8]'
                : 'bg-[#0e1825] border-white/[0.08] text-slate-300'
            }`}
          >
            <SlidersHorizontal className="w-3.5 h-3.5" />
            <span>Filtros</span>
          </button>
        </div>
      </div>
    </header>
  );
};
