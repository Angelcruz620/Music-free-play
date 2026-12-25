import React, { useState } from 'react';
import { X, KeyRound, Check, ExternalLink, ShieldCheck } from 'lucide-react';
import { getStoredYouTubeKey, saveYouTubeKey } from '../services/youtubeService';

interface ApiKeyModalProps {
  isOpen: boolean;
  onClose: () => void;
  onKeySaved: () => void;
}

export const ApiKeyModal: React.FC<ApiKeyModalProps> = ({ isOpen, onClose, onKeySaved }) => {
  const [apiKey, setApiKey] = useState(() => getStoredYouTubeKey());
  const [savedSuccess, setSavedSuccess] = useState(false);

  if (!isOpen) return null;

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    saveYouTubeKey(apiKey);
    setSavedSuccess(true);
    setTimeout(() => {
      setSavedSuccess(false);
      onKeySaved();
      onClose();
    }, 1200);
  };

  const handleClear = () => {
    saveYouTubeKey('');
    setApiKey('');
    setSavedSuccess(true);
    setTimeout(() => {
      setSavedSuccess(false);
      onKeySaved();
    }, 1000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-200">
      <div className="relative w-full max-w-md rounded-3xl glass-panel border border-cyan-500/30 shadow-2xl overflow-hidden p-6">
        <div className="flex items-center justify-between pb-4 mb-4 border-b border-cyan-500/20">
          <div className="flex items-center gap-2.5">
            <KeyRound className="w-5 h-5 text-[#0becd5]" />
            <h3 className="text-base font-bold text-white">YouTube Data API v3</h3>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-xl text-slate-400 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="space-y-4">
          <div className="p-3.5 rounded-2xl bg-cyan-950/30 border border-cyan-500/20 text-xs text-slate-300 leading-relaxed">
            <div className="flex items-center gap-1.5 font-semibold text-[#0becd5] mb-1">
              <ShieldCheck className="w-4 h-4" />
              <span>Opcional y Privado</span>
            </div>
            La clave de YouTube Data API v3 te permite buscar libremente millones de canciones y vídeos oficiales en tiempo real desde la plataforma. Se guarda únicamente en tu navegador.
          </div>

          <form onSubmit={handleSave} className="space-y-4">
            <div>
              <label className="text-[11px] font-semibold text-slate-300 mb-1.5 block">
                Tu clave de YouTube Data API v3 (opcional)
              </label>
              <input
                type="password"
                value={apiKey}
                onChange={(e) => setApiKey(e.target.value)}
                placeholder="AIzaSy..."
                className="w-full px-3.5 py-2.5 text-xs rounded-xl glass-input text-white placeholder-slate-500 font-mono focus:outline-none"
              />
            </div>

            <div className="flex items-center justify-between text-xs text-slate-400">
              <a
                href="https://console.cloud.google.com/apis/credentials"
                target="_blank"
                rel="noreferrer"
                className="text-cyan-400 hover:text-[#0becd5] inline-flex items-center gap-1 hover:underline"
              >
                <span>Obtener clave gratis en Google Cloud</span>
                <ExternalLink className="w-3 h-3" />
              </a>

              {apiKey && (
                <button
                  type="button"
                  onClick={handleClear}
                  className="text-red-400 hover:text-red-300 cursor-pointer"
                >
                  Eliminar clave
                </button>
              )}
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={onClose}
                className="px-3.5 py-2 text-xs text-slate-400 hover:text-white cursor-pointer"
              >
                Cerrar
              </button>
              <button
                type="submit"
                className="px-5 py-2 text-xs font-semibold text-[#05070c] bg-gradient-to-r from-[#1bc4bc] to-[#0becd5] rounded-xl hover:brightness-110 active:scale-95 transition-all cursor-pointer shadow-md shadow-cyan-500/20 flex items-center gap-1.5"
              >
                {savedSuccess ? (
                  <>
                    <Check className="w-4 h-4 text-[#05070c]" />
                    <span>¡Guardado!</span>
                  </>
                ) : (
                  <span>Guardar Clave</span>
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};
