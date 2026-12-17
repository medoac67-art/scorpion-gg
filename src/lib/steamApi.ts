import type { SteamGame } from '../types/steam'

type Row = SteamGame

function g(
  appid: number,
  name: string,
  genreDesc: string[],
  minReq: string,
  extra: Partial<SteamGame> = {},
): Row {
  const genreIds = [
    '1', // Action
    '2', // RPG
    '3', // Open World
    '4', // Adventure
    '5', // Strategy
    '6', // Free to Play
    '7', // Simulation
    '8', // Indie
    '9', // FPS
    '10', // Sports
    '11', // Shooter
    '12', // Racing
    '13', // Sandbox
    '14', // Survival
    '15', // Horror
  ]
  const genres = genreDesc.map((d, i) => ({ id: genreIds[i % genreIds.length], description: d }))
  const img = `https://cdn.cloudflare.steamstatic.com/steam/apps/${appid}/header.jpg`
  const ss = `https://cdn.cloudflare.steamstatic.com/steam/apps/${appid}/ss_1.1920x1080.jpg`
  return {
    steam_appid: appid,
    id: appid,
    name,
    header_image: img,
    short_description: `${name} — details, screenshots and system requirements.`,
    detailed_description: `${name} — screenshots, system requirements, reviews and pricing.`,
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
 * Catalog of popular Steam titles with real appids so the Steam CDN covers resolve.
 * No API keys required.
 * Deduplicated by appid so each title appears once.
 */
export const STEAM_FEATURED_GAMES: SteamGame[] = [
  // === AA / flagship ===
  g(1091500, 'Cyberpunk 2077', ['Action', 'RPG', 'Open World'],
    'OS: Windows 10 64-bit | Processor: Intel i7-6700 / AMD Ryzen 5 1600 | Memory: 12 GB RAM | Graphics: NVIDIA GTX 1060 6GB / AMD RX 580 8GB | Storage: 70 GB',
    {
      developers: ['CD Projekt RED'], publishers: ['CD Projekt RED'],
      release_date: { coming_soon: false, date: '10 Dec, 2020' },
      short_description: 'An open-world action-adventure RPG set in the megalopolis of Night City, where you play as a mercenary chasing a one-of-a-kind implant that is the key to immortality.',
      detailed_description: 'Cyberpunk 2077 is set in Night City, a megalopolis obsessed with power, glamour and body modification. You play as V, a mercenary outlaw going after a one-of-a-kind implant that is the key to immortality.',
      price_overview: { currency: 'USD', initial: 5999, final: 2999, discount_percent: 50, display: '$29.99' },
      metacritic: { score: 86, url: 'https://www.metacritic.com/game/pc/cyberpunk-2077' },
      recommendations: { total: 620400 },
      pc_requirements: {
        minimum: 'OS: Windows 10 64-bit | Processor: Intel i7-6700 / AMD Ryzen 5 1600 | Memory: 12 GB RAM | Graphics: NVIDIA GTX 1060 6GB / AMD RX 580 8GB | Storage: 70 GB',
        recommended: 'OS: Windows 10 64-bit | Processor: Intel i7-12700 / AMD Ryzen 7 5700X | Memory: 16 GB RAM | Graphics: NVIDIA RTX 2060 / AMD RX 5700 XT | Storage: 70 GB SSD',
      },
    }),
  g(1245620, 'Elden Ring', ['Action', 'RPG', 'Open World'],
    'OS: Windows 10/11 | Processor: Intel i5-8400 / AMD Ryzen 3 3300X | Memory: 12 GB RAM | Graphics: NVIDIA GTX 1060 3GB / AMD RX 580 4GB | Storage: 60 GB',
    {
      developers: ['FromSoftware, Inc.'], publishers: ['Bandai Namco Entertainment'],
      release_date: { coming_soon: false, date: '24 Feb, 2022' },
      short_description: 'THE NEW FANTASY ACTION RPG. Rise, Tarnished, and be guided by grace to brandish the power of the Elden Ring and become an Elden Lord in the Lands Between.',
      price_overview: { currency: 'USD', initial: 5999, final: 5999, discount_percent: 0, display: '$59.99' },
      metacritic: { score: 94, url: 'https://www.metacritic.com/game/pc/elden-ring' },
      recommendations: { total: 540000 },
    }),
  g(1174180, 'Red Dead Redemption 2', ['Action', 'Open World', 'Adventure'],
    'OS: Windows 7 SP1 | Processor: Intel i5-2500K / AMD FX-6300 | Memory: 8 GB RAM | Graphics: NVIDIA GTX 770 / AMD R9 280 | Storage: 150 GB',
    {
      developers: ['Rockstar Games'], publishers: ['Rockstar Games'],
      release_date: { coming_soon: false, date: '5 Dec, 2019' },
      short_description: 'Winner of over 175 Game of the Year Awards, RDR2 is the epic tale of outlaw Arthur Morgan and the infamous Van der Linde gang.',
      price_overview: { currency: 'USD', initial: 5999, final: 1979, discount_percent: 67, display: '$19.79' },
      metacritic: { score: 93, url: 'https://www.metacritic.com/game/pc/red-dead-redemption-2' },
      recommendations: { total: 480000 },
    }),
  g(1086940, "Baldur's Gate 3", ['RPG', 'Strategy', 'Adventure'],
    'OS: Windows 10 64-bit | Processor: Intel i5-4690 / AMD FX 8350 | Memory: 8 GB RAM | Graphics: NVIDIA GTX 970 / AMD RX 480 | Storage: 150 GB',
    {
      developers: ['Larian Studios'], publishers: ['Larian Studios'],
      release_date: { coming_soon: false, date: '3 Aug, 2023' },
      short_description: "A story-driven, party-based RPG set in the Forgotten Realms, where your choices shape a tale of fellowship, betrayal and power.",
      price_overview: { currency: 'USD', initial: 5999, final: 5999, discount_percent: 0, display: '$59.99' },
      metacritic: { score: 96, url: 'https://www.metacritic.com/game/pc/baldurs-gate-3' },
      recommendations: { total: 510000 },
      platforms: { windows: true, mac: true, linux: false },
    }),
  // === Free to play / esports ===
  g(730, 'Counter-Strike 2', ['FPS', 'Shooter', 'Free to Play'],
    'OS: Windows 10 | Processor: 4 hardware threads | Memory: 8 GB RAM | Graphics: 1 GB DirectX 11 | Storage: 85 GB',
    {
      developers: ['Valve'], publishers: ['Valve'],
      release_date: { coming_soon: false, date: '21 Aug, 2012' },
      short_description: 'For over two decades, Counter-Strike has offered an elite competitive experience shaped by millions of players globally.',
      is_free: true,
      metacritic: { score: 83, url: 'https://www.metacritic.com/game/pc/counter-strike-2' },
      recommendations: { total: 7200000 },
      platforms: { windows: true, mac: false, linux: true },
    }),
  g(570, 'Dota 2', ['Strategy', 'Free to Play', 'Action'],
    'OS: Windows 7 | Processor: Dual core 2.8 GHz | Memory: 4 GB RAM | Graphics: NVIDIA 9600GT / AMD HD 3600 | Storage: 60 GB',
    {
      developers: ['Valve'], publishers: ['Valve'],
      release_date: { coming_soon: false, date: '9 Jul, 2013' },
      short_description: 'Every day, millions of players worldwide enter battle as one of over a hundred Dota heroes.',
      is_free: true,
      metacritic: { score: 90, url: 'https://www.metacritic.com/game/pc/dota-2' },
      recommendations: { total: 2100000 },
      platforms: { windows: true, mac: true, linux: true },
    }),
  g(291550, 'Brawlhalla', ['Free to Play', 'Action'],
    'OS: Windows 7 | Processor: Dual core | Memory: 2 GB RAM | Graphics: DirectX 9 | Storage: 1 GB',
    {
      developers: ['Blue Streak'], publishers: ['Blue Mammoth'],
      release_date: { coming_soon: false, date: '20 Dec, 2017' },
      short_description: 'Brawlhalla is a free-to-play platform fighter with fast, accessible multiplayer combat.',
      is_free: true,
      recommendations: { total: 340000 },
    }),
  g(238960, 'Path of Exile', ['RPG', 'Action', 'Free to Play'],
    'OS: Windows 7 64-bit | Processor: Intel i3 / AMD FX-6300 | Memory: 4 GB RAM | Graphics: NVIDIA GTX 460 / AMD R7 250 | Storage: 20 GB',
    {
      developers: ['Grinding Gear Games'], publishers: ['Grinding Gear Games'],
      release_date: { coming_soon: false, date: '23 Mar, 2016' },
      short_description: 'A free action-RPG set in a dark world of suffering, betrayal and decay. Build your character and descend into the depths.',
      is_free: true,
      metacritic: { score: 86, url: 'https://www.metacritic.com/game/pc/path-of-exile' },
      recommendations: { total: 420000 },
    }),
  // === Shooters ===
  g(2358720, 'Black Myth: Wukong', ['Action', 'Adventure', 'RPG'],
    'OS: Windows 10 64-bit | Processor: Intel i5-8400 / AMD Ryzen 5 1600 | Memory: 16 GB RAM | Graphics: NVIDIA GTX 1080 / AMD RX 5700 | Storage: 130 GB',
    {
      developers: ['Game Science'], publishers: ['TiMi Studio Group'],
      release_date: { coming_soon: false, date: '20 Aug, 2024' },
      short_description: 'A dark and mythical open world action game set in a world inspired by "Journey to the West", a 16th-century Chinese novel.',
      price_overview: { currency: 'USD', initial: 5999, final: 5999, discount_percent: 0, display: '$59.99' },
      metacritic: { score: 81, url: 'https://www.metacritic.com/game/pc/black-myth-wukong' },
      recommendations: { total: 310000 },
    }),
  g(1085660, 'Destiny 2', ['FPS', 'Action', 'Free to Play'],
    'OS: Windows 7/10 64-bit | Processor: Intel i3-3250 / AMD FX-4350 | Memory: 6 GB RAM | Graphics: NVIDIA GTX 660 / AMD HD 7850 | Storage: 105 GB',
    {
      developers: ['Bungie'], publishers: ['Bungie'],
      release_date: { coming_soon: false, date: '1 Oct, 2019' },
      short_description: 'Destiny 2 is an action MMO with a single evolving world that you and your friends can join anytime, anywhere, free.',
      is_free: true,
      metacritic: { score: 83, url: 'https://www.metacritic.com/game/pc/destiny-2' },
      recommendations: { total: 390000 },
    }),
  g(3932890, 'Escape from Tarkov', ['FPS', 'Survival', 'Shooter'],
    'OS: Windows 10 | Processor: Intel i5-6600 / AMD Ryzen 5 1600 | Memory: 8 GB RAM | Graphics: NVIDIA GTX 1060 / AMD RX 570 | Storage: 100 GB',
    {
      developers: ['Battlestate Games'], publishers: ['Battlestate Games'],
      release_date: { coming_soon: false, date: '15 Nov, 2025' },
      short_description: 'Escape the Zone, manage your character and resources in a brutal high-stakes extraction shooter.',
      price_overview: { currency: 'USD', initial: 4499, final: 2699, discount_percent: 40, display: '$26.99' },
      metacritic: { score: 91, url: 'https://www.metacritic.com/game/pc/escape-from-tarkov' },
      recommendations: { total: 520000 },
    }),
  // === Soulslikes / action RPGs ===
  g(374320, 'Dark Souls III', ['Action', 'RPG'],
    'OS: Windows 7/10 64-bit | Processor: Intel i3-8100 / AMD FX-6350 | Memory: 4 GB RAM | Graphics: NVIDIA GTX 760 / AMD R7 380 | Storage: 30 GB',
    {
      developers: ['FromSoftware, Inc.'], publishers: ['Bandai Namco Entertainment'],
      release_date: { coming_soon: false, date: '12 Apr, 2017' },
      short_description: 'A third-person action RPG that combines punishing difficulty with epic narrative and challenging boss fights.',
      price_overview: { currency: 'USD', initial: 3999, final: 1999, discount_percent: 50, display: '$19.99' },
      metacritic: { score: 90, url: 'https://www.metacritic.com/game/pc/dark-souls-3' },
      recommendations: { total: 420000 },
    }),
  g(1145360, 'Hades', ['Action', 'RPG', 'Indie'],
    'OS: Windows 7 64-bit | Processor: Intel Core 2 Duo 2.4GHz | Memory: 4 GB RAM | Graphics: NVIDIA 9800GT / AMD HD 5570 | Storage: 5 GB',
    {
      developers: ['Supergiant Games'], publishers: ['Supergiant Games'],
      release_date: { coming_soon: false, date: '12 Sep, 2020' },
      short_description: 'Hades is a rogue-like dungeon crawler where you take the role of the god of the underworld as he attempts to escape his own home.',
      price_overview: { currency: 'USD', initial: 2499, final: 2499, discount_percent: 0, display: '$24.99' },
      metacritic: { score: 90, url: 'https://www.metacritic.com/game/pc/hades' },
      recommendations: { total: 680000 },
      platforms: { windows: true, mac: true, linux: true },
    }),
  g(892970, 'Valheim', ['Survival', 'Action', 'Open World'],
    'OS: Windows 10 64-bit | Processor: Intel i5-7600 / AMD Ryzen 5 1600 | Memory: 8 GB RAM | Graphics: NVIDIA GTX 1060 / AMD RX 570 | Storage: 2 GB',
    {
      developers: ['Hollow Point'], publishers: ['Hollow Point'],
      release_date: { coming_soon: false, date: '2 Feb, 2021' },
      short_description: 'Valheim, a Viking-inspired survival game where you prove yourself worthy to become a god.',
      price_overview: { currency: 'USD', initial: 1999, final: 1999, discount_percent: 0, display: '$19.99' },
      metacritic: { score: 86, url: 'https://www.metacritic.com/game/pc/valheim' },
      recommendations: { total: 1100000 },
    }),
  // === RPGs ===
  g(292030, 'The Witcher 3: Wild Hunt', ['RPG', 'Open World', 'Action'],
    'OS: Windows 7 64-bit | Processor: Intel i5-2500K / AMD Phenom II X4 940 | Memory: 6 GB RAM | Graphics: NVIDIA GTX 660 / AMD HD 7870 | Storage: 50 GB',
    {
      developers: ['CD Projekt RED'], publishers: ['CD Projekt RED'],
      release_date: { coming_soon: false, date: '18 May, 2015' },
      short_description: 'You are Geralt of Rivia, mercenary monster slayer. Before you stands a war-torn continent you can explore at will.',
      price_overview: { currency: 'USD', initial: 3999, final: 999, discount_percent: 75, display: '$9.99' },
      metacritic: { score: 93, url: 'https://www.metacritic.com/game/pc/the-witcher-3-wild-hunt' },
      recommendations: { total: 640000 },
    }),
  g(271590, 'Grand Theft Auto V Legacy', ['Action', 'Open World', 'Adventure'],
    'OS: Windows 10 64-bit | Processor: Intel Core i5 3470 / AMD X8 FX-8350 | Memory: 8 GB RAM | Graphics: NVIDIA GTX 660 2GB / AMD HD 7870 2GB | Storage: 120 GB',
    {
      developers: ['Rockstar North'], publishers: ['Rockstar Games'],
      release_date: { coming_soon: false, date: '14 Apr, 2015' },
      short_description: 'Grand Theft Auto V Legacy for PC offers players the option to explore the award-winning world of Los Santos and Blaine County.',
      price_overview: { currency: 'USD', initial: 2999, final: 1499, discount_percent: 50, display: '$14.99' },
      metacritic: { score: 96, url: 'https://www.metacritic.com/game/pc/grand-theft-auto-v' },
      recommendations: { total: 1750000 },
      platforms: { windows: true, mac: false, linux: false },
    }),
  g(3240220, 'Grand Theft Auto V Enhanced', ['Action', 'Open World', 'Adventure'],
    'OS: Windows 10 64-bit | Processor: Intel Core i7-4770 / AMD FX-9590 | Memory: 8 GB RAM | Graphics: NVIDIA GTX 1630 4GB / AMD RX 6400 4GB | Storage: 105 GB SSD',
    {
      developers: ['Rockstar North'], publishers: ['Rockstar Games'],
      release_date: { coming_soon: false, date: '4 Mar, 2025' },
      short_description: 'Experience Grand Theft Auto V Enhanced with upgraded visuals, faster loading and expanded Los Santos features.',
      price_overview: { currency: 'USD', initial: 2999, final: 1499, discount_percent: 50, display: '$14.99' },
      metacritic: { score: 92, url: '' },
      recommendations: { total: 145000 },
      platforms: { windows: true, mac: false, linux: false },
    }),
  g(12210, 'Grand Theft Auto IV: The Complete Edition', ['Action', 'Open World', 'Adventure'],
    'OS: Windows 10 64-bit | Processor: Intel Core 2 Duo 1.8 GHz / AMD Athlon X2 64 2.4 GHz | Memory: 2 GB RAM | Graphics: NVIDIA 7900 / ATI X1900 256MB | Storage: 22 GB',
    {
      developers: ['Rockstar North'], publishers: ['Rockstar Games'],
      release_date: { coming_soon: false, date: '24 Mar, 2020' },
      short_description: 'Follow Niko Bellic in Liberty City in Grand Theft Auto IV plus Episodes from Liberty City.',
      price_overview: { currency: 'USD', initial: 1999, final: 1999, discount_percent: 0, display: '$19.99' },
      metacritic: { score: 90, url: '' },
      recommendations: { total: 213000 },
      platforms: { windows: true, mac: false, linux: false },
    }),
  g(1547000, 'Grand Theft Auto: San Andreas – The Definitive Edition', ['Action', 'Open World', 'Adventure'],
    'OS: Windows 10 64-bit | Processor: Intel i5-6600K / AMD FX-6300 | Memory: 8 GB RAM | Graphics: NVIDIA GTX 760 2GB / AMD Radeon R9 280 3GB | Storage: 19 GB',
    {
      developers: ['Rockstar Games'], publishers: ['Rockstar Games'],
      release_date: { coming_soon: false, date: '19 Jan, 2023' },
      short_description: "Carl 'CJ' Johnson returns home to San Andreas to save his family and take control of the streets.",
      price_overview: { currency: 'USD', initial: 5999, final: 5999, discount_percent: 0, display: '$59.99' },
      metacritic: { score: 75, url: '' },
      recommendations: { total: 18000 },
      platforms: { windows: true, mac: false, linux: false },
    }),
  g(1546990, 'Grand Theft Auto: Vice City – The Definitive Edition', ['Action', 'Open World', 'Adventure'],
    'OS: Windows 10 64-bit | Processor: Intel i5-6600K / AMD FX-6300 | Memory: 8 GB RAM | Graphics: NVIDIA GTX 760 2GB / AMD Radeon R9 280 3GB | Storage: 10 GB',
    {
      developers: ['Rockstar Games'], publishers: ['Rockstar Games'],
      release_date: { coming_soon: false, date: '19 Jan, 2023' },
      short_description: "Welcome to the 1980s. Tommy Vercetti's tale of betrayal and revenge in neon-soaked Vice City.",
      price_overview: { currency: 'USD', initial: 5999, final: 5999, discount_percent: 0, display: '$59.99' },
      metacritic: { score: 76, url: '' },
      recommendations: { total: 10000 },
      platforms: { windows: true, mac: false, linux: false },
    }),
  g(1546970, 'Grand Theft Auto III – The Definitive Edition', ['Action', 'Open World', 'Adventure'],
    'OS: Windows 10 64-bit | Processor: Intel i5-6600K / AMD FX-6300 | Memory: 8 GB RAM | Graphics: NVIDIA GTX 760 2GB / AMD Radeon R9 280 3GB | Storage: 5 GB',
    {
      developers: ['Rockstar Games'], publishers: ['Rockstar Games'],
      release_date: { coming_soon: false, date: '19 Jan, 2023' },
      short_description: 'The open-world classic set in Liberty City returns with updated visuals and controls.',
      price_overview: { currency: 'USD', initial: 5999, final: 5999, discount_percent: 0, display: '$59.99' },
      metacritic: { score: 74, url: '' },
      recommendations: { total: 8000 },
      platforms: { windows: true, mac: false, linux: false },
    }),
  // === Sim / sandbox ===
  g(1250410, 'Microsoft Flight Simulator (2020)', ['Simulation'],
    'OS: Windows 10 64-bit | Processor: Intel i5-8400 / AMD Ryzen 3 1200 | Memory: 16 GB RAM | Graphics: NVIDIA GTX 970 / AMD RX 570 | Storage: 50 GB',
    {
      developers: ['Xbox Game Studios'], publishers: ['Xbox Game Studios'],
      release_date: { coming_soon: false, date: '18 Aug, 2020' },
      short_description: 'The world, as you see it, from the cockpit of a beautiful, open-world flight simulator.',
      price_overview: { currency: 'USD', initial: 8999, final: 8999, discount_percent: 0, display: '$89.99' },
      metacritic: { score: 89, url: 'https://www.metacritic.com/game/pc/microsoft-flight-simulator' },
      recommendations: { total: 280000 },
    }),
  g(285920, 'TerraTech', ['Sandbox', 'Survival', 'Action'],
    'OS: Windows 7 | Processor: Intel i5 / AMD Ryzen 5 | Memory: 8 GB RAM | Graphics: NVIDIA GTX 950 / AMD R9 380 | Storage: 2 GB',
    {
      developers: ['Dovetail Games'], publishers: ['Dovetail Games'],
      release_date: { coming_soon: false, date: '19 Sep, 2018' },
      short_description: 'An alien planet survival and vehicle-building game with endless procedural content.',
      price_overview: { currency: 'USD', initial: 2499, final: 1749, discount_percent: 30, display: '$17.49' },
      recommendations: { total: 90000 },
    }),
  g(314650, 'SpaceEngine', ['Simulation', 'Sandbox'],
    'OS: Windows 10 64-bit | Processor: Intel i3 / AMD FX-6350 | Memory: 4 GB RAM | Graphics: NVIDIA 570 / AMD HD 6790 | Storage: 1 GB',
    {
      developers: ['Space Engine'], publishers: ['Space Engine'],
      release_date: { coming_soon: false, date: '4 Aug, 2021' },
      short_description: 'An interactive space simulator that provides access to a fully simulated universe.',
      price_overview: { currency: 'USD', initial: 2499, final: 2499, discount_percent: 0, display: '$24.99' },
      recommendations: { total: 260000 },
    }),
  // === Racing / sports ===
  g(2488620, 'F1 24', ['Racing', 'Sports'],
    'OS: Windows 10 | Processor: Intel i5-6600K / AMD Ryzen 5 1600 | Memory: 8 GB RAM | Graphics: NVIDIA GTX 1080 / AMD RX 5700 | Storage: 70 GB',
    {
      developers: ['Codemasters'], publishers: ['EA Sports'],
      release_date: { coming_soon: false, date: '31 May, 2024' },
      short_description: 'Official FIA Formula One World Championship video game. Race on legendary tracks with the real F1 grid.',
      price_overview: { currency: 'USD', initial: 6999, final: 3499, discount_percent: 50, display: '$34.99' },
      metacritic: { score: 88, url: 'https://www.metacritic.com/game/pc/f1-2024' },
      recommendations: { total: 120000 },
    }),
  g(2669320, 'EA Sports FC 25', ['Sports'],
    'OS: Windows 10 | Processor: Intel i3-4340 / AMD Ryzen 3 1200 | Memory: 4 GB RAM | Graphics: NVIDIA GTX 450 / AMD Radeon R7 | Storage: 50 GB',
    {
      developers: ['EA Canada'], publishers: ['EA Sports'],
      release_date: { coming_soon: false, date: '27 Sep, 2024' },
      short_description: 'EA Sports FC 25 brings a new era to football with hyperreal gameplay, new venues and modes.',
      price_overview: { currency: 'USD', initial: 6999, final: 6999, discount_percent: 0, display: '$69.99' },
      metacritic: { score: 78, url: 'https://www.metacritic.com/game/pc/ea-sports-fc-25' },
      recommendations: { total: 250000 },
    }),
  // === Indie / roguelike ===
  g(367520, 'Hollow Knight', ['Indie', 'Action', 'Adventure'],
    'OS: Windows 7 | Processor: Intel Core 2 Duo / AMD Athlon 64 | Memory: 4 GB RAM | Graphics: Intel 4000 Series / AMD R7 | Storage: 500 MB',
    {
      developers: ['Team Cherry'], publishers: ['Team Cherry'],
      release_date: { coming_soon: false, date: '24 Feb, 2017' },
      short_description: 'A grand adventure metroidvania of a half-awakened insect exploring a vast underground kingdom of beauty and decay.',
      price_overview: { currency: 'USD', initial: 1499, final: 1499, discount_percent: 0, display: '$14.99' },
      metacritic: { score: 88, url: 'https://www.metacritic.com/game/pc/hollow-knight' },
      recommendations: { total: 580000 },
      platforms: { windows: true, mac: true, linux: true },
    }),
  g(1313140, 'Cult of the Lamb', ['Action', 'Indie', 'Survival'],
    'OS: Windows 10 | Processor: Intel i5 / AMD Ryzen 5 | Memory: 8 GB RAM | Graphics: NVIDIA GTX 1060 / AMD RX 570 | Storage: 5 GB',
    {
      developers: ['Massive Chameleon'], publishers: ['Devolver Digital'],
      release_date: { coming_soon: false, date: '7 Mar, 2022' },
      short_description: 'A fast-paced farming sim where you must sacrifice everything to build your cult and save your god.',
      price_overview: { currency: 'USD', initial: 1999, final: 1999, discount_percent: 0, display: '$19.99' },
      metacritic: { score: 88, url: 'https://www.metacritic.com/game/pc/cult-of-the-lamb' },
      recommendations: { total: 310000 },
    }),
  g(275850, 'No Man\'s Sky', ['Sandbox', 'Simulation', 'Adventure'],
    'OS: Windows 10 | Processor: Intel i3 / AMD A8 | Memory: 4 GB RAM | Graphics: NVIDIA GTX 660 / AMD HD 7870 | Storage: 15 GB',
    {
      developers: ['Hello Games'], publishers: ['Hello Games'],
      release_date: { coming_soon: false, date: '12 Jul, 2016' },
      short_description: 'An open universe survival game where you build bases, craft, explore and expand across a procedurally generated galaxy.',
      price_overview: { currency: 'USD', initial: 3999, final: 2399, discount_percent: 40, display: '$23.99' },
      metacritic: { score: 84, url: 'https://www.metacritic.com/game/pc/no-mans-sky' },
      recommendations: { total: 420000 },
    }),
  // === Expanded Free to Play & Classics ===
  g(1172470, 'Apex Legends', ['FPS', 'Shooter', 'Free to Play'],
    'OS: Windows 10 64-bit | Processor: Intel i3-6300 / AMD FX-4350 | Memory: 6 GB RAM | Graphics: NVIDIA GT 640 / Radeon HD 7730 | Storage: 75 GB',
    {
      developers: ['Respawn Entertainment'], publishers: ['Electronic Arts'],
      release_date: { coming_soon: false, date: '5 Nov, 2020' },
      short_description: 'Conquer with character in Apex Legends, a free-to-play Hero Shooter where legendary characters battle for glory and fortune.',
      is_free: true,
      metacritic: { score: 88, url: 'https://www.metacritic.com/game/pc/apex-legends' },
      recommendations: { total: 820000 },
    }),
  g(230410, 'Warframe', ['Action', 'RPG', 'Free to Play'],
    'OS: Windows 7 64-bit | Processor: Intel Core i7-860 / AMD FX-4170 | Memory: 4 GB RAM | Graphics: DirectX 11 GPU | Storage: 50 GB',
    {
      developers: ['Digital Extremes'], publishers: ['Digital Extremes'],
      release_date: { coming_soon: false, date: '25 Mar, 2013' },
      short_description: 'Awaken as an unstoppable warrior and battle alongside your friends in this story-driven free-to-play online action game.',
      is_free: true,
      metacritic: { score: 86, url: 'https://www.metacritic.com/game/pc/warframe' },
      recommendations: { total: 600000 },
    }),
  g(440, 'Team Fortress 2', ['FPS', 'Action', 'Free to Play'],
    'OS: Windows 7 | Processor: 1.7 GHz Processor | Memory: 1 GB RAM | Graphics: DirectX 8.1 | Storage: 15 GB',
    {
      developers: ['Valve'], publishers: ['Valve'],
      release_date: { coming_soon: false, date: '10 Oct, 2007' },
      short_description: 'Nine distinct classes provide a broad range of tactical abilities and personalities in this classic free-to-play team shooter.',
      is_free: true,
      metacritic: { score: 92, url: 'https://www.metacritic.com/game/pc/team-fortress-2' },
      recommendations: { total: 1050000 },
      platforms: { windows: true, mac: true, linux: true },
    }),
  g(413150, 'Stardew Valley', ['Indie', 'Simulation', 'RPG'],
    'OS: Windows Vista or greater | Processor: 2 GHz | Memory: 2 GB RAM | Graphics: 256 MB video memory | Storage: 500 MB',
    {
      developers: ['ConcernedApe'], publishers: ['ConcernedApe'],
      release_date: { coming_soon: false, date: '26 Feb, 2016' },
      short_description: "You've inherited your grandfather's old farm plot in Stardew Valley. Learn to live off the land and turn overgrown fields into a thriving home.",
      price_overview: { currency: 'USD', initial: 1499, final: 1499, discount_percent: 0, display: '$14.99' },
      metacritic: { score: 89, url: 'https://www.metacritic.com/game/pc/stardew-valley' },
      recommendations: { total: 710000 },
      platforms: { windows: true, mac: true, linux: true },
    }),
  g(105600, 'Terraria', ['Sandbox', 'Adventure', 'Indie'],
    'OS: Windows Xp, Vista, 7, 8/8.1, 10 | Processor: 2.0 GHz | Memory: 2 GB RAM | Graphics: 128 MB Video Memory | Storage: 200 MB',
    {
      developers: ['Re-Logic'], publishers: ['Re-Logic'],
      release_date: { coming_soon: false, date: '16 May, 2011' },
      short_description: 'Dig, fight, explore, build! Nothing is impossible in this action-packed sandbox adventure game.',
      price_overview: { currency: 'USD', initial: 999, final: 499, discount_percent: 50, display: '$4.99' },
      metacritic: { score: 83, url: 'https://www.metacritic.com/game/pc/terraria' },
      recommendations: { total: 1080000 },
      platforms: { windows: true, mac: true, linux: true },
    }),
  g(264710, 'Subnautica', ['Survival', 'Open World', 'Adventure'],
    'OS: Windows Vista SP2 64-bit | Processor: Intel Haswell 2 cores | Memory: 8 GB RAM | Graphics: Intel HD 4600 | Storage: 20 GB',
    {
      developers: ['Unknown Worlds Entertainment'], publishers: ['Unknown Worlds Entertainment'],
      release_date: { coming_soon: false, date: '23 Jan, 2018' },
      short_description: 'Descend into the depths of an alien underwater world filled with wonder and peril.',
      price_overview: { currency: 'USD', initial: 2999, final: 1499, discount_percent: 50, display: '$14.99' },
      metacritic: { score: 87, url: 'https://www.metacritic.com/game/pc/subnautica' },
      recommendations: { total: 260000 },
      platforms: { windows: true, mac: true, linux: false },
    }),
  g(620, 'Portal 2', ['Adventure', 'Action', 'Indie'],
    'OS: Windows 7 | Processor: 3.0 GHz P4 | Memory: 2 GB RAM | Graphics: DirectX 9 128 MB | Storage: 8 GB',
    {
      developers: ['Valve'], publishers: ['Valve'],
      release_date: { coming_soon: false, date: '18 Apr, 2011' },
      short_description: 'The Perpetual Testing Initiative has been expanded to allow you to design co-op puzzles for you and your friends.',
      price_overview: { currency: 'USD', initial: 999, final: 199, discount_percent: 80, display: '$1.99' },
      metacritic: { score: 95, url: 'https://www.metacritic.com/game/pc/portal-2' },
      recommendations: { total: 350000 },
      platforms: { windows: true, mac: true, linux: true },
    }),
  g(1551360, 'Forza Horizon 5', ['Racing', 'Open World', 'Sports'],
    'OS: Windows 10 64-bit | Processor: Intel i5-4460 / AMD Ryzen 3 1200 | Memory: 8 GB RAM | Graphics: NVIDIA GTX 970 / AMD RX 470 | Storage: 110 GB',
    {
      developers: ['Playground Games'], publishers: ['Xbox Game Studios'],
      release_date: { coming_soon: false, date: '8 Nov, 2021' },
      short_description: 'Explore the vibrant open world landscapes of Mexico with limitless, fun driving action.',
      price_overview: { currency: 'USD', initial: 5999, final: 2999, discount_percent: 50, display: '$29.99' },
      metacritic: { score: 92, url: 'https://www.metacritic.com/game/pc/forza-horizon-5' },
      recommendations: { total: 210000 },
    }),
  // === Horror ===
  g(1627720, 'Lies of P', ['Action', 'RPG'],
    'OS: Windows 10 64-bit | Processor: Intel i5-9400F / AMD Ryzen 5 3600 | Memory: 16 GB RAM | Graphics: NVIDIA GTX 1060 / AMD RX 580 | Storage: 50 GB',
    {
      developers: ['Round8 Studio'], publishers: ['Team17'],
      release_date: { coming_soon: false, date: '19 Sep, 2023' },
      short_description: 'A gothic action RPG set in an industrial world inspired by Pinocchio, where you fight as a puppet with a prosthetic arm.',
      price_overview: { currency: 'USD', initial: 3999, final: 3999, discount_percent: 0, display: '$39.99' },
      metacritic: { score: 80, url: 'https://www.metacritic.com/game/pc/lies-of-p' },
      recommendations: { total: 140000 },
    }),
]

const SEARCH_ALIASES: Record<string, string> = {
  gta: 'grand theft auto',
  gtav: 'grand theft auto v',
  gta5: 'grand theft auto v',
  gta4: 'grand theft auto iv',
  gtaiv: 'grand theft auto iv',
  gtasa: 'grand theft auto san andreas',
  gtavc: 'grand theft auto vice city',
  gta3: 'grand theft auto iii',
  gtaiii: 'grand theft auto iii',
  rdr: 'red dead redemption',
  rdr2: 'red dead redemption 2',
  cs2: 'counter strike 2',
  csgo: 'counter strike 2',
  ds3: 'dark souls iii',
  bg3: 'baldurs gate 3',
  poe: 'path of exile',
  tf2: 'team fortress 2',
  fh5: 'forza horizon 5',
  msfs: 'microsoft flight simulator',
  fc25: 'ea sports fc 25',
  eft: 'escape from tarkov',
  w3: 'witcher 3',
}

function normalizeSearch(s: string): string {
  return s
    .toLowerCase()
    .replace(/['’]/g, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()
}

function getAcronym(s: string): string {
  return normalizeSearch(s)
    .split(/\s+/)
    .filter(Boolean)
    .map((w) => w[0])
    .join('')
}

/** Smart game matcher supporting substrings, acronyms (e.g. GTA -> Grand Theft Auto), and aliases. */
export function matchesGameQuery(game: SteamGame, rawQuery: string): boolean {
  const qNorm = normalizeSearch(rawQuery)
  if (!qNorm) return true
  const expanded = SEARCH_ALIASES[qNorm] ?? qNorm
  const romanMap: Record<string, string> = { '3': 'iii', '4': 'iv', '5': 'v', iii: '3', iv: '4', v: '5' }

  const fields = [
    game.name,
    ...game.genres.map((gn) => gn.description),
    ...game.developers,
    ...game.publishers,
  ]
  const haystack = normalizeSearch(fields.join(' '))
  const nameNorm = normalizeSearch(game.name)
  const acronym = getAcronym(game.name)

  if (haystack.includes(qNorm) || haystack.includes(expanded)) return true
  if (qNorm.length >= 2 && acronym.startsWith(qNorm)) return true

  const qTokens = expanded
    .split(/\s+/)
    .filter(Boolean)
    .map((tok) => SEARCH_ALIASES[tok] ?? tok)
    .join(' ')
    .split(/\s+/)
    .filter(Boolean)

  const hWords = haystack.split(/\s+/)
  const hSet = new Set(hWords)
  return qTokens.every((tok) => {
    if (hSet.has(tok) || nameNorm.includes(tok)) return true
    const alt = romanMap[tok]
    return alt ? hSet.has(alt) : false
  })
}

/** Search across the catalog by name, acronym, alias, genre, developer or publisher. */
export function searchSteam(query: string): SteamGame[] {
  if (!query.trim()) return STEAM_FEATURED_GAMES
  return STEAM_FEATURED_GAMES.filter((g) => matchesGameQuery(g, query))
}

/** Look up a game by Steam appid. Returns undefined if not in catalog. */
export function getSteamGame(appid: number): SteamGame | undefined {
  return STEAM_FEATURED_GAMES.find((g) => g.steam_appid === appid)
}

/** Look up a game by name (exact, case-insensitive). */
export function getSteamGameByName(name: string): SteamGame | undefined {
  return STEAM_FEATURED_GAMES.find(
    (g) => g.name.toLowerCase() === name.trim().toLowerCase(),
  )
}

export const steamStoreUrl = (appid: number) => `https://store.steampowered.com/app/${appid}`
export const steamCapsuleUrl = (appid: number) =>
  `https://cdn.cloudflare.steamstatic.com/steam/apps/${appid}/capsule_616x353.jpg`
export const steamTrailerSearchUrl = (name: string) =>
  `https://www.youtube.com/results?search_query=${encodeURIComponent(name + ' official trailer')}`
export const steamSearchUrl = (term: string) =>
  `https://store.steampowered.com/search/?term=${encodeURIComponent(term)}`

/** Distinct genre labels available in the catalog. */
export function availableGenres(): string[] {
  const set = new Set<string>()
  for (const g of STEAM_FEATURED_GAMES) for (const gn of g.genres) set.add(gn.description)
  return Array.from(set).sort()
}

