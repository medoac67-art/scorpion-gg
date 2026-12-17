export type Lang =
  | 'en'
  | 'en-US'
  | 'en-GB'
  | 'ar'
  | 'ar-MA'
  | 'ar-DZ'
  | 'ar-TN'
  | 'ar-LY'
  | 'ar-SY'
  | 'ar-PS'
  | 'ar-AE'
  | 'ar-SA'
  | 'ar-EG'
  | 'fr'
  | 'hi'
  | 'ru'
  | 'zh'
  | 'ja'
  | 'ko'
  | 'it'
  | 'fa'
  | 'pt'
  | 'es'

export interface LangOption {
  code: Lang
  label: string
  rtl?: boolean
}

export const LANGUAGE_OPTIONS: LangOption[] = [
  { code: 'en-US', label: 'English (US)' },
  { code: 'en-GB', label: 'English (UK)' },
  { code: 'ar', label: 'العربية (الفصحى)', rtl: true },
  { code: 'ar-MA', label: 'الدارجة المغربية', rtl: true },
  { code: 'ar-DZ', label: 'الدارجة الجزائرية', rtl: true },
  { code: 'ar-TN', label: 'الدارجة التونسية', rtl: true },
  { code: 'ar-LY', label: 'اللهجة الليبية', rtl: true },
  { code: 'ar-SY', label: 'اللهجة السورية', rtl: true },
  { code: 'ar-PS', label: 'اللهجة الفلسطينية', rtl: true },
  { code: 'ar-AE', label: 'اللهجة الإماراتية', rtl: true },
  { code: 'ar-SA', label: 'اللهجة السعودية', rtl: true },
  { code: 'ar-EG', label: 'اللهجة المصرية', rtl: true },
  { code: 'fr', label: 'Français' },
  { code: 'es', label: 'Español' },
  { code: 'pt', label: 'Português' },
  { code: 'it', label: 'Italiano' },
  { code: 'ru', label: 'Русский' },
  { code: 'fa', label: 'فارسی', rtl: true },
  { code: 'hi', label: 'हिन्दी' },
  { code: 'zh', label: '中文' },
  { code: 'ja', label: '日本語' },
  { code: 'ko', label: '한국어' },
]

export function isRtlLang(lang: Lang | undefined): boolean {
  if (!lang) return false
  return lang === 'fa' || lang === 'ar' || lang.startsWith('ar-')
}

export interface TranslationPack {
  store: string
  wishlist: string
  settings: string
  changelog: string
  about: string
  searchPlaceholder: string
  featured: string
  viewGame: string
  hotDeals: string
  topRated: string
  bestUnder10: string
  lightPcGames: string
  freeToPlay: string
  comingSoon: string
  noGamesFound: string
  previous: string
  next: string
  pageOf: (p: number, t: number) => string
  titlesCount: (shown: number, total: number) => string
  backToStore: string
  screenshots: string
  pcRequirements: string
  minimum: string
  recommended: string
  similarGames: string
  recommendations: string
  viewOnSteam: string
  gameNotFound: string
  gameNotFoundSub: string
  searchSteam: string
  addToWishlist: string
  inWishlist: string
  wishlistTitle: string
  wishlistEmpty: string
  wishlistEmptySub: string
  clearAll: string
  savedGames: (n: number) => string
  pcCheckTitle: string
  pcCheckGood: string
  pcCheckOk: string
  pcCheckLow: string
  pcCheckSetup: string
  notFoundTitle: string
  notFoundSub: string
  resetDefaults: string
  resetDone: string
  saveSettings: string
  saved: string
  backupTitle: string
  backupDesc: string
  exportBackup: string
  importBackup: string
  backupImported: string
  backupError: string
  pcSpecsTab: string
  pcSpecsDesc: string
  ramLabel: string
  gpuTierLabel: string
  gpuLow: string
  gpuMid: string
  gpuHigh: string
  gpuUltra: string
  download: string
  localCatalog: string
  by: string
  langSwitch: string
  allGenres: string
  allPlatforms: string
  sortPopular: string
  sortRating: string
  sortRelease: string
  sortName: string
  freeLabel: string
  soonLabel: string
  copySpecs: string
  copied: string
  printPdf: string
  quickPreview: string
  resultsCount: (n: number) => string
}

const EN_BASE: TranslationPack = {
  store: 'Store',
  wishlist: 'Wishlist',
  settings: 'Settings',
  changelog: 'Changelog',
  about: 'About',
  searchPlaceholder: 'Search the catalog',
  featured: 'Featured',
  viewGame: 'View Game',
  hotDeals: 'Hot Deals',
  topRated: 'Top Rated',
  bestUnder10: 'Best Under $10',
  lightPcGames: 'Light PC Games',
  freeToPlay: 'Free to Play',
  comingSoon: 'Coming Soon',
  noGamesFound: 'No games found. Try clearing filters.',
  previous: 'Previous',
  next: 'Next',
  pageOf: (p, t) => `Page ${p} of ${t}`,
  titlesCount: (shown, total) => `${shown} of ${total} titles · keyless local catalog`,
  backToStore: 'Back to Store',
  screenshots: 'Screenshots',
  pcRequirements: 'PC Requirements',
  minimum: 'Minimum',
  recommended: 'Recommended',
  similarGames: 'Similar Games',
  recommendations: 'recommendations',
  viewOnSteam: 'View on Steam Store',
  gameNotFound: 'Game not found in catalog',
  gameNotFoundSub: "This title isn't in the local catalog. Try searching for it on Steam.",
  searchSteam: 'Search Steam',
  addToWishlist: 'Add to Wishlist',
  inWishlist: 'In Wishlist',
  wishlistTitle: 'My Wishlist',
  wishlistEmpty: 'Your wishlist is empty.',
  wishlistEmptySub: 'Tap the heart icon on any game to save it here.',
  clearAll: 'Clear all',
  savedGames: (n) => `${n} saved ${n === 1 ? 'game' : 'games'}`,
  pcCheckTitle: 'Your PC Check (Estimate)',
  pcCheckGood: 'Likely runs smoothly',
  pcCheckOk: 'Meets minimum RAM',
  pcCheckLow: 'May struggle (low RAM)',
  pcCheckSetup: 'Set your PC specs in Settings to check compatibility.',
  notFoundTitle: 'Page not found',
  notFoundSub: 'The page you are looking for does not exist or has moved.',
  resetDefaults: 'Reset to defaults',
  resetDone: 'Reset!',
  saveSettings: 'Save Settings',
  saved: 'Saved ✓',
  backupTitle: 'Backup & Restore',
  backupDesc: 'Export or import your settings, PC specs, and wishlist as a JSON file.',
  exportBackup: 'Export JSON',
  importBackup: 'Import JSON',
  backupImported: 'Backup restored successfully!',
  backupError: 'Invalid backup file. Please choose a valid Scorpion GG JSON file.',
  pcSpecsTab: 'PC Specs',
  pcSpecsDesc: 'Used for quick local compatibility estimates on game pages.',
  ramLabel: 'Installed RAM (GB)',
  gpuTierLabel: 'GPU Tier',
  gpuLow: 'Entry / Integrated',
  gpuMid: 'Mid-range (GTX 1060 / RX 580)',
  gpuHigh: 'High-end (RTX 2060–3070)',
  gpuUltra: 'Ultra (RTX 4070+)',
  download: 'Download',
  localCatalog: 'keyless local catalog',
  by: 'by',
  langSwitch: 'AR',
  allGenres: 'All genres',
  allPlatforms: 'All platforms',
  sortPopular: 'Most Popular',
  sortRating: 'Top Rated',
  sortRelease: 'Newest',
  sortName: 'Name (A–Z)',
  freeLabel: 'Free',
  soonLabel: 'Soon',
  copySpecs: 'Copy Specs',
  copied: 'Copied ✓',
  printPdf: 'Print / PDF',
  quickPreview: 'Quick Preview',
  resultsCount: (n) => `${n} matching ${n === 1 ? 'game' : 'games'}`,
}

const AR_BASE: TranslationPack = {
  store: 'المتجر',
  wishlist: 'المفضلة',
  settings: 'الإعدادات',
  changelog: 'التحديثات',
  about: 'عن الموقع',
  searchPlaceholder: 'ابحث في الألعاب...',
  featured: 'مميز',
  viewGame: 'عرض اللعبة',
  hotDeals: 'أقوى التخفيضات',
  topRated: 'الأعلى تقييماً',
  bestUnder10: 'أفضل الألعاب أقل من $10',
  lightPcGames: 'ألعاب خفيفة للـ PC',
  freeToPlay: 'مجانية للعب',
  comingSoon: 'قريباً',
  noGamesFound: 'لم يتم العثور على ألعاب. جرّب مسح الفلاتر.',
  previous: 'السابق',
  next: 'التالي',
  pageOf: (p, t) => `صفحة ${p} من ${t}`,
  titlesCount: (shown, total) => `${shown} من أصل ${total} لعبة · كتالوج محلي مجاني`,
  backToStore: 'العودة للمتجر',
  screenshots: 'صور اللعبة',
  pcRequirements: 'متطلبات التشغيل (PC)',
  minimum: 'الحد الأدنى',
  recommended: 'الموصى به',
  similarGames: 'ألعاب مشابهة',
  recommendations: 'توصية',
  viewOnSteam: 'عرض في Steam',
  gameNotFound: 'اللعبة غير موجودة في الكتالوج',
  gameNotFoundSub: 'هذا العنوان غير متوفر محلياً، يمكنك البحث عنه مباشرة في Steam.',
  searchSteam: 'بحث في Steam',
  addToWishlist: 'إضافة للمفضلة',
  inWishlist: 'في المفضلة',
  wishlistTitle: 'قائمة المفضلة',
  wishlistEmpty: 'قائمة المفضلة فارغة.',
  wishlistEmptySub: 'اضغط على أيقونة القلب في أي لعبة لحفظها هنا.',
  clearAll: 'مسح الكل',
  savedGames: (n) => `${n} ألعاب محفوظة`,
  pcCheckTitle: 'فحص التوافق مع جهازك (تقديري)',
  pcCheckGood: 'غالباً ستعمل بسلاسة',
  pcCheckOk: 'تحقق الحد الأدنى للذاكرة',
  pcCheckLow: 'قد تواجه بطئاً (RAM منخفضة)',
  pcCheckSetup: 'أدخل مواصفات جهازك في الإعدادات لفحص التوافق.',
  notFoundTitle: 'الصفحة غير موجودة',
  notFoundSub: 'الصفحة التي تبحث عنها غير موجودة أو تم نقلها.',
  resetDefaults: 'استعادة الافتراضي',
  resetDone: 'تمت الاستعادة!',
  saveSettings: 'حفظ الإعدادات',
  saved: 'تم الحفظ ✓',
  backupTitle: 'نسخة احتياطية واسترجاع',
  backupDesc: 'صدّر أو استرجع الإعدادات ومواصفات جهازك والمفضلة كملف JSON.',
  exportBackup: 'تصدير JSON',
  importBackup: 'استيراد JSON',
  backupImported: 'تم استرجاع النسخة الاحتياطية بنجاح!',
  backupError: 'الملف غير صالح. اختر ملف JSON خاص بـ Scorpion GG.',
  pcSpecsTab: 'مواصفات PC',
  pcSpecsDesc: 'تُستخدم لتقدير سريع لتوافق الألعاب مع جهازك.',
  ramLabel: 'الذاكرة العشوائية (RAM)',
  gpuTierLabel: 'مستوى كرت الشاشة',
  gpuLow: 'أساسي / مدمج',
  gpuMid: 'متوسط (GTX 1060 / RX 580)',
  gpuHigh: 'قوي (RTX 2060–3070)',
  gpuUltra: 'خارق (RTX 4070+)',
  download: 'الروابط',
  localCatalog: 'كتالوج محلي مجاني',
  by: 'بواسطة',
  langSwitch: 'EN',
  allGenres: 'كل التصنيفات',
  allPlatforms: 'كل المنصات',
  sortPopular: 'الأكثر شهرة',
  sortRating: 'الأعلى تقييماً',
  sortRelease: 'الأحدث',
  sortName: 'الاسم (A–Z)',
  freeLabel: 'مجانية',
  soonLabel: 'قريباً',
  copySpecs: 'نسخ المواصفات',
  copied: 'تم النسخ ✓',
  printPdf: 'طباعة / PDF',
  quickPreview: 'معاينة سريعة',
  resultsCount: (n) => `${n} لعبة مطابقة`,
}

const OVERRIDES: Partial<Record<Lang, Partial<TranslationPack>>> = {
  'en-US': { langSwitch: 'AR' },
  'en-GB': { langSwitch: 'AR', wishlist: 'Favourites', wishlistTitle: 'My Favourites', allGenres: 'All Genres' },
  'ar-MA': {
    searchPlaceholder: 'قلّب فالألعاب...',
    noGamesFound: 'ما لقينا حتى لعبة. جرّب تمسح الفلاتر.',
    viewGame: 'شوف اللعبة',
    backToStore: 'رجوع للمتجر',
    wishlistEmpty: 'المفضلة ديالك خاوية.',
    wishlistEmptySub: 'ضغط على القلب فأي لعبة باش تخبيها هنا.',
    pcCheckGood: 'غالباً غادي تخدم عندك طيارة!',
    pcCheckLow: 'تقدر تكون تقيلة شوية على PC ديالك',
    resultsCount: (n) => `لقينا ${n} لعبة`,
  },
  'ar-DZ': {
    searchPlaceholder: 'حوّس على الألعاب...',
    noGamesFound: 'ما لقيناش ألعاب. جرّب تمسح الفلاتر.',
    viewGame: 'شوف اللعبة',
    wishlistEmpty: 'المفضلة تاعك فارغة.',
    pcCheckGood: 'تقدر تمشيلك مليح بزاف!',
    resultsCount: (n) => `كاين ${n} لعبة`,
  },
  'ar-TN': {
    searchPlaceholder: 'لوّج على الألعاب...',
    noGamesFound: 'ما فماش ألعاب. جرّب فسّخ الفلاتر.',
    viewGame: 'شوف اللعبة',
    wishlistEmpty: 'المفضلة متاعك فارغة.',
    pcCheckGood: 'تنجم تخدم عندك بالباهي!',
    resultsCount: (n) => `فمّا ${n} لعبة`,
  },
  'ar-LY': {
    searchPlaceholder: 'دوّر على الألعاب...',
    noGamesFound: 'ما لقينا ألعاب. جرّب تمسح الفلاتر.',
    wishlistEmpty: 'المفضلة متاعك فاضية.',
    pcCheckGood: 'غالباً تشتغل عندك كويس!',
  },
  'ar-SY': {
    searchPlaceholder: 'دوّر ع الألعاب...',
    noGamesFound: 'ما لقينا ألعاب، جرّب تشيل الفلاتر.',
    wishlistEmpty: 'قائمة المفضلة فاضية.',
    pcCheckGood: 'غالباً بتشتغل عندك بسلاسة!',
  },
  'ar-PS': {
    searchPlaceholder: 'دوّر ع الألعاب...',
    noGamesFound: 'ما لقينا ألعاب، جرّب تشيل الفلاتر.',
    wishlistEmpty: 'قائمة المفضلة فاضية.',
    pcCheckGood: 'غالباً بتشتغل عندك تمام!',
  },
  'ar-AE': {
    searchPlaceholder: 'دوّر في الألعاب...',
    noGamesFound: 'ما حصلنا ألعاب. جرّب تمسح الفلاتر.',
    wishlistEmpty: 'المفضلة مالتك فاضية.',
    pcCheckGood: 'غالباً بتشتغل عندك وايد زين!',
  },
  'ar-SA': {
    searchPlaceholder: 'دوّر في الألعاب...',
    noGamesFound: 'ما لقينا ألعاب. جرّب تمسح الفلاتر.',
    wishlistEmpty: 'قائمة المفضلة فاضية.',
    pcCheckGood: 'غالباً بتشتغل عندك بسلاسة!',
  },
  'ar-EG': {
    searchPlaceholder: 'دوّر على الألعاب...',
    noGamesFound: 'ملقيناش ألعاب. جرّب تمسح الفلاتر.',
    viewGame: 'شوف اللعبة',
    wishlistEmpty: 'قائمة المفضلة فاضية.',
    pcCheckGood: 'غالباً هتشتغل عندك زي الفل!',
    resultsCount: (n) => `فيه ${n} لعبة`,
  },
  fr: {
    store: 'Boutique',
    wishlist: 'Favoris',
    settings: 'Paramètres',
    changelog: 'Mises à jour',
    about: 'À propos',
    searchPlaceholder: 'Rechercher un jeu...',
    featured: 'À la une',
    viewGame: 'Voir le jeu',
    hotDeals: 'Bons plans',
    topRated: 'Mieux notés',
    bestUnder10: 'Moins de 10 $',
    lightPcGames: 'Jeux PC légers',
    freeToPlay: 'Gratuit',
    comingSoon: 'Bientôt',
    backToStore: 'Retour boutique',
    screenshots: 'Captures',
    pcRequirements: 'Configuration PC',
    similarGames: 'Jeux similaires',
    addToWishlist: 'Ajouter aux favoris',
    inWishlist: 'Dans les favoris',
    copySpecs: 'Copier la config',
    printPdf: 'Imprimer / PDF',
    freeLabel: 'Gratuit',
    langSwitch: 'EN',
  },
  es: {
    store: 'Tienda',
    wishlist: 'Favoritos',
    settings: 'Ajustes',
    changelog: 'Novedades',
    about: 'Acerca de',
    searchPlaceholder: 'Buscar juegos...',
    featured: 'Destacado',
    viewGame: 'Ver juego',
    hotDeals: 'Ofertas',
    topRated: 'Mejor valorados',
    freeToPlay: 'Gratis',
    backToStore: 'Volver a la tienda',
    copySpecs: 'Copiar requisitos',
    printPdf: 'Imprimir / PDF',
    freeLabel: 'Gratis',
  },
  pt: {
    store: 'Loja',
    wishlist: 'Favoritos',
    settings: 'Configurações',
    changelog: 'Atualizações',
    about: 'Sobre',
    searchPlaceholder: 'Buscar jogos...',
    featured: 'Destaque',
    viewGame: 'Ver jogo',
    hotDeals: 'Ofertas',
    freeToPlay: 'Grátis',
    freeLabel: 'Grátis',
  },
  it: {
    store: 'Negozio',
    wishlist: 'Preferiti',
    settings: 'Impostazioni',
    changelog: 'Novità',
    about: 'Info',
    searchPlaceholder: 'Cerca giochi...',
    featured: 'In evidenza',
    viewGame: 'Vedi gioco',
    hotDeals: 'Offerte',
    freeToPlay: 'Gratis',
    freeLabel: 'Gratis',
  },
  ru: {
    store: 'Магазин',
    wishlist: 'Избранное',
    settings: 'Настройки',
    changelog: 'Обновления',
    about: 'О сайте',
    searchPlaceholder: 'Поиск игр...',
    featured: 'Рекомендуемое',
    viewGame: 'Открыть',
    hotDeals: 'Скидки',
    topRated: 'Лучшие',
    freeToPlay: 'Бесплатно',
    freeLabel: 'Бесплатно',
  },
  fa: {
    store: 'فروشگاه',
    wishlist: 'علاقه‌مندی‌ها',
    settings: 'تنظیمات',
    changelog: 'تغییرات',
    about: 'درباره ما',
    searchPlaceholder: 'جستجوی بازی...',
    featured: 'ویژه',
    viewGame: 'مشاهده بازی',
    hotDeals: 'تخفیف‌های ویژه',
    freeToPlay: 'رایگان',
    freeLabel: 'رایگان',
  },
  hi: {
    store: 'स्टोर',
    wishlist: 'पसंदीदा',
    settings: 'सेटिंग्स',
    changelog: 'अपडेट्स',
    about: 'हमारे बारे में',
    searchPlaceholder: 'गेम खोजें...',
    featured: 'विशेष',
    viewGame: 'गेम देखें',
    hotDeals: 'ऑफ़र',
    freeToPlay: 'मुफ़्त',
    freeLabel: 'मुफ़्त',
  },
  zh: {
    store: '商店',
    wishlist: '愿望单',
    settings: '设置',
    changelog: '更新日志',
    about: '关于',
    searchPlaceholder: '搜索游戏...',
    featured: '精选',
    viewGame: '查看游戏',
    hotDeals: '热门折扣',
    topRated: '高分推荐',
    freeToPlay: '免费游玩',
    freeLabel: '免费',
  },
  ja: {
    store: 'ストア',
    wishlist: 'ウィッシュリスト',
    settings: '設定',
    changelog: '更新履歴',
    about: 'サイトについて',
    searchPlaceholder: 'ゲームを検索...',
    featured: '注目',
    viewGame: '詳細を見る',
    hotDeals: 'セール',
    freeToPlay: '無料プレイ',
    freeLabel: '無料',
  },
  ko: {
    store: '스토어',
    wishlist: '찜 목록',
    settings: '설정',
    changelog: '업데이트',
    about: '소개',
    searchPlaceholder: '게임 검색...',
    featured: '추천',
    viewGame: '게임 보기',
    hotDeals: '할인',
    freeToPlay: '무료 플레이',
    freeLabel: '무료',
  },
}

export function useT(lang: Lang): TranslationPack {
  const base = isRtlLang(lang) ? (lang === 'fa' ? EN_BASE : AR_BASE) : EN_BASE
  const ov = OVERRIDES[lang]
  if (!ov) return base
  return { ...base, ...ov }
}
