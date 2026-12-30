import React from 'react';
import {
  Compass,
  Music,
  Users,
  Radio,
  Heart,
  ListMusic,
  Plus,
  Settings,
  HelpCircle,
  AudioLines,
} from 'lucide-react';
import { Playlist, ViewMode, QuickFilterTab } from '../types/music';

interface SidebarProps {
  currentView: ViewMode;
  activeQuickTab?: QuickFilterTab;
  onSelectView: (view: ViewMode) => void;
  onJumpToArtists: () => void;
  onOpenSimilarRadio: () => void;
  playlists: Playlist[];
  selectedPlaylistId: string | null;
  onSelectPlaylist: (playlist: Playlist) => void;
  onOpenCreatePlaylist: () => void;
  onOpenSettings: () => void;
  onOpenHelp: () => void;
  localTrackCount: number;
  favoritesCount: number;
  getPlaylistCount?: (playlist: Playlist) => number;
}

export const Sidebar: React.FC<SidebarProps> = ({
  currentView,
  activeQuickTab,
  onSelectView,
  onJumpToArtists,
  onOpenSimilarRadio,
  playlists,
  selectedPlaylistId,
  onSelectPlaylist,
  onOpenCreatePlaylist,
  onOpenSettings,
  onOpenHelp,
  localTrackCount,
  favoritesCount,
  getPlaylistCount,
}) => {
  const isExploreActive = currentView === 'explore' && activeQuickTab !== 'similar';
  const isSimilarActive = currentView === 'explore' && activeQuickTab === 'similar';

  const navItemBase =
    'w-full flex items-center justify-between px-3 py-2 rounded-xl text-[13px] font-medium transition-all cursor-pointer border';
  const activeClass =
    'bg-[#1df0d8]/12 text-[#1df0d8] border-[#1df0d8]/35 shadow-[0_0_16px_-8px_rgba(29,240,216,0.55)]';
  const idleClass =
    'text-slate-300 border-transparent hover:text-white hover:bg-white/[0.04]';

  return (
    <aside className="w-[236px] shrink-0 hidden lg:flex flex-col sticky top-0 h-screen bg-[#0b131d] border-r border-white/[0.06] pb-[96px] select-none z-20">
      {/* Brand Wordmark */}
      <div className="px-4 h-[68px] flex items-center shrink-0 border-b border-white/[0.04]">
        <button
          onClick={() => onSelectView('explore')}
          className="flex items-center gap-2.5 text-left group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1df0d8] rounded-xl cursor-pointer"
        >
          <div className="w-8 h-8 rounded-lg bg-[#1df0d8]/12 border border-[#1df0d8]/30 flex items-center justify-center text-[#1df0d8] group-hover:bg-[#1df0d8]/20 transition-colors">
            <AudioLines className="w-5 h-5" />
          </div>
          <span className="text-[17px] font-extrabold tracking-tight text-white whitespace-nowrap">
            MusicPlay<span className="text-[#1df0d8]">Free</span>
          </span>
        </button>
      </div>

      {/* Scrollable Navigation Sections */}
      <div className="flex-1 overflow-y-auto px-3 py-5 space-y-6">
        {/* DESCUBRIR */}
        <div className="space-y-1">
          <div className="text-[10px] font-bold text-slate-500 uppercase tracking-[0.12em] px-3 mb-2">
            Descubrir
          </div>

          <button
            onClick={() => onSelectView('explore')}
            className={`${navItemBase} ${isExploreActive ? activeClass : idleClass}`}
          >
            <div className="flex items-center gap-2.5">
              <Compass className={`w-4 h-4 ${isExploreActive ? 'text-[#1df0d8]' : 'text-slate-400'}`} />
              <span>Explorar Online</span>
            </div>
            {isExploreActive && (
              <span className="w-1.5 h-1.5 rounded-full bg-[#1df0d8] shadow-[0_0_8px_#1df0d8]" />
            )}
          </button>

          <button
            onClick={() => onSelectView('local')}
            className={`${navItemBase} ${currentView === 'local' ? activeClass : idleClass}`}
          >
            <div className="flex items-center gap-2.5">
              <Music className={`w-4 h-4 ${currentView === 'local' ? 'text-[#1df0d8]' : 'text-slate-400'}`} />
              <span>Música Local</span>
            </div>
            <span className="text-[11px] font-mono tabular-nums text-slate-400 bg-[#132030] border border-white/[0.06] px-2 py-0.5 rounded-full min-w-[24px] text-center">
              {localTrackCount}
            </span>
          </button>

          <button
            onClick={onJumpToArtists}
            className={`${navItemBase} ${idleClass}`}
          >
            <div className="flex items-center gap-2.5">
              <Users className="w-4 h-4 text-slate-400" />
              <span>Artistas</span>
            </div>
          </button>

          <button
            onClick={onOpenSimilarRadio}
            className={`${navItemBase} ${isSimilarActive ? activeClass : idleClass}`}
          >
            <div className="flex items-center gap-2.5">
              <Radio className={`w-4 h-4 ${isSimilarActive ? 'text-[#1df0d8]' : 'text-slate-400'}`} />
              <span>Radio Similar</span>
            </div>
          </button>
        </div>

        {/* BIBLIOTECA */}
        <div className="space-y-1">
          <div className="text-[10px] font-bold text-slate-500 uppercase tracking-[0.12em] px-3 mb-2">
            Biblioteca
          </div>

          <button
            onClick={() => onSelectView('favorites')}
            className={`${navItemBase} ${currentView === 'favorites' ? activeClass : idleClass}`}
          >
            <div className="flex items-center gap-2.5">
              <Heart className={`w-4 h-4 ${currentView === 'favorites' ? 'text-[#1df0d8]' : 'text-slate-400'}`} />
              <span>Favoritos</span>
            </div>
            <span className="text-[11px] font-mono tabular-nums text-slate-400 bg-[#132030] border border-white/[0.06] px-2 py-0.5 rounded-full min-w-[24px] text-center">
              {favoritesCount}
            </span>
          </button>

          <button
            onClick={() => onSelectView('playlists')}
            className={`${navItemBase} ${currentView === 'playlists' ? activeClass : idleClass}`}
          >
            <div className="flex items-center gap-2.5">
              <ListMusic className={`w-4 h-4 ${currentView === 'playlists' ? 'text-[#1df0d8]' : 'text-slate-400'}`} />
              <span>Listas</span>
            </div>
          </button>
        </div>

        {/* MIS LISTAS */}
        <div className="space-y-1">
          <div className="flex items-center justify-between px-3 mb-2">
            <span className="text-[10px] font-bold text-slate-500 uppercase tracking-[0.12em]">
              Mis Listas
            </span>
            <button
              onClick={onOpenCreatePlaylist}
              title="Crear nueva lista"
              aria-label="Crear nueva lista"
              className="w-6 h-6 rounded-lg text-slate-400 hover:text-[#1df0d8] hover:bg-[#1df0d8]/10 flex items-center justify-center transition-colors cursor-pointer"
            >
              <Plus className="w-4 h-4" />
            </button>
          </div>

          <div className="space-y-1">
            {playlists.map((playlist) => {
              const isSelected = currentView === 'playlist-detail' && selectedPlaylistId === playlist.id;
              return (
                <button
                  key={playlist.id}
                  onClick={() => onSelectPlaylist(playlist)}
                  className={`${navItemBase} py-1.5 text-[12.5px] ${isSelected ? activeClass : 'text-slate-400 border-transparent hover:text-slate-100 hover:bg-white/[0.04]'}`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <ListMusic className={`w-3.5 h-3.5 shrink-0 ${isSelected ? 'text-[#1df0d8]' : 'text-slate-500'}`} />
                    <span className="truncate">{playlist.name}</span>
                  </div>
                  <span className="text-[10px] font-mono tabular-nums text-slate-400 bg-[#132030] border border-white/[0.05] px-1.5 py-0.5 rounded-full shrink-0 ml-2">
                    {getPlaylistCount ? getPlaylistCount(playlist) : playlist.trackIds.length}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Bottom Utility Group */}
      <div className="px-3 pt-3 pb-2 border-t border-white/[0.06] space-y-1 shrink-0">
        <button
          onClick={onOpenSettings}
          className={`${navItemBase} ${idleClass} py-2 text-[12.5px]`}
        >
          <div className="flex items-center gap-2.5">
            <Settings className="w-4 h-4 text-slate-400" />
            <span>Ajustes</span>
          </div>
        </button>

        <button
          onClick={onOpenHelp}
          className={`${navItemBase} ${idleClass} py-2 text-[12.5px]`}
        >
          <div className="flex items-center gap-2.5">
            <HelpCircle className="w-4 h-4 text-slate-400" />
            <span>Ayuda</span>
          </div>
        </button>
      </div>
    </aside>
  );
};
