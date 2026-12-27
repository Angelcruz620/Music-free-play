export interface Track {
  id: string;
  title: string;
  artist: string;
  album?: string;
  duration: number; // in seconds
  coverUrl: string;
  source: 'local' | 'youtube' | 'stream';
  audioUrl?: string; // Blob URL or direct stream link
  youtubeId?: string;
  altYoutubeIds?: string[]; // Backup embeddable full-length YouTube IDs (e.g. lyric/audio videos)
  isPreview?: boolean; // True when only a 30s preview clip is available
  genre?: string;
  year?: number;
  fileName?: string;
  isFavorite?: boolean;
  isTrending?: boolean;
  isQuickPick?: boolean;
  isExplicit?: boolean;
  plays?: string;
  bpm?: number;
  rhythm?: string;
  mood?: string;
  addedAt: number;
}

export interface TrendingArtist {
  id: string;
  name: string;
  genre: string;
  avatarUrl: string;
  monthlyListeners: string;
  badge?: string;
}

export interface Playlist {
  id: string;
  name: string;
  description?: string;
  coverUrl?: string;
  trackIds: string[];
  createdAt: number;
  updatedAt: number;
  isDefault?: boolean;
}

export interface LyricLine {
  id: number;
  time: number; // start time in seconds
  endTime: number; // end time in seconds
  text: string;
  isSectionHeader?: boolean;
}

export interface LyricsResponse {
  lyrics?: string;
  syncedLyrics?: string;
  source?: 'builtin' | 'lrclib' | 'lyrics.ovh';
  error?: string;
}

export type ViewMode = 'explore' | 'local' | 'favorites' | 'playlists' | 'playlist-detail';

export type QuickFilterTab = 'all' | 'similar' | 'trending' | 'same-artist';

export interface SearchFilters {
  query: string;
  genre: string;
  artist: string;
  source: 'all' | 'local' | 'youtube';
  quickTab?: QuickFilterTab;
}
