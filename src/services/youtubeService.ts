import { Track, TrendingArtist } from '../types/music';

const YT_STORAGE_KEY = 'cyanpulse_youtube_api_key';

export function getStoredYouTubeKey(): string {
  try {
    return localStorage.getItem(YT_STORAGE_KEY) || '';
  } catch {
    return '';
  }
}

export function saveYouTubeKey(key: string): void {
  try {
    localStorage.setItem(YT_STORAGE_KEY, key.trim());
  } catch (err) {
    console.error('Error guardando YouTube API Key:', err);
  }
}

// Artistas del momento y en tendencia
export const TRENDING_ARTISTS: TrendingArtist[] = [
  {
    id: 'art-josean-log',
    name: 'Jósean Log',
    genre: 'Indie / Acoustic',
    avatarUrl: 'https://i.ytimg.com/vi/pCPYb7KPoUc/hqdefault.jpg',
    monthlyListeners: '6.8 M',
    badge: 'Tendencia Indie',
  },
  {
    id: 'art-alan-walker',
    name: 'Alan Walker',
    genre: 'EDM / Electro',
    avatarUrl: 'https://i.ytimg.com/vi/60ItHLz5WEA/hqdefault.jpg',
    monthlyListeners: '38.4 M',
    badge: 'Top 10 Global',
  },
  {
    id: 'art-the-weeknd',
    name: 'The Weeknd',
    genre: 'Synthwave / Pop',
    avatarUrl: 'https://i.ytimg.com/vi/4NRXx6U8ABQ/hqdefault.jpg',
    monthlyListeners: '105.2 M',
    badge: '#1 Mundial',
  },
  {
    id: 'art-ed-sheeran',
    name: 'Ed Sheeran',
    genre: 'Pop / Acoustic',
    avatarUrl: 'https://i.ytimg.com/vi/JGwWNGJdvx8/hqdefault.jpg',
    monthlyListeners: '82.6 M',
    badge: 'Favorito',
  },
  {
    id: 'art-dua-lipa',
    name: 'Dua Lipa',
    genre: 'Dance-Pop',
    avatarUrl: 'https://i.ytimg.com/vi/TUVcZfQe-Kw/hqdefault.jpg',
    monthlyListeners: '74.1 M',
    badge: 'Tendencia',
  },
  {
    id: 'art-bad-bunny',
    name: 'Bad Bunny',
    genre: 'Latino / Urbano',
    avatarUrl: 'https://i.ytimg.com/vi/Cr8K88UcO0s/hqdefault.jpg',
    monthlyListeners: '69.8 M',
    badge: 'Top Latino',
  },
  {
    id: 'art-billie-eilish',
    name: 'Billie Eilish',
    genre: 'Alt-Pop / Indie',
    avatarUrl: 'https://i.ytimg.com/vi/V9PVRfjEBTI/hqdefault.jpg',
    monthlyListeners: '64.5 M',
    badge: 'Viral',
  },
  {
    id: 'art-arctic-monkeys',
    name: 'Arctic Monkeys',
    genre: 'Rock / Indie',
    avatarUrl: 'https://i.ytimg.com/vi/bpOSxM0rNPM/hqdefault.jpg',
    monthlyListeners: '54.2 M',
    badge: 'Rock Clásico',
  },
];

// Catálogo curado multi-género con IDs reales de YouTube verificados, BPM, ritmo y ambiente
export const CURATED_ONLINE_TRACKS: Track[] = [
  // --- Indie / Acoustic / Alternativo en Español & Inglés ---
  {
    id: 'qp-doma',
    title: 'Doma',
    artist: 'Jósean Log',
    album: 'Háblate de Mí',
    duration: 189,
    genre: 'Acoustic / Indie',
    year: 2018,
    source: 'youtube',
    isTrending: true,
    isQuickPick: true,
    plays: '289 M reprod.',
    bpm: 108,
    rhythm: 'indie-acoustic',
    mood: 'melodic',
    coverUrl: 'https://i.ytimg.com/vi/pCPYb7KPoUc/hqdefault.jpg',
    youtubeId: 'pCPYb7KPoUc',
    altYoutubeIds: ['FI7VbumSoJk'],
    addedAt: 1700000000020,
  },
  {
    id: 'online-chachacha',
    title: 'Chachachá',
    artist: 'Jósean Log',
    album: 'Háblate de Mí',
    duration: 216,
    genre: 'Acoustic / Indie',
    year: 2016,
    source: 'youtube',
    isTrending: true,
    isQuickPick: true,
    plays: '410 M reprod.',
    bpm: 112,
    rhythm: 'indie-acoustic',
    mood: 'warm',
    coverUrl: 'https://i.ytimg.com/vi/sDMxQF18yvA/hqdefault.jpg',
    youtubeId: 'sDMxQF18yvA',
    altYoutubeIds: ['bBbTuxV0RqA'],
    addedAt: 1700000000850,
  },
  {
    id: 'indie-san-lucas',
    title: 'San Lucas',
    artist: 'Kevin Kaarl',
    album: 'San Lucas',
    duration: 245,
    genre: 'Acoustic / Indie',
    year: 2019,
    source: 'youtube',
    isTrending: true,
    isQuickPick: true,
    plays: '320 M reprod.',
    bpm: 105,
    rhythm: 'indie-acoustic',
    mood: 'warm',
    coverUrl: 'https://i.ytimg.com/vi/7-Ikexq03O0/hqdefault.jpg',
    youtubeId: '7-Ikexq03O0',
    altYoutubeIds: ['RCpg9ZEzFts'],
    addedAt: 1700000001100,
  },
  {
    id: 'indie-fuentes-de-ortiz',
    title: 'Fuentes de Ortiz',
    artist: 'Ed Maverick',
    album: 'Mix pa llorar en tu cuarto',
    duration: 207,
    genre: 'Acoustic / Indie',
    year: 2018,
    source: 'youtube',
    isTrending: true,
    plays: '510 M reprod.',
    bpm: 102,
    rhythm: 'indie-acoustic',
    mood: 'melancholic',
    coverUrl: 'https://i.ytimg.com/vi/PaoCQHwTPg4/hqdefault.jpg',
    youtubeId: 'PaoCQHwTPg4',
    addedAt: 1700000001150,
  },
  {
    id: 'indie-brillas',
    title: 'Brillas',
    artist: 'León Larregui',
    album: 'Solstis',
    duration: 224,
    genre: 'Indie / Pop',
    year: 2012,
    source: 'youtube',
    isTrending: true,
    plays: '480 M reprod.',
    bpm: 110,
    rhythm: 'indie-acoustic',
    mood: 'romantic',
    coverUrl: 'https://i.ytimg.com/vi/Mcj75l2gJcY/hqdefault.jpg',
    youtubeId: 'NiCm2DNGnn0',
    altYoutubeIds: ['Mcj75l2gJcY'],
    addedAt: 1700000001200,
  },
  {
    id: 'indie-hasta-la-raiz',
    title: 'Hasta la Raíz',
    artist: 'Natalia Lafourcade',
    album: 'Hasta la Raíz',
    duration: 222,
    genre: 'Acoustic / Folk',
    year: 2015,
    source: 'youtube',
    isTrending: true,
    plays: '630 M reprod.',
    bpm: 116,
    rhythm: 'indie-acoustic',
    mood: 'warm',
    coverUrl: 'https://i.ytimg.com/vi/IKmPci5VXz0/hqdefault.jpg',
    youtubeId: 'Zx8wsNVE9fc',
    altYoutubeIds: ['IKmPci5VXz0'],
    addedAt: 1700000001250,
  },

  // --- Latin / Regional / Urbano / Reggaeton ---
  {
    id: 'qp-tu-boda',
    title: 'Tu Boda',
    artist: 'Oscar Maydon y Fuerza Regida',
    album: 'Tu Boda',
    duration: 215,
    genre: 'Latin / Regional',
    year: 2024,
    source: 'youtube',
    isTrending: true,
    isQuickPick: true,
    isExplicit: true,
    plays: '310 M reprod.',
    bpm: 118,
    rhythm: 'regional-corrido',
    mood: 'melodic',
    coverUrl: 'https://i.ytimg.com/vi/_ymicn0_GYc/hqdefault.jpg',
    youtubeId: '9ZHuaIXW9vk',
    altYoutubeIds: ['_ymicn0_GYc'],
    addedAt: 1700000000010,
  },
  {
    id: 'qp-loco',
    title: 'Loco',
    artist: 'Neton Vega',
    album: 'Loco',
    duration: 187,
    genre: 'Latin / Regional',
    year: 2024,
    source: 'youtube',
    isQuickPick: true,
    isTrending: true,
    plays: '461 M reprod.',
    bpm: 120,
    rhythm: 'regional-corrido',
    mood: 'energetic',
    coverUrl: 'https://i.ytimg.com/vi/z7-bDzJbtis/hqdefault.jpg',
    youtubeId: 'S8tyDmltlNk',
    altYoutubeIds: ['z7-bDzJbtis'],
    addedAt: 1700000000092,
  },
  {
    id: 'qp-una-en-un-millon',
    title: 'Una en un Millón',
    artist: 'Alexis y Fido',
    album: 'Una en un Millón',
    duration: 208,
    genre: 'Latin / Urbano',
    year: 2016,
    source: 'youtube',
    isQuickPick: true,
    plays: '542 M reprod.',
    bpm: 96,
    rhythm: 'dembow-urbano',
    mood: 'party',
    coverUrl: 'https://i.ytimg.com/vi/HLODpE__LZE/hqdefault.jpg',
    youtubeId: 'B8B74zLyW0o',
    altYoutubeIds: ['HLODpE__LZE'],
    addedAt: 1700000000040,
  },
  {
    id: 'qp-por-que-te-demoras',
    title: '¿Por Qué Te Demoras?',
    artist: 'Plan B',
    album: 'House Of Pleasure',
    duration: 190,
    genre: 'Latin / Urbano',
    year: 2010,
    source: 'youtube',
    isQuickPick: true,
    plays: '383 M reprod.',
    bpm: 94,
    rhythm: 'dembow-urbano',
    mood: 'party',
    coverUrl: 'https://i.ytimg.com/vi/eP7XX6YtUqo/hqdefault.jpg',
    youtubeId: 'j1bT_gNt5OY',
    altYoutubeIds: ['eP7XX6YtUqo'],
    addedAt: 1700000000070,
  },
  {
    id: 'latin-provenza',
    title: 'PROVENZA',
    artist: 'KAROL G',
    album: 'MAÑANA SERÁ BONITO',
    duration: 208,
    genre: 'Latin / Urbano',
    year: 2022,
    source: 'youtube',
    isTrending: true,
    isQuickPick: true,
    plays: '1.2 B reprod.',
    bpm: 111,
    rhythm: 'dembow-urbano',
    mood: 'warm',
    coverUrl: 'https://i.ytimg.com/vi/ca48oMV59LU/hqdefault.jpg',
    youtubeId: 'nLSY81D-m3A',
    altYoutubeIds: ['ca48oMV59LU'],
    addedAt: 1700000001300,
  },
  {
    id: 'latin-todo-de-ti',
    title: 'Todo De Ti',
    artist: 'Rauw Alejandro',
    album: 'VICE VERSA',
    duration: 200,
    genre: 'Latin / Pop',
    year: 2021,
    source: 'youtube',
    isTrending: true,
    plays: '980 M reprod.',
    bpm: 128,
    rhythm: 'pop-groove',
    mood: 'energetic',
    coverUrl: 'https://i.ytimg.com/vi/CFPLIaMpGrY/hqdefault.jpg',
    youtubeId: '597KKUepNM4',
    altYoutubeIds: ['CFPLIaMpGrY'],
    addedAt: 1700000001350,
  },
  {
    id: 'online-titi-me-pregunto',
    title: 'Tití Me Preguntó',
    artist: 'Bad Bunny',
    album: 'Un Verano Sin Ti',
    duration: 244,
    genre: 'Latin / Urbano',
    year: 2022,
    source: 'youtube',
    isTrending: true,
    isExplicit: true,
    plays: '1.5 B reprod.',
    bpm: 107,
    rhythm: 'dembow-urbano',
    mood: 'party',
    coverUrl: 'https://i.ytimg.com/vi/Cr8K88UcO0s/hqdefault.jpg',
    youtubeId: 'qBUKfQRbzuk',
    altYoutubeIds: ['Cr8K88UcO0s'],
    addedAt: 1700000000950,
  },
  {
    id: 'online-dakiti',
    title: 'DÁKITI',
    artist: 'Bad Bunny & Jhay Cortez',
    album: 'El Último Tour Del Mundo',
    duration: 205,
    genre: 'Latin / Urbano',
    year: 2020,
    source: 'youtube',
    isTrending: true,
    plays: '1.9 B reprod.',
    bpm: 110,
    rhythm: 'dembow-urbano',
    mood: 'chill',
    coverUrl: 'https://i.ytimg.com/vi/TmKh7lAwnBI/hqdefault.jpg',
    youtubeId: '30YlLGeUReY',
    altYoutubeIds: ['TmKh7lAwnBI'],
    addedAt: 1700000001000,
  },
  {
    id: 'online-despacito',
    title: 'Despacito',
    artist: 'Luis Fonsi & Daddy Yankee',
    album: 'Vida',
    duration: 229,
    genre: 'Latin / Pop',
    year: 2017,
    source: 'youtube',
    isTrending: true,
    plays: '8.4 B reprod.',
    bpm: 89,
    rhythm: 'dembow-urbano',
    mood: 'party',
    coverUrl: 'https://i.ytimg.com/vi/kJQP7kiw5Fk/hqdefault.jpg',
    youtubeId: '1Tx_pPB2mU8',
    altYoutubeIds: ['kJQP7kiw5Fk'],
    addedAt: 1700000001050,
  },
  {
    id: 'qp-pelotero-a-la-bola',
    title: 'Pelotero A La Bola',
    artist: '8Uno y Airam Páez',
    album: 'Pelotero A La Bola',
    duration: 172,
    genre: 'Latin / Urbano',
    year: 2023,
    source: 'youtube',
    isQuickPick: true,
    isExplicit: true,
    plays: '41 M reprod.',
    bpm: 98,
    rhythm: 'dembow-urbano',
    mood: 'party',
    coverUrl: 'https://i.ytimg.com/vi/NOBTVEAeo_g/hqdefault.jpg',
    youtubeId: 'NOBTVEAeo_g',
    addedAt: 1700000000085,
  },

  // --- Pop / Dance-Pop / Alt-Pop ---
  {
    id: 'qp-gangnam-style',
    title: 'Gangnam Style',
    artist: 'PSY',
    album: 'PSY 6 (Six Rules), Pt. 1',
    duration: 219,
    genre: 'Dance-Pop / K-Pop',
    year: 2012,
    source: 'youtube',
    isTrending: true,
    isQuickPick: true,
    plays: '5.3 B reprod.',
    bpm: 132,
    rhythm: 'four-on-the-floor',
    mood: 'party',
    coverUrl: 'https://i.ytimg.com/vi/9bZkp7q19f0/hqdefault.jpg',
    youtubeId: 'iSF26HsmeRI',
    altYoutubeIds: ['9bZkp7q19f0'],
    addedAt: 1700000000030,
  },
  {
    id: 'online-shape-of-you',
    title: 'Shape of You',
    artist: 'Ed Sheeran',
    album: '÷ (Divide)',
    duration: 234,
    genre: 'Pop',
    year: 2017,
    source: 'youtube',
    isTrending: true,
    isQuickPick: true,
    plays: '4.1 B reprod.',
    bpm: 96,
    rhythm: 'pop-groove',
    mood: 'warm',
    coverUrl: 'https://i.ytimg.com/vi/JGwWNGJdvx8/hqdefault.jpg',
    youtubeId: 'liTfD88dbCo',
    altYoutubeIds: ['JGwWNGJdvx8'],
    addedAt: 1700000000600,
  },
  {
    id: 'online-levitating',
    title: 'Levitating',
    artist: 'Dua Lipa',
    album: 'Future Nostalgia',
    duration: 204,
    genre: 'Dance-Pop',
    year: 2020,
    source: 'youtube',
    isTrending: true,
    isQuickPick: true,
    plays: '2.1 B reprod.',
    bpm: 103,
    rhythm: 'pop-groove',
    mood: 'energetic',
    coverUrl: 'https://i.ytimg.com/vi/TUVcZfQe-Kw/hqdefault.jpg',
    youtubeId: 'MMOqfBLWxH8',
    altYoutubeIds: ['TUVcZfQe-Kw'],
    addedAt: 1700000000800,
  },
  {
    id: 'pop-get-lucky',
    title: 'Get Lucky',
    artist: 'Daft Punk & Pharrell Williams',
    album: 'Random Access Memories',
    duration: 248,
    genre: 'Pop / Funk',
    year: 2013,
    source: 'youtube',
    isTrending: true,
    plays: '1.1 B reprod.',
    bpm: 116,
    rhythm: 'pop-groove',
    mood: 'energetic',
    coverUrl: 'https://i.ytimg.com/vi/5NV6Rdv1a3I/hqdefault.jpg',
    youtubeId: '5glDAaCaazc',
    altYoutubeIds: ['5NV6Rdv1a3I'],
    addedAt: 1700000001400,
  },
  {
    id: 'online-birds-of-a-feather',
    title: 'BIRDS OF A FEATHER',
    artist: 'Billie Eilish',
    album: 'HIT ME HARD AND SOFT',
    duration: 210,
    genre: 'Pop / Alt-Pop',
    year: 2024,
    source: 'youtube',
    isTrending: true,
    isQuickPick: true,
    plays: '1.6 B reprod.',
    bpm: 105,
    rhythm: 'pop-groove',
    mood: 'romantic',
    coverUrl: 'https://i.ytimg.com/vi/V9PVRfjEBTI/hqdefault.jpg',
    youtubeId: 'G2gf16_2JHs',
    altYoutubeIds: ['V9PVRfjEBTI'],
    addedAt: 1700000000900,
  },

  // --- Synthwave / Electronic / EDM / Phonk ---
  {
    id: 'online-blinding-lights',
    title: 'Blinding Lights',
    artist: 'The Weeknd',
    album: 'After Hours',
    duration: 200,
    genre: 'Synthwave / Pop',
    year: 2019,
    source: 'youtube',
    isTrending: true,
    isQuickPick: true,
    plays: '4.5 B reprod.',
    bpm: 171,
    rhythm: 'synth-pulse',
    mood: 'energetic',
    coverUrl: 'https://i.ytimg.com/vi/4NRXx6U8ABQ/hqdefault.jpg',
    youtubeId: 'XwxLwG2_Sxk',
    altYoutubeIds: ['4NRXx6U8ABQ'],
    addedAt: 1700000000700,
  },
  {
    id: 'synth-nightcall',
    title: 'Nightcall',
    artist: 'Kavinsky',
    album: 'OutRun',
    duration: 258,
    genre: 'Synthwave / Electronic',
    year: 2010,
    source: 'youtube',
    isTrending: true,
    plays: '420 M reprod.',
    bpm: 91,
    rhythm: 'synth-pulse',
    mood: 'melancholic',
    coverUrl: 'https://i.ytimg.com/vi/MV_3Dpw-BRY/hqdefault.jpg',
    youtubeId: 'MV_3Dpw-BRY',
    addedAt: 1700000001450,
  },
  {
    id: 'synth-midnight-city',
    title: 'Midnight City',
    artist: 'M83',
    album: "Hurry Up, We're Dreaming",
    duration: 243,
    genre: 'Synthwave / Indie',
    year: 2011,
    source: 'youtube',
    isTrending: true,
    plays: '950 M reprod.',
    bpm: 105,
    rhythm: 'synth-pulse',
    mood: 'energetic',
    coverUrl: 'https://i.ytimg.com/vi/dX3k_QDnzHE/hqdefault.jpg',
    youtubeId: 'dX3k_QDnzHE',
    addedAt: 1700000001500,
  },
  {
    id: 'online-faded',
    title: 'Faded',
    artist: 'Alan Walker',
    album: 'Different World',
    duration: 213,
    genre: 'Electronic / EDM',
    year: 2015,
    source: 'youtube',
    isTrending: true,
    plays: '3.7 B reprod.',
    bpm: 90,
    rhythm: 'four-on-the-floor',
    mood: 'melancholic',
    coverUrl: 'https://i.ytimg.com/vi/60ItHLz5WEA/hqdefault.jpg',
    youtubeId: '60ItHLz5WEA',
    addedAt: 1700000000250,
  },
  {
    id: 'online-alone2',
    title: 'Alone, Pt. II',
    artist: 'Alan Walker & Ava Max',
    album: 'World of Walker',
    duration: 179,
    genre: 'Electronic / Pop',
    year: 2019,
    source: 'youtube',
    isTrending: true,
    plays: '360 M reprod.',
    bpm: 88,
    rhythm: 'four-on-the-floor',
    mood: 'melancholic',
    coverUrl: 'https://i.ytimg.com/vi/HhjHYkPQ8F0/hqdefault.jpg',
    youtubeId: 'HhjHYkPQ8F0',
    addedAt: 1700000000200,
  },
  {
    id: 'qp-ignite-seungri',
    title: 'Ignite (feat. Alan Walker, Julie Bergan & Seungri)',
    artist: 'K-391',
    album: 'Ignite',
    duration: 210,
    genre: 'Electronic / EDM',
    year: 2018,
    source: 'youtube',
    isQuickPick: true,
    isTrending: true,
    plays: '918 M reprod.',
    bpm: 100,
    rhythm: 'four-on-the-floor',
    mood: 'energetic',
    coverUrl: 'https://i.ytimg.com/vi/Az-mGR-CehY/hqdefault.jpg',
    youtubeId: 'Az-mGR-CehY',
    addedAt: 1700000000095,
  },
  {
    id: 'online-heroes-tonight',
    title: 'Heroes Tonight',
    artist: 'Janji & Johnning',
    album: 'NCS Release',
    duration: 208,
    genre: 'Electronic / Melodic',
    year: 2015,
    source: 'youtube',
    isTrending: true,
    plays: '330 M reprod.',
    bpm: 128,
    rhythm: 'four-on-the-floor',
    mood: 'energetic',
    coverUrl: 'https://i.ytimg.com/vi/3nQNiWdeH2Q/hqdefault.jpg',
    youtubeId: '3nQNiWdeH2Q',
    addedAt: 1700000000400,
  },
  {
    id: 'online-fearless',
    title: 'Fearless Pt. II',
    artist: 'Lost Sky & Chris Linton',
    album: 'NCS Legends',
    duration: 194,
    genre: 'Electronic / Trap',
    year: 2017,
    source: 'youtube',
    isTrending: true,
    plays: '270 M reprod.',
    bpm: 125,
    rhythm: 'four-on-the-floor',
    mood: 'intense',
    coverUrl: 'https://i.ytimg.com/vi/S19UcWdOA-I/hqdefault.jpg',
    youtubeId: 'S19UcWdOA-I',
    addedAt: 1700000000500,
  },
  {
    id: 'online-on-and-on',
    title: 'On & On',
    artist: 'Cartoon, Jéja & Daniel Levi',
    album: 'NCS Release',
    duration: 208,
    genre: 'Electronic / Pop',
    year: 2015,
    source: 'youtube',
    isTrending: true,
    plays: '520 M reprod.',
    bpm: 174,
    rhythm: 'four-on-the-floor',
    mood: 'energetic',
    coverUrl: 'https://i.ytimg.com/vi/K4DyBUG242c/hqdefault.jpg',
    youtubeId: 'K4DyBUG242c',
    addedAt: 1700000000550,
  },
  {
    id: 'online-luz-roja',
    title: 'LUZ ROJA (Sped Up)',
    artist: 'bxkq',
    album: 'LUZ ROJA',
    duration: 123,
    genre: 'Electronic / Phonk',
    year: 2024,
    source: 'youtube',
    isTrending: true,
    plays: '95 M reprod.',
    bpm: 138,
    rhythm: 'synth-pulse',
    mood: 'intense',
    coverUrl: 'https://i.ytimg.com/vi/SXVjvyInkYE/hqdefault.jpg',
    youtubeId: 'SXVjvyInkYE',
    addedAt: 1700000000300,
  },

  // --- Rock / Alternative ---
  {
    id: 'rock-do-i-wanna-know',
    title: 'Do I Wanna Know?',
    artist: 'Arctic Monkeys',
    album: 'AM',
    duration: 272,
    genre: 'Rock / Indie',
    year: 2013,
    source: 'youtube',
    isTrending: true,
    plays: '1.7 B reprod.',
    bpm: 85,
    rhythm: 'rock-groove',
    mood: 'intense',
    coverUrl: 'https://i.ytimg.com/vi/bpOSxM0rNPM/hqdefault.jpg',
    youtubeId: 'PUL2mVdt3xo',
    altYoutubeIds: ['bpOSxM0rNPM'],
    addedAt: 1700000001550,
  },
  {
    id: 'rock-de-musica-ligera',
    title: 'De Música Ligera',
    artist: 'Soda Stereo',
    album: 'Canción Animal',
    duration: 212,
    genre: 'Rock / Rock en Español',
    year: 1990,
    source: 'youtube',
    isTrending: true,
    plays: '610 M reprod.',
    bpm: 124,
    rhythm: 'rock-groove',
    mood: 'energetic',
    coverUrl: 'https://i.ytimg.com/vi/T_FkEw27XJ0/hqdefault.jpg',
    youtubeId: 'VwTQ6Mt2kt4',
    altYoutubeIds: ['T_FkEw27XJ0'],
    addedAt: 1700000001600,
  },
  {
    id: 'rock-viva-la-vida',
    title: 'Viva La Vida',
    artist: 'Coldplay',
    album: 'Viva la Vida',
    duration: 242,
    genre: 'Rock / Alt-Pop',
    year: 2008,
    source: 'youtube',
    isTrending: true,
    plays: '1.9 B reprod.',
    bpm: 138,
    rhythm: 'rock-groove',
    mood: 'energetic',
    coverUrl: 'https://i.ytimg.com/vi/dvgZkm1xWPE/hqdefault.jpg',
    youtubeId: 'y4zdDXPYo0I',
    altYoutubeIds: ['dvgZkm1xWPE'],
    addedAt: 1700000001650,
  },
  {
    id: 'qp-careless',
    title: 'Careless',
    artist: 'NEFFEX',
    album: 'Careless',
    duration: 297,
    genre: 'Rock / Electronic',
    year: 2017,
    source: 'youtube',
    isQuickPick: true,
    plays: '49 M reprod.',
    bpm: 126,
    rhythm: 'rock-groove',
    mood: 'intense',
    coverUrl: 'https://i.ytimg.com/vi/Z6L4u2i97Rw/hqdefault.jpg',
    youtubeId: 'Z6L4u2i97Rw',
    addedAt: 1700000000050,
  },

  // --- Hip-Hop / Rap / Trap ---
  {
    id: 'qp-mi-kryptonita',
    title: 'Mi Kryptonita',
    artist: 'Doble ONE Flow Letal',
    album: 'Talento De Vida',
    duration: 188,
    genre: 'Hip-Hop / Latin',
    year: 2020,
    source: 'youtube',
    isQuickPick: true,
    plays: '12 M reprod.',
    bpm: 92,
    rhythm: 'hiphop-808',
    mood: 'romantic',
    coverUrl: 'https://i.ytimg.com/vi/kVLblSH-8aI/hqdefault.jpg',
    youtubeId: 'kVLblSH-8aI',
    addedAt: 1700000000060,
  },
  {
    id: 'qp-peli-de-terror',
    title: 'Peli De Terror',
    artist: 'Køddy G',
    album: 'Peli De Terror',
    duration: 163,
    genre: 'Hip-Hop / Trap',
    year: 2024,
    source: 'youtube',
    isQuickPick: true,
    isExplicit: true,
    plays: '8.4 M reprod.',
    bpm: 130,
    rhythm: 'hiphop-808',
    mood: 'intense',
    coverUrl: 'https://i.ytimg.com/vi/X8gidbVqflw/hqdefault.jpg',
    youtubeId: 'X8gidbVqflw',
    addedAt: 1700000000080,
  },
  {
    id: 'qp-extasis',
    title: 'EXTASIS',
    artist: 'MILLONARIO',
    album: 'ASÍ SOY YO',
    duration: 235,
    genre: 'Hip-Hop / Rap',
    year: 2018,
    source: 'youtube',
    isQuickPick: true,
    plays: '962 M reprod.',
    bpm: 95,
    rhythm: 'hiphop-808',
    mood: 'intense',
    coverUrl: 'https://i.ytimg.com/vi/WB58k5bDFp8/hqdefault.jpg',
    youtubeId: 'Ee0oGfirK14',
    altYoutubeIds: ['WB58k5bDFp8'],
    addedAt: 1700000000090,
  },

  // --- Lo-Fi / Chill R&B ---
  {
    id: 'lofi-feather',
    title: 'Feather',
    artist: 'Nujabes',
    album: 'Modal Soul',
    duration: 175,
    genre: 'Lo-Fi / Jazz-Hop',
    year: 2005,
    source: 'youtube',
    isTrending: true,
    plays: '85 M reprod.',
    bpm: 90,
    rhythm: 'lofi-chill',
    mood: 'chill',
    coverUrl: 'https://i.ytimg.com/vi/hQ5x8pHoIPA/hqdefault.jpg',
    youtubeId: 'hQ5x8pHoIPA',
    addedAt: 1700000001700,
  },
  {
    id: 'lofi-controlla',
    title: 'Controlla',
    artist: 'Idealism',
    album: 'Rainy Evening',
    duration: 132,
    genre: 'Lo-Fi / Chill',
    year: 2017,
    source: 'youtube',
    isTrending: true,
    plays: '48 M reprod.',
    bpm: 78,
    rhythm: 'lofi-chill',
    mood: 'chill',
    coverUrl: 'https://i.ytimg.com/vi/LkhPi6J5Xg0/hqdefault.jpg',
    youtubeId: 'LkhPi6J5Xg0',
    addedAt: 1700000001750,
  },
  {
    id: 'lofi-slow-dancing',
    title: 'SLOW DANCING IN THE DARK',
    artist: 'Joji',
    album: 'BALLADS 1',
    duration: 209,
    genre: 'Lo-Fi / R&B',
    year: 2018,
    source: 'youtube',
    isTrending: true,
    plays: '1.1 B reprod.',
    bpm: 88,
    rhythm: 'lofi-chill',
    mood: 'melancholic',
    coverUrl: 'https://i.ytimg.com/vi/K3Qzzggn--s/hqdefault.jpg',
    youtubeId: 'kVLJH4rjOTM',
    altYoutubeIds: ['K3Qzzggn--s'],
    addedAt: 1700000001800,
  },

  // --- Jazz ---
  {
    id: 'jazz-take-five',
    title: 'Take Five',
    artist: 'The Dave Brubeck Quartet',
    album: 'Time Out',
    duration: 324,
    genre: 'Jazz',
    year: 1959,
    source: 'youtube',
    isTrending: true,
    plays: '310 M reprod.',
    bpm: 174,
    rhythm: 'jazz-swing',
    mood: 'chill',
    coverUrl: 'https://i.ytimg.com/vi/tT9Eh8wNMkw/hqdefault.jpg',
    youtubeId: 'tT9Eh8wNMkw',
    addedAt: 1700000001850,
  },
  {
    id: 'jazz-so-what',
    title: 'So What',
    artist: 'Miles Davis',
    album: 'Kind of Blue',
    duration: 545,
    genre: 'Jazz',
    year: 1959,
    source: 'youtube',
    isTrending: true,
    plays: '240 M reprod.',
    bpm: 136,
    rhythm: 'jazz-swing',
    mood: 'chill',
    coverUrl: 'https://i.ytimg.com/vi/zqNTltOGh5c/hqdefault.jpg',
    youtubeId: 'zqNTltOGh5c',
    addedAt: 1700000001900,
  },

  // --- Classical / Piano ---
  {
    id: 'classical-nuvole-bianche',
    title: 'Nuvole Bianche',
    artist: 'Ludovico Einaudi',
    album: 'Una Mattina',
    duration: 357,
    genre: 'Classical / Piano',
    year: 2004,
    source: 'youtube',
    isTrending: true,
    plays: '690 M reprod.',
    bpm: 74,
    rhythm: 'classical-piano',
    mood: 'melancholic',
    coverUrl: 'https://i.ytimg.com/vi/VUCI-1vIbUo/hqdefault.jpg',
    youtubeId: 'VUCI-1vIbUo',
    addedAt: 1700000001950,
  },
  {
    id: 'classical-river-flows',
    title: 'River Flows in You',
    artist: 'Yiruma',
    album: 'First Love',
    duration: 188,
    genre: 'Classical / Piano',
    year: 2001,
    source: 'youtube',
    isTrending: true,
    plays: '840 M reprod.',
    bpm: 76,
    rhythm: 'classical-piano',
    mood: 'romantic',
    coverUrl: 'https://i.ytimg.com/vi/7maJOI3QMu0/hqdefault.jpg',
    youtubeId: '7maJOI3QMu0',
    addedAt: 1700000002000,
  },
  {
    id: 'classical-chopin-nocturne',
    title: 'Nocturne Op. 9 No. 2',
    artist: 'Frédéric Chopin',
    album: 'Nocturnes',
    duration: 270,
    genre: 'Classical / Piano',
    year: 1832,
    source: 'youtube',
    isTrending: true,
    plays: '410 M reprod.',
    bpm: 66,
    rhythm: 'classical-piano',
    mood: 'chill',
    coverUrl: 'https://i.ytimg.com/vi/9E6b3swbnWg/hqdefault.jpg',
    youtubeId: '9E6b3swbnWg',
    addedAt: 1700000002050,
  },
];

/**
 * Normaliza el título base de una canción para detectar versiones, remixes, covers o copias
 * con distinta imagen/artista pero que en realidad son la misma canción.
 */
export function normalizeSongKey(title: string): string {
  return title
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/\(.*?\)|\[.*?\]/g, ' ')
    .replace(/\b(feat\.?|ft\.?|con|remix|sped up|slowed|en vivo|live|instrumental|acoustic|acustico|piano cover|cover|version|official|video|audio|lyric)\b.*$/gi, ' ')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

export function isSameSong(a: Track, b: Track): boolean {
  if (a.id === b.id) return true;
  if (a.youtubeId && b.youtubeId && a.youtubeId === b.youtubeId) return true;
  const keyA = normalizeSongKey(a.title);
  const keyB = normalizeSongKey(b.title);
  return Boolean(keyA && keyB && keyA === keyB);
}

/**
 * Elimina canciones duplicadas (incluso si tienen distinta carátula, artista o versión)
 */
export function deduplicateDistinctSongs(tracks: Track[]): Track[] {
  const seenIds = new Set<string>();
  const seenSongKeys = new Set<string>();
  const result: Track[] = [];

  for (const track of tracks) {
    if (seenIds.has(track.id)) continue;
    const key = normalizeSongKey(track.title);
    if (key && seenSongKeys.has(key)) continue;

    seenIds.add(track.id);
    if (key) seenSongKeys.add(key);
    result.push(track);
  }
  return result;
}

const COMPATIBLE_RHYTHMS: Record<string, string[]> = {
  'indie-acoustic': ['lofi-chill', 'classical-piano', 'pop-groove', 'rock-groove'],
  'dembow-urbano': ['regional-corrido', 'pop-groove', 'hiphop-808'],
  'regional-corrido': ['dembow-urbano', 'indie-acoustic', 'hiphop-808'],
  'pop-groove': ['four-on-the-floor', 'synth-pulse', 'dembow-urbano', 'indie-acoustic'],
  'four-on-the-floor': ['synth-pulse', 'pop-groove'],
  'synth-pulse': ['four-on-the-floor', 'pop-groove', 'rock-groove'],
  'rock-groove': ['indie-acoustic', 'synth-pulse', 'hiphop-808'],
  'hiphop-808': ['dembow-urbano', 'lofi-chill', 'rock-groove'],
  'lofi-chill': ['indie-acoustic', 'jazz-swing', 'classical-piano', 'hiphop-808'],
  'jazz-swing': ['lofi-chill', 'classical-piano'],
  'classical-piano': ['lofi-chill', 'indie-acoustic', 'jazz-swing'],
};

function inferMusicalProfile(track: Track): { rhythm: string; bpm: number; mood: string; genres: string[] } {
  const rawGenre = (track.genre || 'Música').toLowerCase();
  const genres = rawGenre
    .split(/[/,&-]+/)
    .map((g) => g.trim())
    .filter((g) => g.length > 1);

  let rhythm = track.rhythm || '';
  let bpm = track.bpm || 0;

  if (!rhythm) {
    if (rawGenre.includes('acoustic') || rawGenre.includes('indie') || rawGenre.includes('folk')) {
      rhythm = 'indie-acoustic';
      bpm = bpm || 110;
    } else if (rawGenre.includes('regional')) {
      rhythm = 'regional-corrido';
      bpm = bpm || 118;
    } else if (rawGenre.includes('urbano') || rawGenre.includes('reggaeton') || rawGenre.includes('latin')) {
      rhythm = 'dembow-urbano';
      bpm = bpm || 100;
    } else if (rawGenre.includes('synth') || rawGenre.includes('phonk')) {
      rhythm = 'synth-pulse';
      bpm = bpm || 120;
    } else if (rawGenre.includes('edm') || rawGenre.includes('electronic') || rawGenre.includes('dance')) {
      rhythm = 'four-on-the-floor';
      bpm = bpm || 124;
    } else if (rawGenre.includes('rock')) {
      rhythm = 'rock-groove';
      bpm = bpm || 118;
    } else if (rawGenre.includes('hip-hop') || rawGenre.includes('rap') || rawGenre.includes('trap')) {
      rhythm = 'hiphop-808';
      bpm = bpm || 98;
    } else if (rawGenre.includes('lo-fi') || rawGenre.includes('chill')) {
      rhythm = 'lofi-chill';
      bpm = bpm || 86;
    } else if (rawGenre.includes('jazz')) {
      rhythm = 'jazz-swing';
      bpm = bpm || 135;
    } else if (rawGenre.includes('classical') || rawGenre.includes('piano')) {
      rhythm = 'classical-piano';
      bpm = bpm || 74;
    } else {
      rhythm = 'pop-groove';
      bpm = bpm || 108;
    }
  }

  return {
    rhythm,
    bpm: bpm || 108,
    mood: track.mood || 'melodic',
    genres,
  };
}

/**
 * Calcula canciones distintas y realmente parecidas en ritmo, BPM, género y estilo
 */
export function getSimilarTracks(
  targetTrack: Track | null,
  allPool: Track[],
  limit = 8
): Track[] {
  if (!targetTrack) return [];

  const targetProfile = inferMusicalProfile(targetTrack);
  const targetArtist = targetTrack.artist.toLowerCase();
  const distinctCandidates = deduplicateDistinctSongs(allPool).filter(
    (candidate) => !isSameSong(candidate, targetTrack)
  );

  const scored = distinctCandidates
    .map((candidate) => {
      const cProfile = inferMusicalProfile(candidate);
      const cArtist = candidate.artist.toLowerCase();
      let score = 0;

      // 1. Ritmo / groove principal
      if (cProfile.rhythm === targetProfile.rhythm) {
        score += 16;
      } else if ((COMPATIBLE_RHYTHMS[targetProfile.rhythm] || []).includes(cProfile.rhythm)) {
        score += 7;
      }

      // 2. Cercanía de tempo (BPM)
      const bpmDiff = Math.abs(cProfile.bpm - targetProfile.bpm);
      if (bpmDiff <= 10) {
        score += 10;
      } else if (bpmDiff <= 22) {
        score += 6;
      } else if (bpmDiff <= 35) {
        score += 2;
      }

      // 3. Coincidencia real de género / subgénero
      const sharedGenres = targetProfile.genres.filter((g) =>
        cProfile.genres.some((cg) => cg === g || cg.includes(g) || g.includes(cg))
      );
      score += Math.min(14, sharedGenres.length * 7);

      // 4. Ambiente / vibra similar
      if (cProfile.mood === targetProfile.mood) {
        score += 5;
      }

      // 5. Ligera afinidad por artista (sin saturar con el mismo artista)
      if (cArtist === targetArtist || cArtist.includes(targetArtist) || targetArtist.includes(cArtist)) {
        score += 2;
      }

      return { track: candidate, score };
    })
    .sort((a, b) => b.score - a.score);

  // Limita a máximo 2 canciones por mismo artista para recomendar variedad real
  const artistCounts = new Map<string, number>();
  const diversePicked: Track[] = [];

  for (const item of scored) {
    const mainArtist = item.track.artist.split(/,|&|feat\.|ft\.|\by\b/i)[0].trim().toLowerCase();
    const count = artistCounts.get(mainArtist) || 0;
    if (count < 2) {
      diversePicked.push(item.track);
      artistCounts.set(mainArtist, count + 1);
    }
    if (diversePicked.length >= limit) break;
  }

  return diversePicked;
}

/**
 * Construye la lista de "Selección rápida" con canciones distintas y similares
 * al ritmo y género de la canción actual, sin repetir versiones de la misma canción.
 */
export function getQuickPicksTracks(
  currentTrack: Track | null,
  allPool: Track[],
  limit = 24
): Track[] {
  const uniquePool = deduplicateDistinctSongs(allPool);
  if (!currentTrack) {
    return getDiverseExploreFeed(uniquePool).slice(0, limit);
  }

  const similarRanked = getSimilarTracks(currentTrack, uniquePool, limit - 1);
  const includedKeys = new Set<string>([normalizeSongKey(currentTrack.title)]);
  const result: Track[] = [currentTrack];

  for (const t of similarRanked) {
    const key = normalizeSongKey(t.title);
    if (!includedKeys.has(key)) {
      includedKeys.add(key);
      result.push(t);
    }
  }

  // Completa las páginas siguientes con variedad de géneros distintos
  const remaining = getDiverseExploreFeed(uniquePool).filter((t) => {
    const key = normalizeSongKey(t.title);
    return !includedKeys.has(key);
  });

  return [...result, ...remaining].slice(0, limit);
}

/**
 * Mezcla canciones de forma balanceada por género (round-robin) para la sección
 * Explorar & Tendencias, garantizando distintos géneros y cero canciones repetidas.
 */
export function getDiverseExploreFeed(
  tracks: Track[],
  deprioritizeIds?: Set<string>
): Track[] {
  const uniqueTracks = deduplicateDistinctSongs(tracks);
  const buckets = new Map<string, Track[]>();

  const orderedTracks = deprioritizeIds
    ? [
        ...uniqueTracks.filter((t) => !deprioritizeIds.has(t.id)),
        ...uniqueTracks.filter((t) => deprioritizeIds.has(t.id)),
      ]
    : uniqueTracks;

  for (const track of orderedTracks) {
    const primaryGenre = (track.genre || 'Otros').split('/')[0].trim();
    const list = buckets.get(primaryGenre) || [];
    list.push(track);
    buckets.set(primaryGenre, list);
  }

  const genreQueues = Array.from(buckets.values());
  const interleaved: Track[] = [];
  let added = true;
  let index = 0;

  while (added) {
    added = false;
    for (const queue of genreQueues) {
      if (index < queue.length) {
        interleaved.push(queue[index]);
        added = true;
      }
    }
    index++;
  }

  return interleaved;
}

// Cache en memoria para resolver respaldos de audio reales sin saturar solicitudes
const audioFallbackCache = new Map<string, string>();

/**
 * Resuelve el fragmento oficial de audio de una canción real vía iTunes Search API
 * cuando un video embebido de YouTube está restringido o se solicita descarga directa.
 */
export async function resolveRealAudioFallback(track: Track): Promise<string | null> {
  if (track.audioUrl) return track.audioUrl;

  const cacheKey = `${track.title.toLowerCase()}__${track.artist.toLowerCase()}`;
  const cached = audioFallbackCache.get(cacheKey);
  if (cached) return cached;

  try {
    const cleanTitle = track.title.replace(/\(.*?\)|\[.*?\]/g, '').trim();
    const cleanArtist = track.artist.split(/,|&|feat\.|ft\.|\by\b/i)[0].trim();
    const term = `${cleanTitle} ${cleanArtist}`.trim();
    if (!term) return null;

    const url = `https://itunes.apple.com/search?term=${encodeURIComponent(term)}&entity=song&limit=5`;
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 5000);
    const res = await fetch(url, { signal: controller.signal });
    clearTimeout(timeoutId);

    if (!res.ok) return null;
    const data = await res.json();
    const results: any[] = Array.isArray(data?.results) ? data.results : [];
    const targetTitleLower = cleanTitle.toLowerCase();

    const exactMatch =
      results.find(
        (r) =>
          r.previewUrl &&
          typeof r.trackName === 'string' &&
          r.trackName.toLowerCase().includes(targetTitleLower)
      ) || results.find((r) => Boolean(r.previewUrl));

    if (exactMatch?.previewUrl) {
      audioFallbackCache.set(cacheKey, exactMatch.previewUrl);
      return exactMatch.previewUrl;
    }
  } catch (err) {
    console.warn('No se pudo resolver audio real alternativo:', err);
  }
  return null;
}

/**
 * Busca música en iTunes Search API (gratis y sin clave API) para resultados en vivo
 */
async function searchPublicMusicCatalogue(
  query: string,
  genre?: string,
  artist?: string
): Promise<Track[]> {
  const parts = [query, artist, genre && genre !== 'all' && genre !== 'Todos' ? genre : ''].filter(Boolean);
  const term = parts.join(' ').trim();
  if (!term) return [];

  try {
    const url = `https://itunes.apple.com/search?term=${encodeURIComponent(term)}&entity=song&limit=16`;
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 5000);
    const res = await fetch(url, { signal: controller.signal });
    clearTimeout(timeoutId);

    if (!res.ok) return [];
    const data = await res.json();
    if (!data.results || !Array.isArray(data.results)) return [];

    return data.results
      .filter((item: any) => item.previewUrl)
      .map((item: any) => ({
        id: `itunes-${item.trackId}`,
        title: item.trackName || 'Canción',
        artist: item.artistName || 'Artista',
        album: item.collectionName || 'Single',
        duration: 30,
        genre: item.primaryGenreName || genre || 'Música',
        year: item.releaseDate ? new Date(item.releaseDate).getFullYear() : undefined,
        source: 'stream' as const,
        isPreview: true,
        coverUrl: (item.artworkUrl100 || '').replace('100x100', '400x400'),
        audioUrl: item.previewUrl,
        isExplicit: item.trackExplicitness === 'explicit',
        addedAt: Date.now(),
      }));
  } catch (err) {
    console.warn('Búsqueda pública no disponible:', err);
    return [];
  }
}

export async function searchYouTubeMusic(
  query: string,
  genre?: string,
  artist?: string
): Promise<Track[]> {
  const apiKey = getStoredYouTubeKey();
  const trimmedQuery = query.trim();

  // If user provided a YouTube API key, fetch directly from YouTube Data API v3
  if (apiKey) {
    try {
      const parts = [trimmedQuery, genre && genre !== 'all' ? genre : '', artist, 'music audio song'].filter(Boolean);
      const searchQuery = encodeURIComponent(parts.join(' '));
      const url = `https://www.googleapis.com/youtube/v3/search?part=snippet&type=video&videoCategoryId=10&maxResults=20&q=${searchQuery}&key=${apiKey}`;

      const res = await fetch(url);
      if (!res.ok) {
        const errorData = await res.json().catch(() => ({}));
        console.warn('Error en YouTube Data API:', errorData);
      } else {
        const data = await res.json();
        if (data.items && Array.isArray(data.items) && data.items.length > 0) {
          return deduplicateDistinctSongs(
            data.items.map((item: any) => {
              const videoId = item.id.videoId;
              const snippet = item.snippet;
              const rawTitle = decodeHtmlEntities(snippet.title || 'Canción');
              const channelTitle = decodeHtmlEntities(snippet.channelTitle || 'Artista de YouTube');

              let extractedArtist = channelTitle;
              let extractedTitle = rawTitle;
              if (rawTitle.includes(' - ')) {
                const split = rawTitle.split(' - ');
                extractedArtist = split[0].trim();
                extractedTitle = split.slice(1).join(' - ').replace(/\(.*?\)|\[.*?\]/g, '').trim();
              }

              const thumbnails = snippet.thumbnails;
              const coverUrl = thumbnails.high?.url || thumbnails.medium?.url || thumbnails.default?.url;

              return {
                id: `yt-${videoId}`,
                title: extractedTitle,
                artist: extractedArtist,
                album: snippet.channelTitle,
                duration: 220,
                coverUrl,
                youtubeId: videoId,
                source: 'youtube' as const,
                genre: genre && genre !== 'all' ? genre : 'General',
                addedAt: Date.now(),
              };
            })
          );
        }
      }
    } catch (err) {
      console.error('Error consultando YouTube Data API:', err);
    }
  }

  // Filter curated full-length tracks first
  const curatedMatches = filterCuratedTracks(trimmedQuery, genre, artist);

  // Only append 30s iTunes preview results when there is an explicit search query
  // (or an artist filter with no full-length curated matches), keeping curated full-length songs first.
  const shouldSearchPublic =
    Boolean(trimmedQuery) || (Boolean(artist && artist.trim().length > 0) && curatedMatches.length === 0);

  if (shouldSearchPublic) {
    const publicMatches = await searchPublicMusicCatalogue(trimmedQuery, genre, artist);
    if (publicMatches.length > 0) {
      return deduplicateDistinctSongs([...curatedMatches, ...publicMatches]);
    }
  }

  return deduplicateDistinctSongs(curatedMatches);
}

function filterCuratedTracks(query: string, genre?: string, artist?: string): Track[] {
  let list = [...CURATED_ONLINE_TRACKS];

  if (query) {
    const q = query.toLowerCase();
    list = list.filter(
      (t) =>
        t.title.toLowerCase().includes(q) ||
        t.artist.toLowerCase().includes(q) ||
        (t.album && t.album.toLowerCase().includes(q)) ||
        (t.genre && t.genre.toLowerCase().includes(q))
    );
  }

  if (genre && genre !== 'all' && genre !== 'Todos') {
    const g = genre.toLowerCase();
    list = list.filter((t) => t.genre && t.genre.toLowerCase().includes(g));
  }

  if (artist && artist.trim().length > 0) {
    const a = artist.toLowerCase();
    list = list.filter((t) => t.artist.toLowerCase().includes(a));
  }

  return list;
}

function decodeHtmlEntities(str: string): string {
  const txt = document.createElement('textarea');
  txt.innerHTML = str;
  return txt.value;
}

/**
 * Downloads a track directly to the user's computer
 */
export async function downloadTrackAsMp3(track: Track): Promise<void> {
  const safeBaseName = `${track.artist} - ${track.title}`.replace(/[/\\?%*:|"<>]/g, '_');
  const directAudioUrl = track.audioUrl || (await resolveRealAudioFallback(track));

  if (directAudioUrl) {
    const extension = directAudioUrl.includes('.m4a') && track.source !== 'local' ? '.m4a' : '.mp3';
    const safeFileName = `${safeBaseName}${extension}`;
    try {
      const response = await fetch(directAudioUrl);
      if (!response.ok) throw new Error('HTTP ' + response.status);
      const blob = await response.blob();
      const downloadUrl = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = downloadUrl;
      a.download = safeFileName;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setTimeout(() => URL.revokeObjectURL(downloadUrl), 5000);
      return;
    } catch (err) {
      console.warn('Descarga directa fetch falló, intentando descarga con enlace directo:', err);
      const a = document.createElement('a');
      a.href = directAudioUrl;
      a.download = safeFileName;
      a.target = '_blank';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      return;
    }
  }

  if (track.youtubeId) {
    const youtubeAudioLink = `https://www.youtube.com/watch?v=${track.youtubeId}`;
    window.open(youtubeAudioLink, '_blank');
  }
}
