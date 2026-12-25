import React from 'react';
import { Compass, HardDrive, Heart, ListMusic, Plus, Music2 } from 'lucide-react';
import { Playlist, ViewMode } from '../types/music';

interface SidebarProps {
  currentView: ViewMode;
  onSelectView: (view: ViewMode) => void;
  playlists: Playlist[];
  selectedPlaylistId: string | null;
  onSelectPlaylist: (playlist: Playlist) => void;
  onOpenCreatePlaylist: () => void;
  localTrackCount: number;
  favoritesCount: number;
}

export const Sidebar: React.FC<SidebarProps> = ({
  currentView,
  onSelectView,
  playlists,
  selectedPlaylistId,
  onSelectPlaylist,
  onOpenCreatePlaylist,
  localTrackCount,
  favoritesCount,
}) => {
  return (
    <aside className="w-64 shrink-0 hidden lg:flex flex-col gap-6 p-4 border-r border-cyan-500/15 glass-panel min-h-[calc(100vh-68px-84px)] select-none">
      {/* Primary Section */}
      <div className="space-y-1">
        <div className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider px-3 mb-2">
          Descubrir
        </div>
        
        <button
          onClick={() => onSelectView('explore')}
          className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-sm font-medium transition-colors cursor-pointer ${
            currentView === 'explore'
              ? 'bg-cyan-500/15 text-[#0becd5] border border-cyan-500/30'
              : 'text-slate-300 hover:text-white hover:bg-white/5'
          }`}
        >
          <div className="flex items-center gap-3">
            <Compass className="w-4 h-4 text-[#1bc4bc]" />
            <span>Explorar Online</span>
          </div>
        </button>

        <button
          onClick={() => onSelectView('local')}
          className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-sm font-medium transition-colors cursor-pointer ${
            currentView === 'local'
              ? 'bg-cyan-500/15 text-[#0becd5] border border-cyan-500/30'
              : 'text-slate-300 hover:text-white hover:bg-white/5'
          }`}
        >
          <div className="flex items-center gap-3">
            <HardDrive className="w-4 h-4 text-[#1bc4bc]" />
            <span>Música Local</span>
          </div>
          <span className="text-xs font-mono tabular-nums text-slate-400 bg-black/40 px-2 py-0.5 rounded-md">
            {localTrackCount}
          </span>
        </button>

        <button
          onClick={() => onSelectView('favorites')}
          className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-sm font-medium transition-colors cursor-pointer ${
            currentView === 'favorites'
              ? 'bg-cyan-500/15 text-[#0becd5] border border-cyan-500/30'
              : 'text-slate-300 hover:text-white hover:bg-white/5'
          }`}
        >
          <div className="flex items-center gap-3">
            <Heart className="w-4 h-4 text-[#1bc4bc]" />
            <span>Favoritos</span>
          </div>
          <span className="text-xs font-mono tabular-nums text-slate-400 bg-black/40 px-2 py-0.5 rounded-md">
            {favoritesCount}
          </span>
        </button>
      </div>

      {/* Playlists Section */}
      <div className="flex-1 flex flex-col min-h-0">
        <div className="flex items-center justify-between px-3 mb-2">
          <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
            Mis Listas
          </span>
          <button
            onClick={onOpenCreatePlaylist}
            title="Crear nueva lista"
            className="p-1 rounded-lg text-slate-400 hover:text-[#0becd5] hover:bg-cyan-500/10 transition-colors cursor-pointer"
          >
            <Plus className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto space-y-1 pr-1">
          {playlists.map((playlist) => {
            const isSelected = currentView === 'playlist-detail' && selectedPlaylistId === playlist.id;
            return (
              <button
                key={playlist.id}
                onClick={() => onSelectPlaylist(playlist)}
                className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-medium transition-colors text-left truncate cursor-pointer ${
                  isSelected
                    ? 'bg-cyan-500/15 text-[#0becd5] border border-cyan-500/30'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-white/5'
                }`}
              >
                <div className="flex items-center gap-2.5 truncate">
                  <ListMusic className="w-3.5 h-3.5 shrink-0 text-cyan-400/80" />
                  <span className="truncate">{playlist.name}</span>
                </div>
                <span className="text-[10px] font-mono tabular-nums text-slate-500 shrink-0 ml-1">
                  {playlist.trackIds.length}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Storage & Privacy Note Banner */}
      <div className="p-3 rounded-2xl glass-card border border-cyan-500/20 bg-slate-950/60">
        <div className="flex items-center gap-2 mb-1.5 text-xs font-semibold text-[#0becd5]">
          <Music2 className="w-4 h-4" />
          <span>Sin Anuncios · 100% Tuyo</span>
        </div>
        <p className="text-[11px] leading-relaxed text-slate-400">
          Tus archivos locales y metadatos se procesan en tu equipo con privacidad absoluta.
        </p>
      </div>
    </aside>
  );
};
