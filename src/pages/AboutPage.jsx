import React from 'react';
import { Link } from 'react-router-dom';
import { GenzShopBrand } from '../components/GameIcons';
import { Zap, ShieldCheck, HeartHandshake, Award, Clock, ArrowRight } from 'lucide-react';

export const AboutPage = () => {
  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-12">
      {/* Hero Section */}
      <div className="relative rounded-3xl overflow-hidden border border-cyan-500/30 p-8 sm:p-12 bg-gradient-to-r from-[#0b1b42] via-[#0c245c] to-[#0a1122] text-center space-y-4 shadow-2xl">
        <div className="inline-block mx-auto mb-2">
          <GenzShopBrand iconClass="w-14 h-14" textClass="text-3xl sm:text-4xl" />
        </div>
        <h1 className="text-2xl sm:text-4xl font-black text-white">
          About MEOW STORE
        </h1>
        <p className="text-xs sm:text-sm text-cyan-200 max-w-2xl mx-auto leading-relaxed">
          Cambodia's premier gaming top-up destination. Fast, automated, legal in-game reloads with direct CutLuy and NBC Bakong KHQR acceptance.
        </p>
      </div>

      {/* Feature Pillars */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        <div className="p-6 rounded-2xl bg-[#0c1220] border border-slate-800 space-y-3 text-center">
          <div className="w-12 h-12 rounded-xl bg-cyan-500/10 text-cyan-400 border border-cyan-500/20 flex items-center justify-center mx-auto">
            <Zap className="w-6 h-6" />
          </div>
          <h3 className="text-sm font-bold text-white uppercase tracking-wider">Automated 15s Delivery</h3>
          <p className="text-xs text-slate-400 leading-relaxed">
            Our cloud-connected direct reload pipelines deliver diamonds, UC, and passes into your account within seconds after KHQR scan.
          </p>
        </div>

        <div className="p-6 rounded-2xl bg-[#0c1220] border border-slate-800 space-y-3 text-center">
          <div className="w-12 h-12 rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 flex items-center justify-center mx-auto">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <h3 className="text-sm font-bold text-white uppercase tracking-wider">100% Legal & Ban-Free</h3>
          <p className="text-xs text-slate-400 leading-relaxed">
            Every transaction is sourced via official publisher merchant programs. Your account is 100% safe and compliant.
          </p>
        </div>

        <div className="p-6 rounded-2xl bg-[#0c1220] border border-slate-800 space-y-3 text-center">
          <div className="w-12 h-12 rounded-xl bg-purple-500/10 text-purple-400 border border-purple-500/20 flex items-center justify-center mx-auto">
            <HeartHandshake className="w-6 h-6" />
          </div>
          <h3 className="text-sm font-bold text-white uppercase tracking-wider">Local Khmer Support</h3>
          <p className="text-xs text-slate-400 leading-relaxed">
            Our dedicated team is ready 24/7 on Telegram (@genztopup) to assist with order tracking, questions, or issues.
          </p>
        </div>
      </div>

      {/* Call to action */}
      <div className="text-center pt-4">
        <Link
          to="/"
          className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white font-black text-xs uppercase tracking-wider shadow-lg shadow-cyan-500/30 transition-all hover:scale-105"
        >
          <span>Explore All Games</span>
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    </div>
  );
};
