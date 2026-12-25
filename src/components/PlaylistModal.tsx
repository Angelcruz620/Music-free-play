import React, { useState } from 'react';
import { X, ListMusic, Plus, Check } from 'lucide-react';
import { Playlist, Track } from '../types/music';

interface PlaylistModalProps {
  isOpen: boolean;
  onClose: () => void;
  playlists: Playlist[];
  trackToAddTo?: Track | null;
  onCreatePlaylist: (name: string, description?: string) => void;
  onToggleTrackInPlaylist: (playlistId: string, trackId: string) => void;
}

export const PlaylistModal: React.FC<PlaylistModalProps> = ({
  isOpen,
  onClose,
  playlists,
  trackToAddTo,
  onCreatePlaylist,
  onToggleTrackInPlaylist,
}) => {
  const [newTitle, setNewTitle] = useState('');
  const [newDescription, setNewDescription] = useState('');
  const [isCreating, setIsCreating] = useState(false);

  if (!isOpen) return null;

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    onCreatePlaylist(newTitle.trim(), newDescription.trim());
    setNewTitle('');
    setNewDescription('');
    setIsCreating(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-200">
      <div className="relative w-full max-w-md rounded-3xl glass-panel border border-cyan-500/30 shadow-2xl overflow-hidden p-6">
        <div className="flex items-center justify-between pb-4 mb-4 border-b border-cyan-500/20">
          <div className="flex items-center gap-2.5">
            <ListMusic className="w-5 h-5 text-[#0becd5]" />
            <h3 className="text-base font-bold text-white">
              {trackToAddTo ? `Añadir a lista` : `Gestionar Listas`}
            </h3>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-xl text-slate-400 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {trackToAddTo && (
          <div className="p-3 mb-4 rounded-xl bg-slate-900/60 border border-white/5 flex items-center gap-3">
            <img
              src={trackToAddTo.coverUrl}
              alt={trackToAddTo.title}
              className="w-10 h-10 rounded-lg object-cover"
            />
            <div className="min-w-0">
              <div className="text-xs font-semibold text-white truncate">{trackToAddTo.title}</div>
              <div className="text-[11px] text-slate-400 truncate">{trackToAddTo.artist}</div>
            </div>
          </div>
        )}

        {/* Existing Playlists Selection */}
        {trackToAddTo && (
          <div className="space-y-1.5 mb-4 max-h-52 overflow-y-auto pr-1">
            <div className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider mb-2">
              Selecciona una o más listas
            </div>
            {playlists.map((playlist) => {
              const containsTrack = playlist.trackIds.includes(trackToAddTo.id);
              return (
                <button
                  key={playlist.id}
                  onClick={() => onToggleTrackInPlaylist(playlist.id, trackToAddTo.id)}
                  className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-medium transition-all text-left cursor-pointer ${
                    containsTrack
                      ? 'bg-cyan-500/20 text-[#0becd5] border border-cyan-500/40'
                      : 'glass-card text-slate-300 hover:text-white'
                  }`}
                >
                  <div className="truncate">
                    <span className="font-semibold block truncate">{playlist.name}</span>
                    <span className="text-[10px] text-slate-400">
                      {playlist.trackIds.length} {playlist.trackIds.length === 1 ? 'canción' : 'canciones'}
                    </span>
                  </div>
                  <div className={`w-5 h-5 rounded-md flex items-center justify-center ${
                    containsTrack ? 'bg-[#0becd5] text-[#05070c]' : 'border border-white/20'
                  }`}>
                    {containsTrack && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                  </div>
                </button>
              );
            })}
          </div>
        )}

        {/* Toggle Form to Create New Playlist */}
        {!isCreating ? (
          <button
            onClick={() => setIsCreating(true)}
            className="w-full py-2.5 px-4 rounded-xl border border-dashed border-cyan-500/40 text-cyan-400 hover:text-[#0becd5] hover:bg-cyan-500/10 text-xs font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Crear nueva lista de reproducción</span>
          </button>
        ) : (
          <form onSubmit={handleCreate} className="space-y-3 pt-2">
            <div>
              <label className="text-[11px] font-semibold text-slate-300 mb-1 block">
                Nombre de la lista
              </label>
              <input
                type="text"
                required
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                placeholder="Ej. Mis Éxitos 2026, Gym, Nocturna..."
                className="w-full px-3 py-2 text-xs rounded-xl glass-input text-white placeholder-slate-500 focus:outline-none"
                autoFocus
              />
            </div>
            <div>
              <label className="text-[11px] font-semibold text-slate-300 mb-1 block">
                Descripción (opcional)
              </label>
              <input
                type="text"
                value={newDescription}
                onChange={(e) => setNewDescription(e.target.value)}
                placeholder="Breve detalle sobre esta lista..."
                className="w-full px-3 py-2 text-xs rounded-xl glass-input text-white placeholder-slate-500 focus:outline-none"
              />
            </div>
            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setIsCreating(false)}
                className="px-3 py-2 text-xs text-slate-400 hover:text-white cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="px-4 py-2 text-xs font-semibold text-[#05070c] bg-gradient-to-r from-[#1bc4bc] to-[#0becd5] rounded-xl hover:brightness-110 active:scale-95 transition-all cursor-pointer shadow-md shadow-cyan-500/20"
              >
                Guardar Lista
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
