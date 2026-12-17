import type { SteamGame } from '../types/steam'
import { idbGet, idbSet } from './idb'

function g(
  appid: number,
  name: string,
  genreDesc: string[],
  minReq: string,
  extra: Partial<SteamGame> = {},
): SteamGame {
  const genres = genreDesc.map((d, i) => ({ id: String(i + 1), description: d }))
  const img = `https://cdn.cloudflare.steamstatic.com/steam/apps/${appid}/header.jpg`
  const ss = `https://cdn.cloudflare.steamstatic.com/steam/apps/${appid}/ss_1.1920x1080.jpg`
  return {
    steam_appid: appid,
    id: appid,
    name,
    header_image: img,
    short_description: `${name} — PC game catalog entry with details, requirements and screenshots.`,
    detailed_description: `${name} is available on PC. Browse screenshots, ratings, pricing and system requirements.`,
    developers: [''],
    publishers: [''],
    release_date: { coming_soon: false, date: '' },
    genres,
    platforms: { windows: true, mac: false, linux: false },
    is_free: false,
    screenshots: [{ id: 1, path_thumbnail: ss, path_full: ss }],
    pc_requirements: { minimum: minReq },
    ...extra,
  }
}

/**
 * Verified starter catalog (correct Steam AppIDs, zero swapped titles).
 * Used immediately before/while the full Steam API catalog loads in the background.
 */
export const STEAM_FEATURED_GAMES: SteamGame[] = [
  g(271590, 'Grand Theft Auto V', ['Action', 'Open World', 'Adventure'],
    'OS: Windows 10 64-bit | Processor: Intel Core i5 3470 / AMD X8 FX-8350 | Memory: 8 GB RAM | Graphics: NVIDIA GTX 660 2GB / AMD HD 7870 2GB | Storage: 110 GB',
    {
      developers: ['Rockstar North'], publishers: ['Rockstar Games'],
      release_date: { coming_soon: false, date: '14 Apr, 2015' },
      short_description: 'Grand Theft Auto V for PC offers players the option to explore the award-winning world of Los Santos and Blaine County.',
      price_overview: { currency: 'USD', initial: 2999, final: 1499, discount_percent: 50, display: '$14.99' },
      metacritic: { score: 96, url: 'https://www.metacritic.com/game/pc/grand-theft-auto-v' },
      recommendations: { total: 1750000 },
      storage_gb: 110,
    }),
  g(3240220, 'Grand Theft Auto V Enhanced', ['Action', 'Open World', 'Adventure'],
    'OS: Windows 10/11 64-bit | Processor: Intel Core i7-4770 / AMD FX-9590 | Memory: 8 GB RAM | Graphics: NVIDIA GTX 1630 / AMD RX 6400 | Storage: 105 GB',
    {
      developers: ['Rockstar North'], publishers: ['Rockstar Games'],
      release_date: { coming_soon: false, date: '4 Mar, 2025' },
      short_description: 'Enhanced edition of Grand Theft Auto V featuring ray tracing, faster loading and visual upgrades on PC.',
      price_overview: { currency: 'USD', initial: 2999, final: 2999, discount_percent: 0, display: '$29.99' },
      recommendations: { total: 95000 },
      storage_gb: 105,
    }),
  g(12210, 'Grand Theft Auto IV: The Complete Edition', ['Action', 'Open World', 'Adventure'],
    'OS: Windows 7/10 64-bit | Processor: Intel Core 2 Duo 1.8GHz / AMD Athlon X2 64 2.4GHz | Memory: 2 GB RAM | Graphics: 256MB NVIDIA 7900 / ATI X1900 | Storage: 22 GB',
    {
      developers: ['Rockstar North'], publishers: ['Rockstar Games'],
      release_date: { coming_soon: false, date: '2 Dec, 2008' },
      short_description: 'Niko Bellic arrives in Liberty City seeking the American Dream in Grand Theft Auto IV and its two expansion episodes.',
      price_overview: { currency: 'USD', initial: 1999, final: 599, discount_percent: 70, display: '$5.99' },
      metacritic: { score: 90, url: 'https://www.metacritic.com/game/pc/grand-theft-auto-iv' },
      recommendations: { total: 145000 },
      storage_gb: 22,
    }),
  g(1547000, 'Grand Theft Auto: San Andreas – The Definitive Edition', ['Action', 'Open World', 'Adventure'],
    'OS: Windows 10 64-bit | Processor: Intel i5-6600K / AMD FX-6300 | Memory: 8 GB RAM | Graphics: NVIDIA GTX 760 2GB / AMD R9 280 | Storage: 19 GB',
    {
      developers: ['Grove Street Games'], publishers: ['Rockstar Games'],
      release_date: { coming_soon: false, date: '19 Jan, 2023' },
      short_description: 'Return to San Andreas with updated lighting, textures and modern controls.',
      price_overview: { currency: 'USD', initial: 5999, final: 2999, discount_percent: 50, display: '$29.99' },
      recommendations: { total: 18500 },
      storage_gb: 19,
    }),
  g(1546990, 'Grand Theft Auto: Vice City – The Definitive Edition', ['Action', 'Open World', 'Adventure'],
    'OS: Windows 10 64-bit | Processor: Intel i5-6600K / AMD FX-6300 | Memory: 8 GB RAM | Graphics: NVIDIA GTX 760 2GB / AMD R9 280 | Storage: 11 GB',
    {
      developers: ['Grove Street Games'], publishers: ['Rockstar Games'],
      release_date: { coming_soon: false, date: '19 Jan, 2023' },
      short_description: 'Experience the neon-soaked 1980s criminal empire of Tommy Vercetti in Vice City.',
      price_overview: { currency: 'USD', initial: 5999, final: 2999, discount_percent: 50, display: '$29.99' },
      recommendations: { total: 9200 },
      storage_gb: 11,
    }),
  g(1546970, 'Grand Theft Auto III – The Definitive Edition', ['Action', 'Open World', 'Adventure'],
    'OS: Windows 10 64-bit | Processor: Intel i5-6600K / AMD FX-6300 | Memory: 8 GB RAM | Graphics: NVIDIA GTX 760 2GB / AMD R9 280 | Storage: 5 GB',
    {
      developers: ['Grove Street Games'], publishers: ['Rockstar Games'],
      release_date: { coming_soon: false, date: '19 Jan, 2023' },
      short_description: 'The open-world classic set in Liberty City rebuilt with enhanced visuals.',
      price_overview: { currency: 'USD', initial: 5999, final: 2999, discount_percent: 50, display: '$29.99' },
      recommendations: { total: 6400 },
      storage_gb: 5,
    }),
  g(12120, 'Grand Theft Auto: San Andreas', ['Action', 'Open World', 'Adventure'],
    'OS: Windows XP/7/10 | Processor: Intel Pentium 4 / AMD Athlon XP | Memory: 1 GB RAM | Graphics: 128 MB DirectX 9 | Storage: 5 GB',
    {
      developers: ['Rockstar North'], publishers: ['Rockstar Games'],
      release_date: { coming_soon: false, date: '7 Jun, 2005' },
      short_description: 'Classic 2005 PC release of Carl Johnson’s iconic story across Los Santos, San Fierro and Las Venturas.',
      metacritic: { score: 93, url: 'https://www.metacritic.com/game/pc/grand-theft-auto-san-andreas' },
      recommendations: { total: 72000 },
      storage_gb: 5,
    }),
  g(1091500, 'Cyberpunk 2077', ['Action', 'RPG', 'Open World'],
    'OS: Windows 10 64-bit | Processor: Intel i7-6700 / AMD Ryzen 5 1600 | Memory: 12 GB RAM | Graphics: NVIDIA GTX 1060 6GB / AMD RX 580 8GB | Storage: 70 GB',
    {
      developers: ['CD Projekt RED'], publishers: ['CD Projekt RED'],
      release_date: { coming_soon: false, date: '10 Dec, 2020' },
      short_description: 'An open-world action-adventure RPG set in the megalopolis of Night City.',
      price_overview: { currency: 'USD', initial: 5999, final: 2999, discount_percent: 50, display: '$29.99' },
      metacritic: { score: 86, url: 'https://www.metacritic.com/game/pc/cyberpunk-2077' },
      recommendations: { total: 720000 },
      storage_gb: 70,
    }),
  g(1245620, 'ELDEN RING', ['Action', 'RPG', 'Open World'],
    'OS: Windows 10/11 | Processor: Intel i5-8400 / AMD Ryzen 3 3300X | Memory: 12 GB RAM | Graphics: NVIDIA GTX 1060 3GB / AMD RX 580 4GB | Storage: 60 GB',
    {
      developers: ['FromSoftware, Inc.'], publishers: ['Bandai Namco Entertainment'],
      release_date: { coming_soon: false, date: '24 Feb, 2022' },
      short_description: 'Rise, Tarnished, and be guided by grace to brandish the power of the Elden Ring in the Lands Between.',
      price_overview: { currency: 'USD', initial: 5999, final: 5999, discount_percent: 0, display: '$59.99' },
      metacritic: { score: 94, url: 'https://www.metacritic.com/game/pc/elden-ring' },
      recommendations: { total: 710000 },
      storage_gb: 60,
    }),
  g(1174180, 'Red Dead Redemption 2', ['Action', 'Open World', 'Adventure'],
    'OS: Windows 10 64-bit | Processor: Intel i5-2500K / AMD FX-6300 | Memory: 8 GB RAM | Graphics: NVIDIA GTX 770 2GB / AMD R9 280 3GB | Storage: 150 GB',
    {
      developers: ['Rockstar Games'], publishers: ['Rockstar Games'],
      release_date: { coming_soon: false, date: '5 Dec, 2019' },
      short_description: 'Epic tale of outlaw Arthur Morgan and the infamous Van der Linde gang across America.',
      price_overview: { currency: 'USD', initial: 5999, final: 1979, discount_percent: 67, display: '$19.79' },
      metacritic: { score: 93, url: 'https://www.metacritic.com/game/pc/red-dead-redemption-2' },
      recommendations: { total: 640000 },
      storage_gb: 150,
    }),
  g(1086940, "Baldur's Gate 3", ['RPG', 'Strategy', 'Adventure'],
    'OS: Windows 10 64-bit | Processor: Intel i5-4690 / AMD FX 8350 | Memory: 8 GB RAM | Graphics: NVIDIA GTX 970 / AMD RX 480 | Storage: 150 GB',
    {
      developers: ['Larian Studios'], publishers: ['Larian Studios'],
      release_date: { coming_soon: false, date: '3 Aug, 2023' },
      short_description: 'A story-driven, party-based RPG set in the Forgotten Realms.',
      price_overview: { currency: 'USD', initial: 5999, final: 5999, discount_percent: 0, display: '$59.99' },
      metacritic: { score: 96, url: 'https://www.metacritic.com/game/pc/baldurs-gate-3' },
      recommendations: { total: 610000 },
      platforms: { windows: true, mac: true, linux: false },
      storage_gb: 150,
    }),
  g(374320, 'DARK SOULS III', ['Action', 'RPG'],
    'OS: Windows 7/10 64-bit | Processor: Intel i3-2100 / AMD FX-6300 | Memory: 4 GB RAM | Graphics: NVIDIA GTX 750 Ti / ATI Radeon HD 7950 | Storage: 25 GB',
    {
      developers: ['FromSoftware, Inc.'], publishers: ['Bandai Namco Entertainment'],
      release_date: { coming_soon: false, date: '11 Apr, 2016' },
      short_description: 'A third-person action RPG famed for punishing difficulty and epic boss encounters.',
      price_overview: { currency: 'USD', initial: 5999, final: 2999, discount_percent: 50, display: '$29.99' },
      metacritic: { score: 89, url: 'https://www.metacritic.com/game/pc/dark-souls-iii' },
      recommendations: { total: 290000 },
      storage_gb: 25,
    }),
  g(814380, 'Sekiro: Shadows Die Twice', ['Action', 'Adventure'],
    'OS: Windows 7/10 64-bit | Processor: Intel Core i3-2100 / AMD FX-6300 | Memory: 4 GB RAM | Graphics: NVIDIA GTX 760 / AMD Radeon HD 7950 | Storage: 25 GB',
    {
      developers: ['FromSoftware, Inc.'], publishers: ['Activision'],
      release_date: { coming_soon: false, date: '21 Mar, 2019' },
      short_description: 'Carve your own clever path to vengeance in late 1500s Sengoku Japan.',
      price_overview: { currency: 'USD', initial: 5999, final: 2999, discount_percent: 50, display: '$29.99' },
      metacritic: { score: 88, url: 'https://www.metacritic.com/game/pc/sekiro-shadows-die-twice' },
      recommendations: { total: 245000 },
      storage_gb: 25,
    }),
  g(2358720, 'Black Myth: Wukong', ['Action', 'Adventure', 'RPG'],
    'OS: Windows 10 64-bit | Processor: Intel i5-8400 / AMD Ryzen 5 1600 | Memory: 16 GB RAM | Graphics: NVIDIA GTX 1060 6GB / AMD RX 580 8GB | Storage: 130 GB',
    {
      developers: ['Game Science'], publishers: ['Game Science'],
      release_date: { coming_soon: false, date: '19 Aug, 2024' },
      short_description: 'An action RPG rooted in Chinese mythology and Journey to the West.',
      price_overview: { currency: 'USD', initial: 5999, final: 5999, discount_percent: 0, display: '$59.99' },
      metacritic: { score: 81, url: 'https://www.metacritic.com/game/pc/black-myth-wukong' },
      recommendations: { total: 820000 },
      storage_gb: 130,
    }),
  g(292030, 'The Witcher 3: Wild Hunt', ['RPG', 'Open World', 'Action'],
    'OS: Windows 7/10 64-bit | Processor: Intel i5-2500K / AMD Phenom II X4 940 | Memory: 6 GB RAM | Graphics: NVIDIA GTX 660 / AMD HD 7870 | Storage: 50 GB',
    {
      developers: ['CD Projekt RED'], publishers: ['CD Projekt RED'],
      release_date: { coming_soon: false, date: '18 May, 2015' },
      short_description: 'You are Geralt of Rivia, mercenary monster slayer, in a war-torn open world.',
      price_overview: { currency: 'USD', initial: 3999, final: 999, discount_percent: 75, display: '$9.99' },
      metacritic: { score: 93, url: 'https://www.metacritic.com/game/pc/the-witcher-3-wild-hunt' },
      recommendations: { total: 740000 },
      storage_gb: 50,
    }),
  g(730, 'Counter-Strike 2', ['FPS', 'Shooter', 'Free to Play'],
    'OS: Windows 10 | Processor: 4 hardware threads | Memory: 8 GB RAM | Graphics: 1 GB DirectX 11 | Storage: 85 GB',
    {
      developers: ['Valve'], publishers: ['Valve'],
      release_date: { coming_soon: false, date: '21 Aug, 2012' },
      short_description: 'Competitive tactical 5v5 FPS built on Source 2.',
      is_free: true,
      metacritic: { score: 83, url: 'https://www.metacritic.com/game/pc/counter-strike-2' },
      recommendations: { total: 8200000 },
      platforms: { windows: true, mac: false, linux: true },
      storage_gb: 85,
    }),
  g(570, 'Dota 2', ['Strategy', 'Free to Play', 'Action'],
    'OS: Windows 7 | Processor: Dual core 2.8 GHz | Memory: 4 GB RAM | Graphics: NVIDIA 9600GT / AMD HD 3600 | Storage: 60 GB',
    {
      developers: ['Valve'], publishers: ['Valve'],
      release_date: { coming_soon: false, date: '9 Jul, 2013' },
      short_description: 'Every day, millions of players worldwide enter battle as one of over a hundred Dota heroes.',
      is_free: true,
      metacritic: { score: 90, url: 'https://www.metacritic.com/game/pc/dota-2' },
      recommendations: { total: 2300000 },
      platforms: { windows: true, mac: true, linux: true },
      storage_gb: 60,
    }),
  g(578080, 'PUBG: BATTLEGROUNDS', ['Action', 'Shooter', 'Survival', 'Free to Play'],
    'OS: Windows 10 64-bit | Processor: Intel i5-4430 / AMD FX-6300 | Memory: 8 GB RAM | Graphics: NVIDIA GTX 960 2GB / AMD R7 370 | Storage: 40 GB',
    {
      developers: ['PUBG Corporation'], publishers: ['KRAFTON, Inc.'],
      release_date: { coming_soon: false, date: '21 Dec, 2017' },
      short_description: 'Land, loot and outlast in intense battle royale combat.',
      is_free: true,
      recommendations: { total: 2450000 },
      storage_gb: 40,
    }),
  g(1085660, 'Destiny 2', ['FPS', 'Action', 'Free to Play'],
    'OS: Windows 10 64-bit | Processor: Intel i3-3250 / AMD FX-4350 | Memory: 6 GB RAM | Graphics: NVIDIA GTX 660 / AMD HD 7850 | Storage: 105 GB',
    {
      developers: ['Bungie'], publishers: ['Bungie'],
      release_date: { coming_soon: false, date: '1 Oct, 2019' },
      short_description: 'Free-to-play action MMO set in a constantly evolving sci-fi world.',
      is_free: true,
      metacritic: { score: 83, url: 'https://www.metacritic.com/game/pc/destiny-2' },
      recommendations: { total: 610000 },
      storage_gb: 105,
    }),
  g(367520, 'Hollow Knight', ['Indie', 'Action', 'Adventure'],
    'OS: Windows 7/10 | Processor: Intel Core 2 Duo E5200 | Memory: 4 GB RAM | Graphics: GeForce 9800GTX+ | Storage: 9 GB',
    {
      developers: ['Team Cherry'], publishers: ['Team Cherry'],
      release_date: { coming_soon: false, date: '24 Feb, 2017' },
      short_description: 'Forge your own path in a vast ruined kingdom of insects and heroes.',
      price_overview: { currency: 'USD', initial: 1499, final: 749, discount_percent: 50, display: '$7.49' },
      metacritic: { score: 87, url: 'https://www.metacritic.com/game/pc/hollow-knight' },
      recommendations: { total: 350000 },
      platforms: { windows: true, mac: true, linux: true },
      storage_gb: 9,
    }),
  g(1145360, 'Hades', ['Action', 'RPG', 'Indie'],
    'OS: Windows 7 SP1 | Processor: Dual Core 2.4 GHz | Memory: 4 GB RAM | Graphics: 1GB VRAM / DirectX 10+ | Storage: 15 GB',
    {
      developers: ['Supergiant Games'], publishers: ['Supergiant Games'],
      release_date: { coming_soon: false, date: '17 Sep, 2020' },
      short_description: 'Defy the god of the dead as you hack and slash out of the Underworld.',
      price_overview: { currency: 'USD', initial: 2499, final: 1249, discount_percent: 50, display: '$12.49' },
      metacritic: { score: 93, url: 'https://www.metacritic.com/game/pc/hades' },
      recommendations: { total: 255000 },
      platforms: { windows: true, mac: true, linux: false },
      storage_gb: 15,
    }),
  g(1627720, 'Lies of P', ['Action', 'RPG'],
    'OS: Windows 10 64-bit | Processor: Intel i3-6300 / AMD Ryzen 3 1200 | Memory: 8 GB RAM | Graphics: NVIDIA GTX 960 4GB / AMD RX 560 | Storage: 50 GB',
    {
      developers: ['NEOWIZ'], publishers: ['NEOWIZ'],
      release_date: { coming_soon: false, date: '18 Sep, 2023' },
      short_description: 'A thrilling soulslike taking the story of Pinocchio into a dark Belle Époque world.',
      price_overview: { currency: 'USD', initial: 5999, final: 3599, discount_percent: 40, display: '$35.99' },
      metacritic: { score: 80, url: 'https://www.metacritic.com/game/pc/lies-of-p' },
      recommendations: { total: 42000 },
      storage_gb: 50,
    }),
  g(892970, 'Valheim', ['Survival', 'Open World', 'Adventure'],
    'OS: Windows 7/10 64-bit | Processor: 2.6 GHz Quad Core | Memory: 8 GB RAM | Graphics: GeForce GTX 950 / Radeon HD 7970 | Storage: 1 GB',
    {
      developers: ['Iron Gate AB'], publishers: ['Coffee Stain Publishing'],
      release_date: { coming_soon: false, date: '2 Feb, 2021' },
      short_description: 'A brutal exploration and survival game for 1–10 players set in Viking purgatory.',
      price_overview: { currency: 'USD', initial: 1999, final: 999, discount_percent: 50, display: '$9.99' },
      recommendations: { total: 410000 },
      platforms: { windows: true, mac: true, linux: true },
      storage_gb: 1,
    }),
  g(1593500, 'God of War', ['Action', 'Adventure', 'RPG'],
    'OS: Windows 10 64-bit | Processor: Intel i5-2500k / AMD Ryzen 3 1200 | Memory: 8 GB RAM | Graphics: NVIDIA GTX 960 4GB / AMD R9 290X | Storage: 70 GB',
    {
      developers: ['Santa Monica Studio'], publishers: ['PlayStation Publishing LLC'],
      release_date: { coming_soon: false, date: '14 Jan, 2022' },
      short_description: 'Kratos lives as a man outside the shadow of the gods in the realm of Norse monsters.',
      price_overview: { currency: 'USD', initial: 4999, final: 1999, discount_percent: 60, display: '$19.99' },
      metacritic: { score: 93, url: 'https://www.metacritic.com/game/pc/god-of-war' },
      recommendations: { total: 105000 },
      storage_gb: 70,
    }),
  g(1817070, "Marvel's Spider-Man Remastered", ['Action', 'Open World', 'Adventure'],
    'OS: Windows 10 64-bit | Processor: Intel Core i3-4160 | Memory: 8 GB RAM | Graphics: NVIDIA GTX 950 / AMD RX 470 | Storage: 75 GB',
    {
      developers: ['Insomniac Games'], publishers: ['PlayStation Publishing LLC'],
      release_date: { coming_soon: false, date: '12 Aug, 2022' },
      short_description: 'Swing through Marvel’s New York as an experienced Peter Parker.',
      price_overview: { currency: 'USD', initial: 5999, final: 2999, discount_percent: 50, display: '$29.99' },
      metacritic: { score: 87, url: 'https://www.metacritic.com/game/pc/marvels-spider-man-remastered' },
      recommendations: { total: 72000 },
      storage_gb: 75,
    }),
  g(2050650, 'Resident Evil 4', ['Action', 'Horror', 'Adventure'],
    'OS: Windows 10 64-bit | Processor: AMD Ryzen 3 1200 / Intel i5-7500 | Memory: 8 GB RAM | Graphics: AMD RX 560 4GB / NVIDIA GTX 1050 Ti | Storage: 67 GB',
    {
      developers: ['CAPCOM Co., Ltd.'], publishers: ['CAPCOM Co., Ltd.'],
      release_date: { coming_soon: false, date: '23 Mar, 2023' },
      short_description: 'Survival is just the beginning in this modernized reimagining of the 2005 classic.',
      price_overview: { currency: 'USD', initial: 3999, final: 1999, discount_percent: 50, display: '$19.99' },
      metacritic: { score: 91, url: 'https://www.metacritic.com/game/pc/resident-evil-4' },
      recommendations: { total: 105000 },
      storage_gb: 67,
    }),
  g(990080, 'Hogwarts Legacy', ['RPG', 'Open World', 'Adventure'],
    'OS: Windows 10 64-bit | Processor: Intel i5-6600 / AMD Ryzen 5 1400 | Memory: 16 GB RAM | Graphics: NVIDIA GTX 960 4GB / AMD RX 470 | Storage: 85 GB',
    {
      developers: ['Avalanche Software'], publishers: ['Warner Bros. Games'],
      release_date: { coming_soon: false, date: '10 Feb, 2023' },
      short_description: 'Experience Hogwarts in the 1800s as an open-world action RPG.',
      price_overview: { currency: 'USD', initial: 5999, final: 1799, discount_percent: 70, display: '$17.99' },
      metacritic: { score: 83, url: 'https://www.metacritic.com/game/pc/hogwarts-legacy' },
      recommendations: { total: 215000 },
      storage_gb: 85,
    }),
  g(553850, 'HELLDIVERS 2', ['Action', 'Shooter', 'FPS'],
    'OS: Windows 10 64-bit | Processor: Intel i7-4790K / AMD Ryzen 5 1500X | Memory: 8 GB RAM | Graphics: NVIDIA GTX 1050 Ti / AMD RX 470 | Storage: 100 GB',
    {
      developers: ['Arrowhead Game Studios'], publishers: ['PlayStation Publishing LLC'],
      release_date: { coming_soon: false, date: '8 Feb, 2024' },
      short_description: 'Fight for freedom across a hostile galaxy in cooperative third-person combat.',
      price_overview: { currency: 'USD', initial: 3999, final: 3999, discount_percent: 0, display: '$39.99' },
      metacritic: { score: 82, url: 'https://www.metacritic.com/game/pc/helldivers-2' },
      recommendations: { total: 680000 },
      storage_gb: 100,
    }),
  g(1623730, 'Palworld', ['Survival', 'Open World', 'Action', 'Indie'],
    'OS: Windows 10 64-bit | Processor: Intel i5-3570K | Memory: 16 GB RAM | Graphics: GeForce GTX 1050 2GB | Storage: 40 GB',
    {
      developers: ['Pocketpair'], publishers: ['Pocketpair'],
      release_date: { coming_soon: false, date: '19 Jan, 2024' },
      short_description: 'Fight, farm, build and work alongside mysterious creatures called Pals.',
      price_overview: { currency: 'USD', initial: 2999, final: 2249, discount_percent: 25, display: '$22.49' },
      recommendations: { total: 310000 },
      storage_gb: 40,
    }),
  g(413150, 'Stardew Valley', ['Indie', 'Simulation', 'RPG'],
    'OS: Windows Vista or greater | Processor: 2 Ghz | Memory: 2 GB RAM | Graphics: 256 mb video memory | Storage: 1 GB',
    {
      developers: ['ConcernedApe'], publishers: ['ConcernedApe'],
      release_date: { coming_soon: false, date: '26 Feb, 2016' },
      short_description: 'Turn your overgrown fields into a lively and bountiful farm.',
      price_overview: { currency: 'USD', initial: 1499, final: 1499, discount_percent: 0, display: '$14.99' },
      metacritic: { score: 89, url: 'https://www.metacritic.com/game/pc/stardew-valley' },
      recommendations: { total: 720000 },
      platforms: { windows: true, mac: true, linux: true },
      storage_gb: 1,
    }),
  g(105600, 'Terraria', ['Indie', 'Sandbox', 'Survival', 'Adventure'],
    'OS: Windows XP/Vista/7/8/10 | Processor: 2.0 GHz | Memory: 2.5 GB RAM | Graphics: 128 MB Shader Model 2.0 | Storage: 1 GB',
    {
      developers: ['Re-Logic'], publishers: ['Re-Logic'],
      release_date: { coming_soon: false, date: '16 May, 2011' },
      short_description: 'Dig, fight, explore, build in an action-packed sandbox adventure.',
      price_overview: { currency: 'USD', initial: 999, final: 999, discount_percent: 0, display: '$9.99' },
      metacritic: { score: 83, url: 'https://www.metacritic.com/game/pc/terraria' },
      recommendations: { total: 1120000 },
      platforms: { windows: true, mac: true, linux: true },
      storage_gb: 1,
    }),
  g(1551360, 'Forza Horizon 5', ['Racing', 'Open World', 'Sports'],
    'OS: Windows 10 64-bit | Processor: Intel i5-4460 / AMD Ryzen 3 1200 | Memory: 8 GB RAM | Graphics: NVIDIA GTX 970 / AMD RX 470 | Storage: 110 GB',
    {
      developers: ['Playground Games'], publishers: ['Xbox Game Studios'],
      release_date: { coming_soon: false, date: '8 Nov, 2021' },
      short_description: 'Explore the vibrant open-world landscapes of Mexico in hundreds of the world’s greatest cars.',
      price_overview: { currency: 'USD', initial: 5999, final: 2999, discount_percent: 50, display: '$29.99' },
      metacritic: { score: 91, url: 'https://www.metacritic.com/game/pc/forza-horizon-5' },
      recommendations: { total: 195000 },
      storage_gb: 110,
    }),
  g(275850, "No Man's Sky", ['Sandbox', 'Simulation', 'Adventure', 'Open World'],
    'OS: Windows 10/11 64-bit | Processor: Intel Core i3 | Memory: 8 GB RAM | Graphics: NVIDIA GTX 1060 3GB / AMD RX 470 | Storage: 15 GB',
    {
      developers: ['Hello Games'], publishers: ['Hello Games'],
      release_date: { coming_soon: false, date: '12 Aug, 2016' },
      short_description: 'An infinite procedurally generated universe to explore, build and survive.',
      price_overview: { currency: 'USD', initial: 5999, final: 2399, discount_percent: 60, display: '$23.99' },
      recommendations: { total: 245000 },
      platforms: { windows: true, mac: true, linux: false },
      storage_gb: 15,
    }),
  g(252490, 'Rust', ['Survival', 'Open World', 'Action'],
    'OS: Windows 10 64-bit | Processor: Intel Core i7-3770 / AMD FX-9590 | Memory: 10 GB RAM | Graphics: GTX 670 2GB / AMD R9 280 | Storage: 32 GB',
    {
      developers: ['Facepunch Studios'], publishers: ['Facepunch Studios'],
      release_date: { coming_soon: false, date: '8 Feb, 2018' },
      short_description: 'The only aim in Rust is to survive. Everything wants you to die.',
      price_overview: { currency: 'USD', initial: 3999, final: 3999, discount_percent: 0, display: '$39.99' },
      recommendations: { total: 960000 },
      platforms: { windows: true, mac: true, linux: false },
      storage_gb: 32,
    }),
  g(489830, 'The Elder Scrolls V: Skyrim Special Edition', ['RPG', 'Open World', 'Adventure'],
    'OS: Windows 7/8.1/10 64-bit | Processor: Intel i5-750 / AMD Phenom II X4-945 | Memory: 8 GB RAM | Graphics: NVIDIA GTX 470 / AMD HD 7870 | Storage: 12 GB',
    {
      developers: ['Bethesda Game Studios'], publishers: ['Bethesda Softworks'],
      release_date: { coming_soon: false, date: '27 Oct, 2016' },
      short_description: 'Winner of more than 200 Game of the Year Awards, remastered with stunning detail.',
      price_overview: { currency: 'USD', initial: 3999, final: 999, discount_percent: 75, display: '$9.99' },
      metacritic: { score: 74, url: 'https://www.metacritic.com/game/pc/the-elder-scrolls-v-skyrim-special-edition' },
      recommendations: { total: 185000 },
      storage_gb: 12,
    }),
  g(377160, 'Fallout 4', ['RPG', 'Open World', 'Action'],
    'OS: Windows 7/8/10 64-bit | Processor: Intel i5-2300 / AMD Phenom II X4 945 | Memory: 8 GB RAM | Graphics: NVIDIA GTX 550 Ti / AMD HD 7870 | Storage: 30 GB',
    {
      developers: ['Bethesda Game Studios'], publishers: ['Bethesda Softworks'],
      release_date: { coming_soon: false, date: '9 Nov, 2015' },
      short_description: 'As the sole survivor of Vault 111, you enter a world destroyed by nuclear war.',
      price_overview: { currency: 'USD', initial: 1999, final: 499, discount_percent: 75, display: '$4.99' },
      metacritic: { score: 84, url: 'https://www.metacritic.com/game/pc/fallout-4' },
      recommendations: { total: 265000 },
      storage_gb: 30,
    }),
]

export const FEATURED_MAP = new Map<number, SteamGame>(
  STEAM_FEATURED_GAMES.map((item) => [item.steam_appid, item]),
)

export function expandSearchAliases(query: string): string[] {
  const q = query.trim().toLowerCase()
  if (!q) return []
  const variants = new Set<string>([q])
  if (/\bgta\b/.test(q)) variants.add(q.replace(/\bgta\b/g, 'grand theft auto'))
  if (q.includes('grand theft auto')) variants.add(q.replace(/grand theft auto/g, 'gta'))
  if (/\brdr\b/.test(q)) variants.add(q.replace(/\brdr\b/g, 'red dead redemption'))
  if (/\bcs2\b/.test(q)) variants.add('counter-strike 2')
  if (/\bre\s*(\d+)/.test(q)) variants.add(q.replace(/\bre\s*(\d+)/, 'resident evil $1'))
  if (/\bcod\b/.test(q)) variants.add(q.replace(/\bcod\b/g, 'call of duty'))
  if (/\bbg3\b/.test(q)) variants.add("baldur's gate 3")
  return Array.from(variants)
}

export function steamStoreUrl(appid: number): string {
  return `https://store.steampowered.com/app/${appid}`
}

export function steamSearchUrl(term: string): string {
  return `https://store.steampowered.com/search/?term=${encodeURIComponent(term)}`
}

export function steamHeaderUrl(appid: number): string {
  return `https://cdn.cloudflare.steamstatic.com/steam/apps/${appid}/header.jpg`
}

export function getSteamGame(appid: number, catalog?: SteamGame[]): SteamGame | undefined {
  if (catalog) {
    const found = catalog.find((x) => x.steam_appid === appid)
    if (found) return found
  }
  return FEATURED_MAP.get(appid)
}

export function makeLiteSteamGame(appid: number, name: string): SteamGame {
  return {
    id: appid,
    steam_appid: appid,
    name,
    header_image: steamHeaderUrl(appid),
    screenshots: [],
    short_description: '',
    developers: [],
    publishers: [],
    release_date: { coming_soon: false, date: '' },
    genres: [],
    platforms: { windows: true, mac: false, linux: false },
    is_free: false,
    is_lite: true,
  }
}

async function fetchJsonTryUrls(urls: string[], timeoutMs = 25000): Promise<unknown> {
  let lastErr: unknown
  for (const url of urls) {
    const controller = new AbortController()
    const timer = setTimeout(() => controller.abort(), timeoutMs)
    try {
      const res = await fetch(url, { signal: controller.signal })
      if (!res.ok) throw new Error(`HTTP ${res.status}`)
      return await res.json()
    } catch (err) {
      lastErr = err
    } finally {
      clearTimeout(timer)
    }
  }
  throw lastErr ?? new Error('All endpoints failed')
}

interface SteamSpyEntry {
  appid: number
  name: string
  developer?: string
  publisher?: string
  positive?: number
  negative?: number
  price?: string
  initialprice?: string
  discount?: string
}

export async function fetchSteamSpyPage(page: number): Promise<SteamGame[]> {
  const raw = await fetchJsonTryUrls([
    `/api/proxy?target=steamspy&page=${page}`,
    `https://corsproxy.io/?url=${encodeURIComponent(`https://steamspy.com/api.php?request=all&page=${page}`)}`,
    `https://api.allorigins.win/raw?url=${encodeURIComponent(`https://steamspy.com/api.php?request=all&page=${page}`)}`,
  ], 30000)

  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return []
  const values = Object.values(raw as Record<string, SteamSpyEntry>)
  const out: SteamGame[] = []

  for (const item of values) {
    if (!item || !item.appid || !item.name) continue
    const finalCents = Number(item.price ?? 0)
    const initCents = Number(item.initialprice ?? finalCents)
    const discountPct = Number(item.discount ?? 0)
    const isFree = finalCents === 0 && initCents === 0
    const positive = Number(item.positive ?? 0)
    const total = positive + Number(item.negative ?? 0)
    const ratingScore = total >= 20 ? Math.round((positive / total) * 100) : undefined

    out.push({
      id: item.appid,
      steam_appid: item.appid,
      name: item.name,
      header_image: steamHeaderUrl(item.appid),
      screenshots: [],
      short_description: '',
      developers: item.developer ? [item.developer] : [],
      publishers: item.publisher ? [item.publisher] : [],
      release_date: { coming_soon: false, date: '' },
      genres: [],
      platforms: { windows: true, mac: false, linux: false },
      is_free: isFree,
      price_overview:
        finalCents > 0
          ? {
              currency: 'USD',
              initial: initCents || finalCents,
              final: finalCents,
              discount_percent: discountPct,
              display: `$${(finalCents / 100).toFixed(2)}`,
            }
          : undefined,
      recommendations: total > 0 ? { total } : undefined,
      metacritic:
        ratingScore !== undefined
          ? { score: ratingScore, url: steamStoreUrl(item.appid) }
          : undefined,
      is_lite: true,
    })
  }
  return out
}

export async function fetchFullSteamAppList(
  apiKey?: string,
  onProgress?: (loaded: number, hasMore: boolean) => void,
): Promise<SteamGame[]> {
  const key = apiKey?.trim()

  // Paginated official IStoreService/GetAppList/v1 when user provides a Steam API key
  if (key) {
    const collected: SteamGame[] = []
    let lastAppId = 0
    let hasMore = true
    let safety = 0

    while (hasMore && safety < 20) {
      safety += 1
      const raw = (await fetchJsonTryUrls([
        `/api/proxy?target=steam-applist&key=${encodeURIComponent(key)}&last_appid=${lastAppId}&max_results=50000`,
      ], 40000)) as { response?: { apps?: { appid: number; name: string }[]; have_more_results?: boolean; last_appid?: number } }

      const apps = raw?.response?.apps ?? []
      for (const a of apps) {
        if (a && a.appid && a.name && a.name.trim()) {
          collected.push(makeLiteSteamGame(a.appid, a.name.trim()))
        }
      }
      hasMore = Boolean(raw?.response?.have_more_results)
      lastAppId = raw?.response?.last_appid ?? 0
      onProgress?.(collected.length, hasMore)
      if (!apps.length) break
    }
    return collected
  }

  // Keyless ISteamApps/GetAppList/v2 fallback
  const raw = (await fetchJsonTryUrls([
    '/api/proxy?target=steam-applist',
    `https://corsproxy.io/?url=${encodeURIComponent('https://api.steampowered.com/ISteamApps/GetAppList/v2/')}`,
    `https://api.allorigins.win/raw?url=${encodeURIComponent('https://api.steampowered.com/ISteamApps/GetAppList/v2/')}`,
  ], 45000)) as { applist?: { apps?: { appid: number; name: string }[] } }

  const apps = raw?.applist?.apps ?? []
  const collected: SteamGame[] = []
  const seen = new Set<number>()
  for (const a of apps) {
    if (!a || !a.appid || !a.name) continue
    const clean = a.name.trim()
    if (!clean || seen.has(a.appid)) continue
    seen.add(a.appid)
    collected.push(makeLiteSteamGame(a.appid, clean))
  }
  onProgress?.(collected.length, false)
  return collected
}

export async function searchSteamLive(term: string): Promise<SteamGame[]> {
  const q = term.trim()
  if (!q) return []
  try {
    const raw = (await fetchJsonTryUrls([
      `/api/proxy?target=steam-search&term=${encodeURIComponent(q)}`,
      `https://corsproxy.io/?url=${encodeURIComponent(`https://store.steampowered.com/api/storesearch/?term=${encodeURIComponent(q)}&l=english&cc=US`)}`,
    ], 12000)) as {
      items?: {
        id: number
        name: string
        tiny_image?: string
        price?: { currency: string; initial: number; final: number }
      }[]
    }
    return (raw?.items ?? []).map((item) => ({
      id: item.id,
      steam_appid: item.id,
      name: item.name,
      header_image: steamHeaderUrl(item.id),
      screenshots: [],
      short_description: '',
      developers: [],
      publishers: [],
      release_date: { coming_soon: false, date: '' },
      genres: [],
      platforms: { windows: true, mac: false, linux: false },
      is_free: !item.price || item.price.final === 0,
      price_overview:
        item.price && item.price.final > 0
          ? {
              currency: item.price.currency || 'USD',
              initial: item.price.initial,
              final: item.price.final,
              discount_percent:
                item.price.initial > item.price.final
                  ? Math.round(((item.price.initial - item.price.final) / item.price.initial) * 100)
                  : 0,
              display: `$${(item.price.final / 100).toFixed(2)}`,
            }
          : undefined,
      is_lite: true,
    }))
  } catch {
    return []
  }
}

function stripHtml(html?: string): string {
  if (!html) return ''
  return html
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<li[^>]*>/gi, '• ')
    .replace(/<\/li>/gi, '\n')
    .replace(/<[^>]+>/g, '')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .trim()
}

export async function fetchSteamGameDetails(appid: number): Promise<SteamGame | null> {
  const cacheKey = `steam_detail_v6:${appid}`
  const cached = await idbGet<{ at: number; game: SteamGame }>(cacheKey)
  if (cached && Date.now() - cached.at < 24 * 60 * 60 * 1000) {
    return cached.game
  }

  try {
    const raw = (await fetchJsonTryUrls([
      `/api/proxy?target=steam-details&appid=${appid}`,
      `https://corsproxy.io/?url=${encodeURIComponent(`https://store.steampowered.com/api/appdetails?appids=${appid}&l=english&cc=US`)}`,
    ], 15000)) as Record<string, { success?: boolean; data?: Record<string, unknown> }>

    const entry = raw?.[String(appid)]
    if (!entry?.success || !entry.data) return null
    const d = entry.data

    const price = d.price_overview as
      | { currency: string; initial: number; final: number; discount_percent: number; final_formatted?: string }
      | undefined
    const reqs = d.pc_requirements as { minimum?: string; recommended?: string } | undefined
    const movies = Array.isArray(d.movies)
      ? (d.movies as { id: number; name: string; thumbnail: string; mp4?: { 480?: string; max?: string } }[])
          .filter((m) => m.mp4 && (m.mp4.max || m.mp4[480]))
          .map((m) => ({
            id: m.id,
            name: m.name,
            thumbnail: m.thumbnail,
            mp4: { 480: m.mp4?.[480] ?? '', max: m.mp4?.max ?? m.mp4?.[480] ?? '' },
          }))
      : undefined
    const screenshots = Array.isArray(d.screenshots)
      ? (d.screenshots as { id: number; path_thumbnail: string; path_full: string }[])
      : []

    const game: SteamGame = {
      id: appid,
      steam_appid: appid,
      name: String(d.name ?? ''),
      header_image: String(d.header_image ?? steamHeaderUrl(appid)),
      screenshots,
      movies,
      short_description: stripHtml(typeof d.short_description === 'string' ? d.short_description : ''),
      detailed_description: stripHtml(
        typeof d.about_the_game === 'string'
          ? d.about_the_game
          : typeof d.detailed_description === 'string'
            ? d.detailed_description
            : '',
      ),
      developers: Array.isArray(d.developers) ? (d.developers as string[]) : [],
      publishers: Array.isArray(d.publishers) ? (d.publishers as string[]) : [],
      release_date: (d.release_date as { coming_soon: boolean; date: string }) ?? {
        coming_soon: false,
        date: '',
      },
      genres: Array.isArray(d.genres) ? (d.genres as { id: string; description: string }[]) : [],
      platforms: (d.platforms as { windows: boolean; mac: boolean; linux: boolean }) ?? {
        windows: true,
        mac: false,
        linux: false,
      },
      price_overview: price
        ? {
            currency: price.currency,
            initial: price.initial,
            final: price.final,
            discount_percent: price.discount_percent,
            display: price.final_formatted || `$${(price.final / 100).toFixed(2)}`,
          }
        : undefined,
      is_free: Boolean(d.is_free),
      metacritic: d.metacritic as { score: number; url: string } | undefined,
      recommendations: d.recommendations as { total: number } | undefined,
      pc_requirements: reqs
        ? {
            minimum: stripHtml(reqs.minimum),
            recommended: stripHtml(reqs.recommended),
          }
        : undefined,
      is_lite: false,
    }

    await idbSet(cacheKey, { at: Date.now(), game })
    return game
  } catch {
    return null
  }
}

export function availableGenres(games: SteamGame[] = STEAM_FEATURED_GAMES): string[] {
  const set = new Set<string>()
  for (const item of games) {
    for (const gn of item.genres) {
      if (gn.description) set.add(gn.description)
    }
  }
  return Array.from(set).sort()
}
