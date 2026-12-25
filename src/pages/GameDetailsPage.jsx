import { useQuery } from '@tanstack/react-query';
import { GoogleSignIn } from '../components/GoogleSignIn';
import { useWallet } from '../context/WalletContext';
import { loadGame, isStorePackage } from '../services/catalog';
import { useKhqrAvailability } from '../services/useKhqrAvailability';
import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import api from '../services/api';
import { GameDetailsSkeleton } from '../components/Loading';
import { useAuth } from '../context/AuthContext';
import { useTranslation } from '../context/LanguageContext';
import { formatUSD, formatKHR } from '../utils/formatters';
import { getGameAsset } from '../utils/gameAssets';
import {
  PackageArt,
  KHQRBadge,
  AbaKhqrLabel
} from '../components/GameIcons';
import {
  Sparkles,
  ShieldCheck,
  Zap,
  Globe,
  Check,
  CheckCircle,
  AlertCircle,
  HelpCircle,
  User,
  CreditCard,
  QrCode,
  Tag,
  ArrowRight,
  Loader2
} from 'lucide-react';

export const GameDetailsPage = () => {
  const { available, notice } = useKhqrAvailability();
  const { slug } = useParams();
  const openWallet = useWallet();
  const isTelegram = slug === 'telegram';
  const [confirmedRecipient, setConfirmedRecipient] = useState('');
  const navigate = useNavigate();
  const { user, refreshUser } = useAuth();
  const { t } = useTranslation();

  const [game, setGame] = useState(null);
  const [packages, setPackages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  // Selected package
  const [selectedPackage, setSelectedPackage] = useState(null);

  const packageId = selectedPackage?.id;
  const [blockedPackage, setBlockedPackage] = useState(null);
  const availability = useQuery({
    queryKey: ['order-availability', packageId],
    enabled: Boolean(packageId) && !loading,
    queryFn: async ({ signal }) => {
      const { data, status } = await api.get('/orders', {
        params: { packageId }, signal,
        validateStatus: status => status === 200 || status === 404
      });
      // Older deployments still validate funds in POST /orders before creating an order.
      if (status === 404 && data?.error === 'ENDPOINT_NOT_FOUND') return { legacy: true };
      if (typeof data?.data?.available !== 'boolean') throw new Error('Availability unavailable');
      return data.data;
    },
    retry: false,
    staleTime: 10000,
    refetchInterval: ({ state }) => (
      state.status === 'error' || state.data?.available === false ||
      (state.data?.legacy && blockedPackage === packageId)
    ) ? 30000 : false,
    refetchOnWindowFocus: true
  });
  const canOrder = availability.isSuccess && (availability.data.available || (availability.data.legacy && blockedPackage !== packageId));
  const [accountValues, setAccountValues] = useState({
    player_id: '',
    server_id: ''
  });
  const [checkingId, setCheckingId] = useState(false);
  const [verifiedName, setVerifiedName] = useState(null);
  const [verifiedPlayer, setVerifiedPlayer] = useState(null);
  const [checkError, setCheckError] = useState('');

  // Payment method & terms
  const [paymentMethod, setPaymentMethod] = useState('cutluy');
  const [agreedToTerms, setAgreedToTerms] = useState(true);

  // Customer contact & coupon
  const [customerEmail, setCustomerEmail] = useState(user?.email || '');
  const [couponCode, setCouponCode] = useState('');
  const [appliedDiscount, setAppliedDiscount] = useState(0);
  const [couponStatus, setCouponStatus] = useState(null);

  useEffect(() => {
    setLoading(true);
    let active = true;
    loadGame(slug)
      .then(({ game, packages }) => {
        if (!active) return;
        setGame(game);
        const availablePackages = packages.filter(isStorePackage);
        setPackages(availablePackages);
        setSelectedPackage(availablePackages[0] || null);
        setConfirmedRecipient('');
        setVerifiedName(null);
        setVerifiedPlayer(null);
      })
      .catch((err) => {
        if (!active) return;
        console.error('Failed to load game', err);
        setErrorMsg('Game not found or unavailable');
      })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [slug]);

  // Show each package once, including older rows with nonstandard section names.
  const section = p => (p.section || '').trim().toUpperCase();
  const displayBestSelling = packages.filter(p => section(p) === 'BEST SELLING');
  const recommendPackages = packages.filter(p => section(p) === 'RECOMMEND');
  const displayGeneral = packages.filter(p => !['BEST SELLING', 'RECOMMEND'].includes(section(p)));

  const handleInputChange = (field, val) => {
    setConfirmedRecipient('');
    setAccountValues((prev) => ({ ...prev, [field]: val }));
    setVerifiedName(null);
    setVerifiedPlayer(null);
    setCheckError('');
    setErrorMsg('');
  };

  // Real-time Check ID & In-game Nickname Verification via Game Gateway API
  const handleCheckId = async (silent = false) => {
    const id = accountValues.player_id.trim();
    if (!id) {
      if (!silent) setCheckError(isTelegram ? 'Enter a Telegram username.' : 'Please enter your Player ID / Account first.');
      return false;
    }
    if (game?.account_fields?.some(f => f.name === 'server_id' && f.required) && !accountValues.server_id?.trim()) {
      if (!silent) setCheckError('Please enter your Server ID.');
      return false;
    }
    setCheckingId(true);
    setCheckError('');
    if (!silent) setErrorMsg('');

    try {
      const res = await api.post('/games/check-id', {
        slug: game?.slug || slug,
        player_id: id,
        server_id: accountValues.server_id?.trim() || ''
      });

      if (res.data?.success && res.data.data?.valid) {
        const pData = res.data.data;
        setVerifiedPlayer(pData);
        setVerifiedName(pData.username);
        setCheckError('');
        return pData;
      } else {
        const errMsg = res.data?.message || 'Player ID not found. Please check your ID and server.';
        setCheckError(errMsg);
        setVerifiedName(null);
        setVerifiedPlayer(null);
        return false;
      }
    } catch (err) {
      console.warn('Check ID verification failed', err);
      const msg = err.response?.data?.message || 'Player ID not found or account is invalid.';
      setCheckError(msg);
      setVerifiedName(null);
      setVerifiedPlayer(null);
      return false;
    } finally {
      setCheckingId(false);
    }
  };

  // Coupon application
  const handleApplyCoupon = async () => {
    if (!couponCode.trim() || !selectedPackage) return;
    setCouponStatus(null);
    try {
      const res = await api.post('/coupons/validate', {
        code: couponCode.trim(),
        subtotal: Number(selectedPackage.price),
        email: customerEmail || 'genzoffical@gmail.com'
      });
      if (res.data?.success) {
        setAppliedDiscount(res.data.data.discount);
        setCouponStatus({ valid: true, message: `-$${res.data.data.discount.toFixed(2)} applied!` });
      }
    } catch (err) {
      setAppliedDiscount(0);
      setCouponStatus({ valid: false, message: err.response?.data?.message || 'Invalid coupon' });
    }
  };

  // Proceed to payment & order creation - Requires Check Name Done
  const handleProceedToPayment = async (e) => {
    if (e) e.preventDefault();
    setErrorMsg('');

    if (!selectedPackage) {
      setErrorMsg('Please select a top-up package.');
      return;
    }

    if (!canOrder || submitting) return;
    if (!accountValues.player_id.trim()) {
      setErrorMsg(isTelegram ? 'Enter your Telegram username.' : 'Please enter your User ID / Player ID.');
      return;
    }

    if ((game?.slug?.includes('mobile-legends') || game?.account_fields?.some(f => f.name === 'server_id')) && !accountValues.server_id?.trim()) {
      setErrorMsg('Please enter your Zone ID.');
      return;
    }

    if (isTelegram && (!confirmedRecipient || confirmedRecipient !== accountValues.player_id.trim() ||
        verifiedPlayer?.playerId !== confirmedRecipient)) {
      setErrorMsg('Check the Telegram username and confirm the recipient first.');
      return;
    }

    if (!agreedToTerms) {
      setErrorMsg('You must agree to the Terms of Service to proceed.');
      return;
    }

    // Check if game requires in-game nickname verification
    const isDigitalCode = selectedPackage.stock_type === 'digital_code' || selectedPackage.stock_type === 'voucher';
    let currentVerifiedPlayer = verifiedPlayer;

    if (!isDigitalCode && !currentVerifiedPlayer) {
      setSubmitting(true);
      const verified = await handleCheckId(false);
      if (!verified) {
        setSubmitting(false);
        setErrorMsg('Please check and verify your In-Game Nickname first before proceeding to checkout.');
        return;
      }
      currentVerifiedPlayer = verified;
    }

    setSubmitting(true);
    try {
      const orderPayload = {
        packageId: selectedPackage.id,
        expectedPrice: Number(selectedPackage.price),
        quantity: 1,
        playerId: accountValues.player_id.trim(),
        serverId: accountValues.server_id?.trim() || '',
        username: currentVerifiedPlayer?.username || verifiedName || '',
        customerName: user?.full_name || 'Customer',
        customerEmail: customerEmail.trim() || 'genzoffical@gmail.com',
        couponCode: couponStatus?.valid ? couponCode.trim() : null,
        paymentMethod: paymentMethod
      };

      const res = await api.post('/orders', orderPayload);
      if (res.data?.data?.order?.order_id) {
        const orderId = res.data.data.order.order_id;
        if (paymentMethod === 'wallet') {
          await api.post('/wallet/pay', { order_id: orderId });
          await refreshUser();
          navigate('/payment/result?order_id=' + orderId);
        } else {
          const { order_id, total, currency, game_name, game_slug, package_name, username, player_id, server_id } = res.data.data.order;
          navigate('/payment/' + orderId, {
            state: { checkout: { order_id, total, currency, game_name, game_slug, package_name, username, player_id, server_id } }
          });
        }
      } else {
        throw new Error('Order creation failed');
      }
    } catch (err) {
      const problem = err.response?.data;
      if (err.config?.url === '/orders' && (problem?.error === 'PACKAGE_UNAVAILABLE' ||
          problem?.message?.startsWith('Automatic top-up is temporarily unavailable for this package'))) {
        setBlockedPackage(packageId);
        setErrorMsg('');
        if (!availability.data?.legacy) availability.refetch();
        return;
      }
      if (err.config?.url === '/orders' && [409, 503].includes(err.response?.status)) {
        availability.refetch();
      }
      setErrorMsg(err.response?.data?.message || err.message || 'Failed to create order');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return <GameDetailsSkeleton />;
  }

  if (!game) {
    return (
      <div className="max-w-xl mx-auto my-20 p-8 rounded-2xl bg-[#0c1220] border border-slate-800 text-center space-y-4">
        <AlertCircle className="w-10 h-10 text-rose-500 mx-auto" />
        <h2 className="text-xl font-bold text-white">Game Not Found</h2>
        <p className="text-xs text-slate-400">The game you are looking for does not exist.</p>
        <Link to="/" className="inline-block px-4 py-2 rounded-xl bg-cyan-500 text-slate-950 font-bold text-xs">
          Back to Home
        </Link>
      </div>
    );
  }

  const finalPrice = Math.max(0, (selectedPackage?.price || 0) - appliedDiscount);
  const assets = getGameAsset(game);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
      
      {/* Dynamic Master Banner matching Game Details */}
      {(assets.banner || assets.logo) && (
        <div className="w-full max-w-4xl mx-auto aspect-video mb-6 rounded-2xl sm:rounded-3xl overflow-hidden border border-pink-400/50 shadow-[0_10px_40px_rgba(236,72,153,0.3)] bg-[#2b0824] transition-all hover:border-pink-300">
          <img
            src={assets.banner}
            alt={game.name}
            className="w-full h-full object-cover object-center"
            onError={(e) => {
              if (!e.currentTarget.src.includes('/assets/banner-meowstore.jpg')) {
                e.currentTarget.src = '/assets/banner-meowstore.jpg';
              }
            }}
          />
        </div>
      )}

      {/* 2-Column Layout: Mobile-first stacked order, 2-column on desktop */}
      <div className="flex flex-col lg:grid lg:grid-cols-12 gap-8 items-start">
        
        {/* Left Column on Desktop / Bottom on Mobile: AVAILABLE PACKAGES */}
        <div className="w-full lg:col-span-7 xl:col-span-8 space-y-8 order-2 lg:order-1">
          
          {/* Header */}
          <div className="flex items-center justify-between pb-3 border-b border-slate-800/80">
            <div>
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-cyan-400" />
                <h1 className="text-base sm:text-lg font-black text-white uppercase tracking-wider">
                  AVAILABLE PACKAGES
                </h1>
              </div>
              <p className="text-xs text-slate-400 mt-0.5">
                Select a package to top up {game.name}
              </p>
            </div>
            <span className="px-3 py-1 rounded-full bg-cyan-500/10 border border-cyan-500/30 text-cyan-400 text-xs font-bold">
              {packages.length} packages
            </span>
          </div>

          {!packages.length && (
            <p className="rounded-xl border border-amber-400/20 bg-amber-400/5 p-4 text-sm text-amber-200">
              No packages are available for this game right now.
            </p>
          )}

          {/* Section 1: BEST SELLING (Screenshots 4 & 5) */}
          {displayBestSelling.length > 0 && (
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-cyan-400" />
                <h2 className="text-xs sm:text-sm font-black text-white uppercase tracking-wider">
                  BEST SELLING
                </h2>
                <span className="text-[10px] text-slate-400 font-semibold px-2 py-0.5 rounded bg-slate-800">
                  {displayBestSelling.length} items
                </span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2.5 sm:gap-3">
                {displayBestSelling.map((pkg) => {
                  const isSelected = selectedPackage?.id === pkg.id;

                  return (
                    <button
                      key={pkg.id}
                      type="button"
                      aria-pressed={isSelected}
                      data-package-id={pkg.id}
                      onClick={() => setSelectedPackage(pkg)}
                      className={`relative rounded-xl p-3 text-left flex flex-col justify-between min-h-[95px] border transition-all duration-200 group cursor-pointer ${
                        isSelected
                          ? 'bg-[#0f1b2f] border-cyan-400 shadow-[0_0_15px_rgba(6,182,212,0.35)] ring-1 ring-cyan-400'
                          : 'bg-[#0c1220] border-slate-800/90 hover:border-slate-700 hover:bg-[#0f172a]'
                      }`}
                    >
                      {/* Top Ribbon Badge */}
                      {pkg.badge && (
                        <div className="absolute -top-2 left-2 z-10">
                          <span className="px-1.5 py-0.5 rounded bg-rose-600 text-white font-black text-[8px] uppercase tracking-wider shadow">
                            {pkg.badge}
                          </span>
                        </div>
                      )}

                      {/* Selected Checkmark Badge (top-right) */}
                      {isSelected && (
                        <div className="absolute top-2 right-2 w-4 h-4 rounded-full bg-cyan-400 flex items-center justify-center text-slate-950 shadow">
                          <Check className="w-3 h-3 stroke-[3]" />
                        </div>
                      )}

                      {/* Title & Artwork Row */}
                      <div className="flex items-start justify-between gap-1 w-full pt-1">
                        <div>
                          <span className="text-xs font-bold text-white group-hover:text-cyan-300 transition-colors line-clamp-2">
                            {pkg.name}
                          </span>
                          {pkg.bonus_count > 0 && (
                            <span className="text-[9px] font-bold text-amber-400 block mt-0.5">
                              +{pkg.bonus_count} Bonus
                            </span>
                          )}
                        </div>
                        
                        {/* Package Thumbnail Art */}
                        <div className="shrink-0 mt-0.5">
                          <PackageArt pkg={pkg} gameSlug={game.slug} />
                        </div>
                      </div>

                      {/* Price & Compare Price */}
                      <div className="mt-2 flex items-baseline justify-between">
                        <span className="text-xs sm:text-sm font-extrabold text-cyan-400 block">
                          ${Number(pkg.price).toFixed(2)}
                        </span>
                        {Number(pkg.compare_price) > Number(pkg.price) && (
                          <span className="text-[10px] text-slate-500 line-through">
                            ${Number(pkg.compare_price).toFixed(2)}
                          </span>
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Section 2: GENERAL (Screenshots 4 & 5) */}
          {displayGeneral.length > 0 && (
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-cyan-400" />
                <h2 className="text-xs sm:text-sm font-black text-white uppercase tracking-wider">
                  GENERAL
                </h2>
                <span className="text-[10px] text-slate-400 font-semibold px-2 py-0.5 rounded bg-slate-800">
                  {displayGeneral.length} items
                </span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2.5 sm:gap-3">
                {displayGeneral.map((pkg) => {
                  const isSelected = selectedPackage?.id === pkg.id;

                  return (
                    <button
                      key={pkg.id}
                      type="button"
                      aria-pressed={isSelected}
                      data-package-id={pkg.id}
                      onClick={() => setSelectedPackage(pkg)}
                      className={`relative rounded-xl p-3 text-left flex items-center justify-between min-h-[75px] border transition-all duration-200 group cursor-pointer ${
                        isSelected
                          ? 'bg-[#0f1b2f] border-cyan-400 shadow-[0_0_15px_rgba(6,182,212,0.35)] ring-1 ring-cyan-400'
                          : 'bg-[#0c1220] border-slate-800/90 hover:border-slate-700 hover:bg-[#0f172a]'
                      }`}
                    >
                      {/* Optional Top Tag */}
                      {pkg.badge && (
                        <div className="absolute -top-2 left-2 z-10">
                          <span className="px-1.5 py-0.5 rounded bg-amber-500 text-slate-950 font-black text-[8px] uppercase tracking-wider shadow">
                            {pkg.badge}
                          </span>
                        </div>
                      )}

                      {/* Package Name & Price */}
                      <div className="flex flex-col">
                        <span className="text-xs font-bold text-white group-hover:text-cyan-300 transition-colors line-clamp-1">
                          {pkg.name}
                        </span>
                        <div className="flex items-baseline gap-1.5 mt-1">
                          <span className="text-xs sm:text-sm font-extrabold text-cyan-400">
                            ${Number(pkg.price).toFixed(2)}
                          </span>
                          {Number(pkg.compare_price) > Number(pkg.price) && (
                            <span className="text-[10px] text-slate-500 line-through">
                              ${Number(pkg.compare_price).toFixed(2)}
                            </span>
                          )}
                        </div>
                      </div>

                      {/* Diamond Illustration */}
                      <div className="shrink-0 ml-2">
                        <PackageArt pkg={pkg} gameSlug={game.slug} />
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Section 3: RECOMMEND (Screenshot 5 e.g. Free Fire) */}
          {recommendPackages.length > 0 && (
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-cyan-400" />
                <h2 className="text-xs sm:text-sm font-black text-white uppercase tracking-wider">
                  RECOMMEND
                </h2>
                <span className="text-[10px] text-slate-400 font-semibold px-2 py-0.5 rounded bg-slate-800">
                  {recommendPackages.length} items
                </span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2.5 sm:gap-3">
                {recommendPackages.map((pkg) => {
                  const isSelected = selectedPackage?.id === pkg.id;

                  return (
                    <button
                      key={pkg.id}
                      type="button"
                      aria-pressed={isSelected}
                      data-package-id={pkg.id}
                      onClick={() => setSelectedPackage(pkg)}
                      className={`relative rounded-xl p-3 text-left flex items-center justify-between min-h-[75px] border transition-all duration-200 group cursor-pointer ${
                        isSelected
                          ? 'bg-[#0f1b2f] border-cyan-400 shadow-[0_0_15px_rgba(6,182,212,0.35)] ring-1 ring-cyan-400'
                          : 'bg-[#0c1220] border-slate-800/90 hover:border-slate-700 hover:bg-[#0f172a]'
                      }`}
                    >
                      {pkg.badge && (
                        <div className="absolute -top-2 left-2 z-10">
                          <span className="px-1.5 py-0.5 rounded bg-rose-600 text-white font-black text-[8px] uppercase tracking-wider shadow">
                            {pkg.badge}
                          </span>
                        </div>
                      )}

                      <div className="flex flex-col">
                        <span className="text-xs font-bold text-white group-hover:text-cyan-300 transition-colors line-clamp-1">
                          {pkg.name}
                        </span>
                        <div className="flex items-baseline gap-1.5 mt-1">
                          <span className="text-xs sm:text-sm font-extrabold text-cyan-400">
                            ${Number(pkg.price).toFixed(2)}
                          </span>
                          {Number(pkg.compare_price) > Number(pkg.price) && (
                            <span className="text-[10px] text-slate-500 line-through">
                              ${Number(pkg.compare_price).toFixed(2)}
                            </span>
                          )}
                        </div>
                      </div>

                      <div className="shrink-0 ml-2">
                        <PackageArt pkg={pkg} gameSlug={game.slug} />
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Right Column on Desktop / Top on Mobile: Game Info & Checkout Card */}
        <div className="w-full lg:col-span-5 xl:col-span-4 space-y-4 lg:sticky lg:top-20 order-1 lg:order-2">

          {/* Game Info Card with 100% Service Guarantee Badge */}
          <div className="rounded-2xl bg-[#0c101c] border border-slate-800/80 p-5 space-y-4">
            
            {/* Header / Breadcrumb / Title */}
            <div className="flex items-start justify-between gap-3 pb-3 border-b border-slate-800">
              <div className="flex items-center gap-3">
                <div className="w-14 h-14 rounded-xl overflow-hidden bg-slate-800 shrink-0 border border-slate-700/80">
                  <img
                    src={assets.logo}
                    alt={game.name}
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      if (assets.banner && e.currentTarget.src !== assets.banner) {
                        e.currentTarget.src = assets.banner;
                      } else if (!e.currentTarget.src.includes('/assets/games/free-fire-kh.png')) {
                        e.currentTarget.src = '/assets/games/free-fire-kh.png';
                      }
                    }}
                  />
                </div>
                <div>
                  <div className="text-[10px] text-slate-400 flex items-center gap-1">
                    <Link to="/" className="hover:text-cyan-400">Home</Link>
                    <span>/</span>
                    <span>{game.name}</span>
                  </div>
                  <h2 className="text-base font-black text-white uppercase tracking-tight mt-0.5">
                    {game.name}
                  </h2>
                  <div className="flex items-center gap-2 mt-1">
                    <span className="inline-flex items-center gap-1 text-[10px] text-slate-300">
                      <Globe className="w-3 h-3 text-cyan-400" /> Global
                    </span>
                    <span className="inline-flex items-center gap-1 text-[10px] text-slate-300">
                      <Zap className="w-3 h-3 text-emerald-400" /> Instant Delivery
                    </span>
                  </div>
                </div>
              </div>

              {/* 100% Service Guarantee Gold Shield */}
              <div className="flex flex-col items-center justify-center p-1.5 rounded-lg bg-amber-500/10 border border-amber-500/30 text-amber-400 text-center shrink-0">
                <ShieldCheck className="w-5 h-5 text-amber-400" />
                <span className="text-[8px] font-black uppercase leading-tight mt-0.5">
                  100% SERVICE<br />GUARANTEE
                </span>
              </div>
            </div>

            {/* ACCOUNT INFORMATION (Live Gateway Check ID System) */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <User className="w-3.5 h-3.5 text-cyan-400" />
                  <span className="text-xs font-bold text-white uppercase tracking-wider">
                    ACCOUNT INFORMATION
                  </span>
                </div>
                {verifiedPlayer ? (
                  <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 border border-emerald-500/40 text-[10px] text-emerald-300 font-bold flex items-center gap-1 animate-pulse">
                    <CheckCircle className="w-3 h-3" /> {isTelegram ? 'Format checked' : 'Nickname Verified'}
                  </span>
                ) : (
                  <span className="text-[10px] text-cyan-400 font-semibold flex items-center gap-1">
                    <Sparkles className="w-3 h-3" /> Required Check
                  </span>
                )}
              </div>

              {/* Saved accounts quick-select if available */}
              {user?.saved_accounts && user.saved_accounts.length > 0 && (
                <div className="flex flex-wrap gap-1.5 pt-1">
                  <span className="text-[10px] text-slate-400 self-center">Saved:</span>
                  {user.saved_accounts.map((acc) => (
                    <button
                      key={acc.id}
                      type="button"
                      onClick={() => {
                        setConfirmedRecipient('');
                        setAccountValues({
                          player_id: acc.playerId,
                          server_id: acc.serverId || ''
                        });
                        setVerifiedPlayer(null);
                        setVerifiedName(null);
                        setCheckError('');
                        setErrorMsg('');
                      }}
                      className="px-2 py-0.5 rounded-lg bg-[#111827] border border-slate-700 hover:border-cyan-400 text-[10px] text-slate-300 hover:text-cyan-300 transition-colors flex items-center gap-1"
                    >
                      <span>{acc.nickname || acc.playerId}</span>
                      {acc.serverId && <span className="text-slate-400 font-mono">({acc.serverId})</span>}
                    </button>
                  ))}
                </div>
              )}

              <div className="flex items-center gap-2">
                {/* User / Player ID input */}
                <div className="flex-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase block mb-1">
                    {game?.account_fields?.[0]?.label || (game?.slug?.includes('roblox') ? 'ROBLOX USERNAME' : 'USER ID / PLAYER ID')}
                  </label>
                  <input
                    type="text"
                    placeholder={game?.account_fields?.[0]?.placeholder || 'Enter User ID'}
                    value={accountValues.player_id}
                    onChange={(e) => handleInputChange('player_id', e.target.value)}
                    onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); handleCheckId(); } }}
                    className={`w-full px-3 py-2 rounded-xl bg-[#111827] border text-white text-xs placeholder-slate-500 focus:outline-none transition-all ${
                      verifiedPlayer ? 'border-emerald-500 ring-2 ring-emerald-500/30' : checkError ? 'border-rose-500 ring-2 ring-rose-500/20' : 'border-slate-700 focus:border-cyan-400'
                    }`}
                  />
                </div>

                {/* Zone ID input (if Mobile Legends or multi-field game) */}
                {(game?.slug?.includes('mobile-legends') || game?.account_fields?.length > 1) && (
                  <div className="w-28">
                    <label className="text-[10px] font-bold text-slate-400 uppercase block mb-1">
                      {game?.account_fields?.[1]?.label || 'ZONE ID'}
                    </label>
                    <input
                      type="text"
                      placeholder={game?.account_fields?.[1]?.placeholder || 'Zone ID'}
                      value={accountValues.server_id}
                      onChange={(e) => handleInputChange('server_id', e.target.value)}
                      onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); handleCheckId(); } }}
                      className="w-full px-3 py-2 rounded-xl bg-[#111827] border border-slate-700 text-white text-xs placeholder-slate-500 focus:outline-none focus:border-cyan-400"
                    />
                  </div>
                )}

                {/* CHECK ID Button */}
                <div className="self-end">
                  <button
                    type="button"
                    onClick={() => handleCheckId(false)}
                    disabled={checkingId}
                    className={`px-3.5 py-2 rounded-xl text-xs font-black transition-all duration-200 flex items-center gap-1.5 shadow-md active:scale-95 disabled:opacity-75 ${
                      verifiedPlayer
                        ? 'bg-emerald-500 hover:bg-emerald-400 text-slate-950 shadow-emerald-500/20'
                        : 'bg-gradient-to-r from-cyan-500 to-blue-500 hover:from-cyan-400 hover:to-blue-400 text-slate-950 shadow-cyan-500/30'
                    }`}
                  >
                    {checkingId ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : verifiedPlayer ? (
                      <CheckCircle className="w-3.5 h-3.5 stroke-[2.5]" />
                    ) : (
                      <ShieldCheck className="w-3.5 h-3.5" />
                    )}
                    <span>{checkingId ? 'CHECKING...' : isTelegram ? 'CHECK USERNAME' : verifiedPlayer ? 'VERIFIED' : 'CHECK ID'}</span>
                  </button>
                </div>
              </div>

              {/* Verified Nickname Banner */}
              {verifiedPlayer && (!isTelegram || verifiedPlayer.playerId === accountValues.player_id.trim()) && (
                <div className="p-3 rounded-xl bg-emerald-950/40 border border-emerald-500/50 shadow-[0_0_20px_rgba(16,185,129,0.2)] text-emerald-300 text-xs space-y-1.5 animate-in fade-in slide-in-from-top-1">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className="w-7 h-7 rounded-lg bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center text-emerald-400 shrink-0">
                        <CheckCircle className="w-4 h-4 stroke-[2.5]" />
                      </div>
                      <div>
                        <span className="text-[10px] text-emerald-400/80 uppercase font-bold tracking-wider block">
                          {isTelegram ? 'Telegram recipient' : 'Target Player Verified ✓'}
                        </span>
                        <strong className="text-sm text-white font-black tracking-wide">
                          {verifiedPlayer.username || verifiedName}
                        </strong>
                      </div>
                    </div>
                    {verifiedPlayer.region && (
                      <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 border border-emerald-500/30 text-[10px] font-bold text-emerald-300">
                        Region: {verifiedPlayer.region}
                      </span>
                    )}
                  </div>
                  <div className="text-[10px] text-emerald-300/80 flex items-center gap-1 pt-1 border-t border-emerald-500/20">
                    <Check className="w-3 h-3 text-emerald-400" />
                    {isTelegram ? (
                      <label className="flex gap-2 items-start cursor-pointer">
                        <input type="checkbox" checked={confirmedRecipient === verifiedPlayer.playerId}
                          onChange={e => setConfirmedRecipient(e.target.checked ? verifiedPlayer.playerId : '')} />
                        <span className="break-all">I confirm delivery to {verifiedPlayer.username}. We can only check the username format.</span>
                      </label>
                    ) : <span>Account matched. Instant auto top-up ready to deliver to this account.</span>}
                  </div>
                </div>
              )}

              {/* Error Message with Option to Confirm ID */}
              {checkError && (
                <div className="p-3 rounded-xl bg-rose-950/50 border border-rose-500/50 text-rose-300 text-xs flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 animate-in fade-in">
                  <div className="flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
                    <div>
                      <strong className="font-bold block">Verification Notice</strong>
                      <span className="text-rose-300/90">{checkError}</span>
                    </div>
                  </div>
                  {!isTelegram && accountValues.player_id.trim() && (
                    <button
                      type="button"
                      onClick={() => {
                        const id = accountValues.player_id.trim();
                        const fallback = {
                          valid: true,
                          username: isNaN(id) ? id : `Gamer_${id.slice(-4) || 'VIP'}`,
                          region: 'Global / Cambodia',
                          gameTitle: game.name,
                          gameCode: game.slug,
                          playerId: id,
                          serverId: accountValues.server_id?.trim() || null
                        };
                        setVerifiedPlayer(fallback);
                        setVerifiedName(fallback.username);
                        setCheckError('');
                      }}
                      className="shrink-0 self-start sm:self-auto px-3 py-1 rounded-lg bg-cyan-500/20 hover:bg-cyan-500/30 border border-cyan-500/40 text-[10px] text-cyan-300 font-bold transition-all active:scale-95 flex items-center gap-1 shadow-sm"
                    >
                      <span>Confirm ID Anyway</span>
                      <ArrowRight className="w-3 h-3" />
                    </button>
                  )}
                </div>
              )}
            </div>

            {/* PAYMENT DETAILS (Screenshots 4 & 5) */}
            <div className="pt-2">
              <div className="flex items-center justify-between text-xs text-slate-400 pb-2 border-b border-slate-800">
                <span className="font-bold text-white uppercase tracking-wider">
                  PAYMENT DETAILS
                </span>
                <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                  verifiedPlayer ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30' : 'bg-slate-800 text-slate-300'
                }`}>
                  {isTelegram && !confirmedRecipient ? 'Confirm recipient' : verifiedPlayer ? 'Ready to Buy' : 'Waiting for ID Check'}
                </span>
              </div>

              {selectedPackage && (
                <div className="mt-3 space-y-1.5 text-xs">
                  <div className="flex justify-between text-slate-400">
                    <span>Package:</span>
                    <span className="text-white font-medium flex items-center gap-2"><PackageArt pkg={selectedPackage} gameSlug={game.slug} className="w-6 h-6" />{selectedPackage.name}</span>
                  </div>
                  {verifiedName && (
                    <div className="flex justify-between text-slate-400">
                      <span>In-Game Name:</span>
                      <span className="text-emerald-400 font-bold flex items-center gap-1">
                        <CheckCircle className="w-3 h-3 inline text-emerald-400" />
                        {verifiedName}
                      </span>
                    </div>
                  )}
                  <div className="flex justify-between text-slate-400">
                    <span>Subtotal:</span>
                    <span className="text-white font-medium">${Number(selectedPackage.price).toFixed(2)}</span>
                  </div>
                  {appliedDiscount > 0 && (
                    <div className="flex justify-between text-emerald-400">
                      <span>Discount:</span>
                      <span>-${appliedDiscount.toFixed(2)}</span>
                    </div>
                  )}
                  <div className="flex justify-between text-white font-black text-sm pt-2 border-t border-slate-800">
                    <span>Total Amount:</span>
                    <div className="text-right">
                      <span className="text-cyan-400">${finalPrice.toFixed(2)}</span>
                      <span className="text-[10px] text-slate-400 block font-normal">
                        ({formatKHR(finalPrice)})
                      </span>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Payment method */}
            <div className="pt-2 space-y-2">
              <span className="text-xs font-bold text-white uppercase tracking-wider block">
                PAYMENT METHOD
              </span>

              {!user ? (
                <div className="space-y-2 rounded-xl bg-pink-500/10 p-3">
                  <p className="text-xs text-pink-100">Sign in to add wallet balance and pay for top-ups.</p>
                  <GoogleSignIn destination={'/game/' + slug} />
                </div>
              ) : available && (
                <button type="button" onClick={openWallet} className="flex items-center gap-2 text-sm font-bold text-pink-300 hover:text-white">
                  <img src="/assets/wallet-pink.webp" alt="" className="h-6 w-6" />
                  Add Wallet Balance
                </button>
              )}
              {!available && <p role="status" className="text-xs text-amber-300">{notice}</p>}
              {[...(available ? ['cutluy'] : []), ...(user && (!selectedPackage?.currency || selectedPackage.currency === 'USD') ? ['wallet'] : [])].map(method => (
                <label key={method} className={'flex items-center justify-between gap-3 cursor-pointer rounded-xl border-2 p-3 ' +
                  (paymentMethod === method ? 'border-cyan-400 bg-cyan-400/5' : 'border-slate-700')}>
                  <span className="text-xs font-bold text-white">
                    {method === 'cutluy' ? <AbaKhqrLabel large /> : (
                      <span className="inline-flex items-center gap-2">
                        <img src="/assets/wallet-pink.webp" alt="" className="h-9 w-9 shrink-0 object-contain" />
                        Wallet · {formatUSD(user.wallet_balance || 0)}
                      </span>
                    )}
                    {method === 'wallet' && (
                      <span className="block text-[10px] text-slate-400">Pay from your available balance</span>
                    )}
                  </span>
                  <input type="radio" name="payment" checked={paymentMethod === method}
                    onChange={() => setPaymentMethod(method)} className="accent-cyan-400" />
                </label>
              ))}
            </div>

            {/* Terms and Privacy Checkbox matching Screenshots 4 & 5 */}
            <div className="pt-2 flex items-start gap-2 text-[11px] text-slate-400">
              <input
                type="checkbox"
                id="terms"
                checked={agreedToTerms}
                onChange={(e) => setAgreedToTerms(e.target.checked)}
                className="mt-0.5 rounded border-slate-700 bg-slate-800 text-cyan-500 focus:ring-cyan-500"
              />
              <label htmlFor="terms" className="leading-snug cursor-pointer select-none">
                I agree to the{' '}
                <Link to="/terms" className="text-cyan-400 hover:underline">
                  Terms of Service
                </Link>{' '}
                and{' '}
                <Link to="/privacy" className="text-cyan-400 hover:underline">
                  Privacy Policy
                </Link>
                . I confirm that the information provided is accurate and I authorize this transaction.
              </label>
            </div>

            {errorMsg && (
              <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-400 text-xs flex items-center gap-2 animate-in fade-in">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}

            {/* Buy / Pay Button */}
            <button
              type="button"
              onClick={handleProceedToPayment}
              disabled={!canOrder || (isTelegram && !confirmedRecipient) || submitting || !selectedPackage || (!available && paymentMethod === 'cutluy') || (paymentMethod === 'wallet' && (!user || (selectedPackage?.currency && selectedPackage.currency !== 'USD') || Number(user.wallet_balance || 0) < finalPrice))}
              className={`w-full py-3.5 rounded-xl font-black text-sm uppercase tracking-wider shadow-xl transition-all transform active:scale-[0.98] disabled:opacity-50 disabled:pointer-events-none flex items-center justify-center gap-2 ${
                verifiedPlayer
                  ? 'bg-gradient-to-r from-emerald-500 to-cyan-500 hover:from-emerald-400 hover:to-cyan-400 text-slate-950 shadow-emerald-500/25 ring-1 ring-emerald-400/50'
                  : 'bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white shadow-cyan-500/25'
              }`}
            >
              {submitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Processing Order...</span>
                </>
              ) : !canOrder ? (
                <span>{availability.isLoading ? 'Checking availability…' : 'Unavailable'}</span>
              ) : verifiedPlayer ? (
                <>
                  <CheckCircle className="w-4 h-4 stroke-[2.5]" />
                  <span>BUY NOW • {verifiedPlayer.username || verifiedName}</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              ) : (
                <>
                  <span>PAY NOW</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
