import React from 'react';
import { getGameAsset } from '../utils/gameAssets';

/**
 * Small square game artwork used inside order tables, payment summaries and
 * dashboards. Falls back from logo -> banner -> default icon.
 */
export const GameThumb = ({ game, className = 'w-9 h-9', rounded = 'rounded-lg' }) => {
  const asset = getGameAsset(game || {});
  return (
    <img
      src={asset.logo}
      alt={game?.name || game?.game_name || 'Game'}
      loading="lazy"
      className={`${className} ${rounded} object-cover border border-white/10 shrink-0 bg-slate-800`}
      onError={(e) => {
        if (asset.banner && !e.currentTarget.src.endsWith(asset.banner)) {
          e.currentTarget.src = asset.banner;
        } else if (!e.currentTarget.src.includes('/assets/games/free-fire-kh.png')) {
          e.currentTarget.src = '/assets/games/free-fire-kh.png';
        }
      }}
    />
  );
};

export default GameThumb;
