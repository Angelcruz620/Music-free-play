import React from 'react';
import { Compass, HardDrive, Heart, ListMusic } from 'lucide-react';
import { ViewMode } from '../types/music';

interface MobileBottomNavProps {
  currentView: ViewMode;
  onSelectView: (view: ViewMode) => void;
  localCount: number;
  favoritesCount: number;
}

export const MobileBottomNav: React.FC<MobileBottomNavProps> = ({
  currentView,
  onSelectView,
  localCount,
  favoritesCount,
}) => {
  return (
    <div className="lg:hidden fixed bottom-0 left-0 right-0 z-30 h-[58px] bg-[#0b131d]/98 backdrop-blur-xl border-t border-white/[0.08] px-2 flex items-center select-none shadow-2xl">
      <div className="grid grid-cols-4 items-center w-full max-w-md mx-auto">
        <button
          onClick={() => onSelectView('explore')}
          className={`flex flex-col items-center justify-center min-h-[44px] py-1 transition-colors cursor-pointer ${
            currentView === 'explore' ? 'text-[#0becd5]' : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <Compass className="w-5 h-5" />
          <span className="text-[10px] font-medium tracking-tight mt-1">Explorar</span>
        </button>

        <button
          onClick={() => onSelectView('local')}
          className={`relative flex flex-col items-center justify-center min-h-[44px] py-1 transition-colors cursor-pointer ${
            currentView === 'local' ? 'text-[#0becd5]' : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <div className="relative">
            <HardDrive className="w-5 h-5" />
            {localCount > 0 && (
              <span className="absolute -top-1 -right-2 px-1 text-[9px] font-bold bg-[#1bc4bc] text-[#05070c] rounded-full">
                {localCount > 99 ? '99+' : localCount}
              </span>
            )}
          </div>
          <span className="text-[10px] font-medium tracking-tight mt-1">Local</span>
        </button>

        <button
          onClick={() => onSelectView('favorites')}
          className={`relative flex flex-col items-center justify-center min-h-[44px] py-1 transition-colors cursor-pointer ${
            currentView === 'favorites' ? 'text-[#0becd5]' : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <div className="relative">
            <Heart className="w-5 h-5" />
            {favoritesCount > 0 && (
              <span className="absolute -top-1 -right-2 px-1 text-[9px] font-bold bg-[#1bc4bc] text-[#05070c] rounded-full">
                {favoritesCount > 99 ? '99+' : favoritesCount}
              </span>
            )}
          </div>
          <span className="text-[10px] font-medium tracking-tight mt-1">Favoritos</span>
        </button>

        <button
          onClick={() => onSelectView('playlists')}
          className={`flex flex-col items-center justify-center min-h-[44px] py-1 transition-colors cursor-pointer ${
            currentView === 'playlists' || currentView === 'playlist-detail'
              ? 'text-[#0becd5]'
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <ListMusic className="w-5 h-5" />
          <span className="text-[10px] font-medium tracking-tight mt-1">Listas</span>
        </button>
      </div>
    </div>
  );
};
