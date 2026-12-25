import React from 'react';
import { Radio, FolderPlus, KeyRound, DownloadCloud, UploadCloud } from 'lucide-react';
import { ViewMode } from '../types/music';

interface NavbarProps {
  currentView: ViewMode;
  onSelectView: (view: ViewMode) => void;
  onOpenFolderPicker: () => void;
  onOpenApiKeyModal: () => void;
  onExportJson: () => void;
  onImportJsonClick: () => void;
  isScanning: boolean;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentView,
  onSelectView,
  onOpenFolderPicker,
  onOpenApiKeyModal,
  onExportJson,
  onImportJsonClick,
  isScanning,
}) => {
  return (
    <header className="sticky top-0 z-30 w-full glass-panel border-b border-cyan-500/15 px-4 sm:px-6 py-3.5">
      <div className="max-w-7xl mx-auto flex items-center justify-between gap-4 md:gap-8">
        {/* Zone 1: Brand Wordmark */}
        <button
          onClick={() => onSelectView('explore')}
          className="flex items-center gap-2.5 text-left group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 rounded-lg"
        >
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-[#1bc4bc] to-[#0becd5] p-0.5 flex items-center justify-center shadow-lg shadow-cyan-500/20 group-hover:shadow-cyan-400/40 transition-shadow">
            <div className="w-full h-full bg-[#05070c] rounded-[6px] flex items-center justify-center">
              <Radio className="w-4 h-4 text-[#0becd5] animate-pulse" />
            </div>
          </div>
          <span className="text-lg font-bold tracking-tight text-white group-hover:text-[#0becd5] transition-colors whitespace-nowrap shrink-0">
            CyanPulse <span className="text-[#0becd5] font-light text-sm ml-1 hidden sm:inline">Audio</span>
          </span>
        </button>

        {/* Zone 2: Navigation Links (Desktop) */}
        <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-300">
          <button
            onClick={() => onSelectView('explore')}
            className={`whitespace-nowrap shrink-0 hover:text-[#0becd5] transition-colors cursor-pointer ${
              currentView === 'explore' ? 'text-[#0becd5] font-semibold' : ''
            }`}
          >
            Explorar Online
          </button>
          <button
            onClick={() => onSelectView('local')}
            className={`whitespace-nowrap shrink-0 hover:text-[#0becd5] transition-colors cursor-pointer ${
              currentView === 'local' ? 'text-[#0becd5] font-semibold' : ''
            }`}
          >
            Música Local
          </button>
          <button
            onClick={() => onSelectView('favorites')}
            className={`whitespace-nowrap shrink-0 hover:text-[#0becd5] transition-colors cursor-pointer ${
              currentView === 'favorites' ? 'text-[#0becd5] font-semibold' : ''
            }`}
          >
            Favoritos
          </button>
          <button
            onClick={() => onSelectView('playlists')}
            className={`whitespace-nowrap shrink-0 hover:text-[#0becd5] transition-colors cursor-pointer ${
              currentView === 'playlists' ? 'text-[#0becd5] font-semibold' : ''
            }`}
          >
            Listas
          </button>
        </nav>

        {/* Zone 3: Primary Action & Tools */}
        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          <button
            onClick={onOpenApiKeyModal}
            title="Configurar YouTube API Key"
            className="p-2 sm:px-3 sm:py-2 text-xs font-medium text-slate-300 hover:text-white glass-input rounded-xl hover:border-cyan-500/40 transition-colors flex items-center gap-1.5 min-h-[44px] cursor-pointer"
          >
            <KeyRound className="w-4 h-4 text-[#1bc4bc]" />
            <span className="hidden lg:inline whitespace-nowrap">YouTube API</span>
          </button>

          <button
            onClick={onExportJson}
            title="Exportar biblioteca a JSON"
            className="p-2 sm:px-3 sm:py-2 text-xs font-medium text-slate-300 hover:text-white glass-input rounded-xl hover:border-cyan-500/40 transition-colors flex items-center gap-1.5 min-h-[44px] cursor-pointer"
          >
            <DownloadCloud className="w-4 h-4 text-cyan-400" />
            <span className="hidden xl:inline whitespace-nowrap">Exportar JSON</span>
          </button>

          <button
            onClick={onImportJsonClick}
            title="Importar biblioteca desde JSON"
            className="p-2 sm:px-3 sm:py-2 text-xs font-medium text-slate-300 hover:text-white glass-input rounded-xl hover:border-cyan-500/40 transition-colors flex items-center gap-1.5 min-h-[44px] cursor-pointer"
          >
            <UploadCloud className="w-4 h-4 text-cyan-400" />
            <span className="hidden xl:inline whitespace-nowrap">Importar</span>
          </button>

          <button
            onClick={onOpenFolderPicker}
            disabled={isScanning}
            className="px-3.5 py-2 text-xs sm:text-sm font-semibold text-[#05070c] bg-gradient-to-r from-[#1bc4bc] to-[#0becd5] rounded-xl hover:brightness-110 active:scale-[0.98] transition-all flex items-center gap-2 shadow-lg shadow-cyan-500/25 min-h-[44px] whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-50"
          >
            <FolderPlus className={`w-4 h-4 ${isScanning ? 'animate-spin' : ''}`} />
            <span>{isScanning ? 'Escaneando...' : 'Escanear Carpeta'}</span>
          </button>
        </div>
      </div>
    </header>
  );
};
