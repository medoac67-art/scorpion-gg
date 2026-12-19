import type { SteamGame } from '../types/steam'

export const CUSTOM_GAMES: SteamGame[] = [
  {
    id: 9990001,
    steam_appid: 9990001,
    name: 'Grand Theft Auto VI (FitGirl Repacks)',
    header_image: '/games/gta6/hero.jpg',
    cover_image: '/games/gta6/cover.jpg',
    screenshots: [
      { id: 1, path_thumbnail: '/games/gta6/screen-1.jpg', path_full: '/games/gta6/screen-1.jpg' },
      { id: 2, path_thumbnail: '/games/gta6/screen-2.jpg', path_full: '/games/gta6/screen-2.jpg' },
      { id: 3, path_thumbnail: '/games/gta6/screen-3.jpg', path_full: '/games/gta6/screen-3.jpg' },
      { id: 4, path_thumbnail: '/games/gta6/screen-4.jpg', path_full: '/games/gta6/screen-4.jpg' },
      { id: 5, path_thumbnail: '/games/gta6/screen-5.jpg', path_full: '/games/gta6/screen-5.jpg' },
      { id: 6, path_thumbnail: '/games/gta6/screen-6.jpg', path_full: '/games/gta6/screen-6.jpg' },
    ],
    movies: [
      {
        id: 1,
        name: 'Grand Theft Auto VI Launch Trailer',
        thumbnail: '/games/gta6/hero.jpg',
        mp4: {
          480: '/games/gta6/trailer.mp4',
          max: '/games/gta6/trailer.mp4',
        },
      },
    ],
    short_description:
      'Grand Theft Auto VI (FitGirl Repacks) — Original size: 208.6 GB | Archive size: 147.4 GB. Developed and published by Rockstar Games. (Unofficial FitGirl Repacks listing).',
    detailed_description:
      'Grand Theft Auto VI (FitGirl Repacks)\n\nReturn to Vice City and the state of Leonida. This listing is labeled as (FitGirl Repacks) and is not the official store release.\n\n• Original Size: 208.6 GB\n• Archive / Download Size: 147.4 GB\n• Developer & Publisher: Rockstar Games\n• Release Label: FitGirl Repacks',
    developers: ['Rockstar Games'],
    publishers: ['Rockstar Games'],
    release_date: { coming_soon: false, date: 'FitGirl Repacks' },
    genres: [
      { id: '1', description: 'Action' },
      { id: '2', description: 'Open World' },
      { id: '3', description: 'Adventure' },
    ],
    platforms: { windows: true, mac: false, linux: false },
    is_free: true,
    is_custom: true,
    storage_gb: 208.6,
    original_size: '208.6 GB',
    repack_size: '147.4 GB',
    repack_label: 'FitGirl Repacks',
    custom_downloads: [
      {
        provider: 'FitGirl Repacks',
        title: 'Grand Theft Auto VI (FitGirl Repacks) — .torrent',
        fileSize: '147.4 GB (Archive)',
        sizeNote: 'Original: 208.6 GB',
        uris: [
          '/games/gta6/gta6-fitgirl-repacks.torrent',
        ],
      },
    ],
  },
]
