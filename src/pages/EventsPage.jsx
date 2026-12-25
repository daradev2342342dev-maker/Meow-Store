import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Sparkles, Zap, ArrowRight, CheckCircle2 } from 'lucide-react';
import { WebDevOfferModal } from '../components/WebDevOfferModal';

export const EventsPage = () => {
  const [isWebDevModalOpen, setIsWebDevModalOpen] = useState(false);

  const events = [
    {
      id: 3,
      title: 'បង្កើត WEBSITE TOPUP ហ្គេមស្វ័យប្រវត្តិ',
      subtitle: 'កក់ 100$ បាន Web យកប្រើ!! • តម្លៃពេញ 150$ | Inbox: @darazzdev',
      desc: 'គាំទ្រ Bakong / CutLuy ស្វ័យប្រវត្ត • ដំណើរការលឿនខ្លាំង • ថែមជូន Stock API (FF/MLBB)! បានហ្គេម FF, MLBB, PUBG, Roblox, HoK និងផ្សេងទៀតតាមចិត្ត។',
      image: '/assets/genztopup-hero-anime.jpg',
      badge: 'PROMO $150',
      badgeColor: 'bg-gradient-to-r from-cyan-500 to-blue-600 text-slate-950 font-black',
      tag: 'HOT SERVICE',
      isWebDevOffer: true,
      features: [
        'កក់ 100$ បាន Web យកប្រើភ្លាមៗ',
        'បានហ្គេម Free Fire (FF) & MLBB ស្រាប់',
        'ថែមជូន Stock API (FF/MLBB) ឥតគិតថ្លៃ',
        'គាំទ្រ ABA & Bakong KHQR 15s'
      ]
    },
    {
      id: 1,
      title: 'STREET FIGHTER HAS ARRIVED',
      subtitle: 'Exclusive MLBB Fighter Skin Bundle',
      desc: 'Top up MLBB diamonds to unlock limited-edition Street Fighter collaboration skins with custom voiceovers and recall effects.',
      image: '/assets/events/event-street-fighter.png',
      gameSlug: 'mobile-legends',
      badge: 'HOT COLLAB',
      badgeColor: 'bg-red-500 text-white',
      tag: 'Limited Event'
    },
    {
      id: 2,
      title: 'NEW HERO BELERICK TREANT GUARD',
      subtitle: 'Hero & Elite Skin Launch Celebration',
      desc: 'Claim special top-up rebates and bonus diamond cashback when acquiring the newly revamped guardian Belerick.',
      image: '/assets/events/event-belerick.png',
      gameSlug: 'mobile-legends',
      badge: 'NEW HERO',
      badgeColor: 'bg-amber-500 text-slate-950',
      tag: 'Rebate Event'
    },
    {
      id: 4,
      title: 'FREE FIRE 100% DIAMOND BONUS',
      subtitle: 'First Top-Up Double Diamonds',
      desc: 'Reload Free Fire KH diamonds today and get an extra 100% bonus diamonds automatically credited to your player ID.',
      image: '/assets/games/free-fire-kh.png',
      gameSlug: 'free-fire-kh',
      badge: '100% BONUS',
      badgeColor: 'bg-rose-500 text-white',
      tag: 'Garena Official'
    }
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Header Banner */}
      <div className="relative rounded-3xl overflow-hidden border border-cyan-500/30 p-6 sm:p-10 bg-gradient-to-r from-[#0b1b42] via-[#092257] to-[#0a1122]">
        <div className="relative z-10 max-w-2xl space-y-3">
          <span className="px-3 py-1 rounded-full bg-cyan-500/20 text-cyan-300 font-black text-xs uppercase tracking-wider border border-cyan-400/40 inline-flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5" /> OFFICIAL LIVE EVENTS & SERVICES
          </span>
          <h1 className="text-2xl sm:text-4xl font-black text-white tracking-tight">
            Special Game Events & Web Development Services
          </h1>
          <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
            ចូលរួមព្រឹត្តិការណ៍ពិសេស ទទួលបានប្រូម៉ូសិន Rebate ឬបញ្ជាទិញសេវាកម្មបង្កើត Website Top-Up ហ្គេមស្វ័យប្រវត្តិតាមតម្រូវការ!
          </p>
        </div>
      </div>

      {/* Events Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {events.map((ev) => (
          <div
            key={ev.id}
            className={`rounded-3xl bg-[#0c1220] border transition-all duration-300 hover:shadow-xl flex flex-col group ${
              ev.isWebDevOffer
                ? 'border-cyan-500/60 shadow-[0_0_30px_rgba(6,182,212,0.15)] hover:border-cyan-400'
                : 'border-slate-800 hover:border-cyan-500/60 hover:shadow-cyan-500/10'
            }`}
          >
            <div className="h-48 sm:h-56 relative overflow-hidden bg-slate-900">
              <img
                src={ev.image}
                alt={ev.title}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0c1220] via-black/40 to-transparent" />
              <div className="absolute top-4 left-4 flex items-center gap-2">
                <span className={`px-2.5 py-1 rounded-full ${ev.badgeColor} font-black text-[10px] uppercase tracking-wider shadow`}>
                  {ev.badge}
                </span>
                <span className="px-2.5 py-1 rounded-full bg-slate-950/80 backdrop-blur-md text-cyan-300 font-bold text-[10px] uppercase border border-cyan-500/30">
                  {ev.tag}
                </span>
              </div>
            </div>

            <div className="p-6 flex-1 flex flex-col justify-between space-y-4">
              <div className="space-y-2.5">
                <h3 className="text-base sm:text-lg font-black text-white group-hover:text-cyan-400 transition-colors">
                  {ev.title}
                </h3>
                <p className="text-xs font-bold text-cyan-300">
                  {ev.subtitle}
                </p>
                <p className="text-xs text-slate-400 leading-relaxed">
                  {ev.desc}
                </p>

                {ev.features && (
                  <div className="pt-2 grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                    {ev.features.map((feat, i) => (
                      <div key={i} className="flex items-center gap-1.5 text-[11px] text-slate-300">
                        <CheckCircle2 className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
                        <span>{feat}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="pt-3 border-t border-slate-800/80 flex items-center justify-between">
                <span className="text-[11px] text-slate-400 flex items-center gap-1 font-medium">
                  <Zap className="w-3.5 h-3.5 text-emerald-400" />
                  {ev.isWebDevOffer ? 'Ready in 24-48 Hours' : 'Instant Delivery'}
                </span>

                {ev.isWebDevOffer ? (
                  <button
                    type="button"
                    onClick={() => setIsWebDevModalOpen(true)}
                    className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-slate-950 font-black text-xs uppercase tracking-wider flex items-center gap-2 transition-all shadow-lg shadow-cyan-500/20 group-hover:scale-105 active:scale-95 cursor-pointer"
                  >
                    <span>Participate</span>
                    <ArrowRight className="w-4 h-4 stroke-[2.5]" />
                  </button>
                ) : (
                  <Link
                    to={`/game/${ev.gameSlug}`}
                    className="px-4 py-2 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-black text-xs uppercase tracking-wider flex items-center gap-1.5 transition-all shadow-md group-hover:translate-x-1"
                  >
                    <span>Participate</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Web Development Service Modal */}
      <WebDevOfferModal
        isOpen={isWebDevModalOpen}
        onClose={() => setIsWebDevModalOpen(false)}
      />
    </div>
  );
};
