import React from 'react';
import { Link } from 'react-router-dom';
import { getGameAsset } from '../utils/gameAssets';

export const GameCard = ({ game }) => {
  const { logo: realImgSrc, banner } = getGameAsset(game);

  return (
    <Link
      to={`/game/${game.slug}`}
      title={game.name}
      aria-label={game.name}
      className="group block cursor-pointer select-none transition-transform duration-300 w-full"
    >
      {/* Square Rounded Card Frame matching user screenshot */}
      <div className="w-full aspect-square rounded-2xl sm:rounded-3xl overflow-hidden relative bg-[#250720] border border-pink-900/50 group-hover:border-pink-400 group-hover:shadow-[0_0_30px_rgba(236,72,153,0.5)] transition-all duration-300 transform group-hover:-translate-y-1.5">
        <img
          src={realImgSrc}
          alt={game.name}
          className="w-full h-full object-cover object-center group-hover:scale-108 transition-transform duration-500 ease-out"
          loading="lazy"
          onError={(e) => {
            if (banner && e.currentTarget.src !== banner && !e.currentTarget.src.endsWith(banner)) {
              e.currentTarget.src = banner;
            } else if (!e.currentTarget.src.includes('/assets/games/free-fire-kh.png')) {
              e.currentTarget.src = '/assets/games/free-fire-kh.png';
            }
          }}
        />

        {/* Animated Light Sweep Beam on hover */}
        <div className="absolute inset-0 bg-gradient-to-tr from-transparent via-pink-400/20 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000 pointer-events-none" />

        {/* Subtle shine overlay on hover */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none" />
      </div>

      {/* Centered Game Title matching screenshot */}
      <div className="text-center mt-2.5 text-xs sm:text-sm font-bold text-white tracking-wide group-hover:text-pink-300 transition-colors line-clamp-1">
        {game.name}
      </div>
    </Link>
  );
};
