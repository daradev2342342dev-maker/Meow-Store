import React from 'react';
import { Link } from 'react-router-dom';
import { usePwa } from '../context/PwaContext';
import { useTranslation } from '../context/LanguageContext';
import { BrandLogoVB, GenzShopBrand, KHQRBadge, ABAPayBadge } from './GameIcons';
import {
  Facebook,
  Twitter,
  Youtube,
  Instagram,
  Music2,
  Sparkles,
  Monitor,
  Smartphone,
  Apple
} from 'lucide-react';

export const Footer = () => {
  const { openInstallModal } = usePwa();
  const { isKm } = useTranslation();
  return (
    <footer className="bg-[#701a3c]/90 border-t border-pink-400/30 pt-12 pb-16 text-pink-100/80 text-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        
        {/* Top Footer Row */}
        <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-10">
          
          {/* Logo and Brand Nav Columns */}
          <div className="flex flex-col sm:flex-row items-start gap-12 sm:gap-20">
            {/* GENZSHOP Logo */}
            <div className="shrink-0">
              <Link to="/">
                <GenzShopBrand iconClass="w-10 h-10" textClass="text-2xl" />
              </Link>
            </div>

            {/* Column 1: ABOUT GENZSHOP */}
            <div className="space-y-3">
              <h4 className="text-xs font-bold text-white uppercase tracking-wider">
                ABOUT MEOW STORE
              </h4>
              <ul className="space-y-2">
                <li>
                  <Link to="/about" className="hover:text-white transition-colors">
                    About Us
                  </Link>
                </li>
                <li>
                  <Link to="/faq" className="hover:text-white transition-colors">
                    Support
                  </Link>
                </li>
                <li>
                  <Link to="/contact" className="hover:text-white transition-colors">
                    Contact Us
                  </Link>
                </li>
                <li>
                  <Link to="/privacy" className="hover:text-white transition-colors">
                    Privacy Policy
                  </Link>
                </li>
              </ul>
            </div>

            {/* Column 2: GAMES */}
            <div className="space-y-3">
              <h4 className="text-xs font-bold text-white uppercase tracking-wider">
                GAMES
              </h4>
              <ul className="space-y-2">
                <li>
                  <Link to="/games" className="hover:text-white transition-colors">
                    Featured Games
                  </Link>
                </li>
                <li>
                  <Link to="/games" className="hover:text-white transition-colors">
                    Popular Games
                  </Link>
                </li>
              </ul>
            </div>
          </div>

          {/* Right Side: Payment Acceptance Badges */}
          <div className="flex flex-col items-start lg:items-end gap-5">
            <div className="flex items-center gap-3">
              <span className="text-xs text-pink-100/90 font-semibold">We accept</span>
              <img
                src="/assets/we-accept-aba-khqr.png"
                alt="ABA PAY & KHQR"
                className="h-10 object-contain rounded-lg shadow-sm"
              />
            </div>
          </div>
        </div>

        {/* Bottom Copyright */}
        <div className="pt-6 border-t border-pink-400/20 flex flex-col sm:flex-row items-center justify-center text-center text-pink-100/80 text-xs sm:text-sm gap-1.5">
          <span>© {new Date().getFullYear()} MEOW STORE. All rights reserved. Development by</span>
          <a
            href="https://t.me/kirahubapi"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1 text-cyan-300 hover:text-cyan-200 font-semibold transition-colors"
            title="Telegram @kirahubapi"
          >
            <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M11.944 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0a12 12 0 0 0-.056 0zm4.962 7.224c.1-.002.321.023.465.14a.506.506 0 0 1 .171.325c.016.093.036.306.02.472-.18 1.898-.962 6.502-1.36 8.627-.168.9-.499 1.201-.82 1.23-.696.065-1.225-.46-1.9-.902-1.056-.693-1.653-1.124-2.678-1.8-1.185-.78-.417-1.21.258-1.91.177-.184 3.247-2.977 3.307-3.23.007-.032.014-.15-.056-.212s-.174-.041-.249-.024c-.106.024-1.793 1.14-5.061 3.345-.48.33-.913.49-1.302.48-.428-.008-1.252-.241-1.865-.44-.752-.245-1.349-.374-1.297-.789.027-.216.325-.437.893-.663 3.498-1.524 5.83-2.529 6.998-3.014 3.332-1.386 4.025-1.627 4.476-1.635z" />
            </svg>
            <span>KiraHubAPI</span>
          </a>
        </div>
      </div>
    </footer>
  );
};
