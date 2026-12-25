// Central game artwork map so images render on every page (storefront,
// game details, orders, payment, customer + admin dashboards), even for
// order records that only carry a slug/name.

export const GAME_ASSETS = {
  'mobile-legends': {
    logo: '/assets/games/mobile-legends-pink.webp',
    banner: '/assets/banner-meowstore.jpg'
  },
  'mobile-legends-ph': {
    logo: '/assets/games/mobile-legends-ph.png',
    banner: '/assets/mlbb-hero-banner.jpg'
  },
  'free-fire-kh': {
    logo: '/assets/games/free-fire-kh-sg.webp',
    banner: '/assets/ff-details-banner.jpg'
  },
  'pubg-mobile': {
    logo: '/assets/games/pubg-mobile.png',
    banner: '/assets/banner-ff-genztopup.jpg'
  },
  roblox: {
    logo: '/assets/games/roblox-send.webp',
    banner: '/assets/banner-meowstore.jpg'
  },
  telegram: { logo: '/assets/games/telegram.webp', banner: '/assets/banner-meowstore.jpg' },
  'ros-legacy': { logo: '/assets/games/ros-legacy.webp', banner: '/assets/banner-meowstore.jpg' },
  'magic-chest-gogo': {
    logo: '/assets/games/magic-chest-gogo-s8.webp',
    banner: '/assets/mlbb-details-banner.jpg'
  },
  'free-fire-global': {
    logo: '/assets/games/free-fire-global.svg',
    banner: '/assets/banners/free-fire-global.svg'
  },
  valorant: {
    logo: '/assets/games/valorant.svg',
    banner: '/assets/banners/valorant.svg'
  },
  'call-of-duty-mobile': {
    logo: '/assets/games/call-of-duty-mobile.svg',
    banner: '/assets/banners/call-of-duty-mobile.svg'
  },
  'genshin-impact': {
    logo: '/assets/games/genshin-impact.svg',
    banner: '/assets/banners/genshin-impact.svg'
  },
  'honkai-star-rail': {
    logo: '/assets/games/honkai-star-rail.svg',
    banner: '/assets/banners/honkai-star-rail.svg'
  },
  'clash-of-clans': {
    logo: '/assets/games/clash-of-clans.svg',
    banner: '/assets/banners/clash-of-clans.svg'
  },
  'clash-royale': {
    logo: '/assets/games/clash-royale.svg',
    banner: '/assets/banners/clash-royale.svg'
  },
  'honor-of-kings': {
    logo: '/assets/games/honor-of-kings.webp',
    banner: '/assets/banners/honor-of-kings-meow.webp'
  },
  'tiktok-coins': {
    logo: '/assets/games/tiktok-coins.svg',
    banner: '/assets/banners/tiktok-coins.svg'
  },
  'steam-wallet': {
    logo: '/assets/games/steam-wallet.svg',
    banner: '/assets/banners/steam-wallet.svg'
  }
};

const NAME_TO_SLUG = {
  'mobile legends': 'mobile-legends',
  'mobile legends: bang bang': 'mobile-legends',
  'mobile legends ph': 'mobile-legends-ph',
  'free fire': 'free-fire-kh',
  'free fire kh/sg': 'free-fire-kh',
  'free fire kh': 'free-fire-kh',
  'free fire global': 'free-fire-global',
  'pubg mobile': 'pubg-mobile',
  'pubg mobile uc': 'pubg-mobile',
  roblox: 'roblox',
  'magic chest gogo': 'magic-chest-gogo',
  valorant: 'valorant',
  'call of duty mobile': 'call-of-duty-mobile',
  'genshin impact': 'genshin-impact',
  'honkai: star rail': 'honkai-star-rail',
  'honkai star rail': 'honkai-star-rail',
  'clash of clans': 'clash-of-clans',
  'clash royale': 'clash-royale',
  'honor of kings': 'honor-of-kings',
  'tiktok coins': 'tiktok-coins',
  'steam wallet': 'steam-wallet'
};

export const slugFromGameName = (name = '') => {
  const key = String(name || '').trim().toLowerCase();
  if (NAME_TO_SLUG[key]) return NAME_TO_SLUG[key];
  return key.replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
};

/**
 * Resolve logo + banner for any game-like object.
 * Accepts storefront games ({ slug, logo, banner }) and order records
 * ({ game_slug, game_name, game_logo, game_banner }).
 */
export const getGameAsset = (game = {}) => {
  const slug =
    game.slug ||
    game.game_slug ||
    slugFromGameName(game.name || game.game_name || '');
  const mapped = GAME_ASSETS[slug] || {};
  const logo =
    game.logo ||
    game.game?.logo ||
    game.game_logo ||
    mapped.logo ||
    `/assets/games/${slug}.png`;
  const banner = game.banner || game.game?.banner || game.game_banner || mapped.banner || logo;
  return { slug, logo, banner };
};

export const getGameLogo = (game) => getGameAsset(game).logo;
export const getGameBanner = (game) => getGameAsset(game).banner;

/**
 * Games hidden from the public storefront (home, games page, navbar, saved
 * accounts dropdown). They stay seeded in the backend and editable in the
 * admin panel — remove a slug from this list to show it to customers again.
 */
export const HIDDEN_GAME_SLUGS = [
  'free-fire-global',
  'valorant',
  'call-of-duty-mobile',
  'genshin-impact',
  'honkai-star-rail',
  'clash-of-clans',
  'clash-royale',
  'tiktok-coins',
  'steam-wallet'
];

export const isGamePubliclyVisible = (game = {}) => {
  // Games created through Admin -> Games get ids like "g-<timestamp>" and must
  // always be visible, even if their slug happens to match a hidden preset.
  if (typeof game.id === 'string' && game.id.startsWith('g-')) return true;
  const slug = game.slug || game.game_slug || slugFromGameName(game.name || game.game_name || '');
  return !HIDDEN_GAME_SLUGS.includes(slug);
};

export const filterPublicGames = (games = []) =>
  (Array.isArray(games) ? games : []).filter(isGamePubliclyVisible);
