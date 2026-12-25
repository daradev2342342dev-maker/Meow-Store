import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import { useTranslation } from '../context/LanguageContext';
import {
  Sparkles,
  Bot,
  Send,
  X,
  Minimize2,
  Maximize2,
  Gamepad2,
  Tag,
  CreditCard,
  Search,
  Check,
  Copy,
  ExternalLink,
  MessageSquare,
  HelpCircle,
  Zap,
  ArrowRight,
  ShieldCheck,
  Loader2,
  Languages,
  RotateCcw
} from 'lucide-react';

export const CustomerAiAssistant = () => {
  const { lang, setLang, toggleLanguage, isKm, t } = useTranslation();
  const [isOpen, setIsOpen] = useState(false);
  const [isMinimized, setIsMinimized] = useState(false);
  const [prompt, setPrompt] = useState('');
  const [loading, setLoading] = useState(false);
  const [copiedCode, setCopiedCode] = useState(null);
  const [hasUnreadGreeting, setHasUnreadGreeting] = useState(true);

  const navigate = useNavigate();
  const chatBottomRef = useRef(null);

  const getInitialGreeting = (khmerMode) => ({
    role: 'assistant',
    text: khmerMode
      ? `👋 **សួស្តី Game thủ! សូមស្វាគមន៍មកកាន់ MEOW STORE**\n\nខ្ញុំជា AI ជំនួយការស្វ័យប្រវត្ត 24/7។ តើខ្ញុំអាចជួយអ្វីដល់អ្នកបានខ្លះ? អ្នកអាចសួរខ្ញុំអំពីការតាមដានការបញ្ជាទិញ, តម្លៃកញ្ចប់ពេជ្រ, កូដគូប៉ុងបញ្ចុះតម្លៃ, ឬរបៀបទូទាត់ប្រាក់តាម KHQR។`
      : `👋 **Hello Gamer! Welcome to MEOW STORE.**\n\nI am your 24/7 AI Assistant. How can I help you today? You can ask me to track orders, check diamond prices, find promo discount codes, or guide you through payment.`,
    timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
  });

  const [chatHistory, setChatHistory] = useState([getInitialGreeting(isKm)]);

  // Update greeting if user hasn't typed any messages yet and switches language
  useEffect(() => {
    setChatHistory(prev => {
      if (prev.length === 1 && prev[0].role === 'assistant') {
        return [getInitialGreeting(isKm)];
      }
      return prev;
    });
  }, [isKm]);

  useEffect(() => {
    if (isOpen && !isMinimized) {
      chatBottomRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [chatHistory, isOpen, isMinimized, loading]);

  const handleSend = async (customPrompt) => {
    const q = (customPrompt || prompt).trim();
    if (!q || loading) return;

    const userMessage = {
      role: 'user',
      text: q,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setChatHistory(prev => [...prev, userMessage]);
    setPrompt('');
    setLoading(true);
    setHasUnreadGreeting(false);

    try {
      const res = await api.post('/ai/customer-chat', {
        prompt: q,
        language: isKm ? 'km' : 'en'
      });
      const aiData = res.data?.data;

      const botMessage = {
        role: 'assistant',
        text: aiData?.response || (isKm ? 'ខ្ញុំត្រៀមខ្លួនជួយអ្នកក្នុងការបញ្ចូលពេជ្រហ្គេម តាមដានការបញ្ជាទិញ និងកូដបញ្ចុះតម្លៃ!' : 'I am ready to help you with game top-ups, orders, or discount codes!'),
        action: aiData?.action,
        payload: aiData?.data,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };

      setChatHistory(prev => [...prev, botMessage]);
    } catch (err) {
      setChatHistory(prev => [
        ...prev,
        {
          role: 'assistant',
          text: isKm
            ? `⚠️ **សេចក្តីជូនដំណឹង**: ប្រព័ន្ធបញ្ចូលពេជ្រដំណើរការជាធម្មតា។ ប្រសិនបើត្រូវការជំនួយផ្ទាល់ ឬចម្ងល់ផ្សេងៗ សូមទាក់ទងមកយើងខ្ញុំ។`
            : `⚠️ **Notice**: Top-up service is running smoothly. For live support or order questions, feel free to ask or browse games directly.`,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        }
      ]);
    } finally {
      setLoading(false);
    }
  };

  const resetChat = () => {
    setChatHistory([getInitialGreeting(isKm)]);
  };

  const copyCoupon = (code) => {
    navigator.clipboard.writeText(code);
    setCopiedCode(code);
    setTimeout(() => setCopiedCode(null), 2000);
  };

  return (
    <>
      {/* Floating Customer AI Launcher Button */}
      <div className="fixed bottom-6 right-6 z-40 flex items-center gap-2.5">
        
        {/* Floating Greeting Pill */}
        {!isOpen && hasUnreadGreeting && (
          <div
            onClick={() => {
              setIsOpen(true);
              setHasUnreadGreeting(false);
            }}
            className="hidden sm:flex items-center gap-2 px-3.5 py-2 rounded-2xl bg-gradient-to-r from-[#0d1628]/95 to-[#0b1b36]/95 backdrop-blur-md border border-cyan-500/40 text-white text-xs font-semibold shadow-2xl cursor-pointer hover:border-cyan-400 transition-all hover:scale-105 animate-bounce-subtle"
          >
            <div className="w-2 h-2 rounded-full bg-cyan-400 animate-ping" />
            <span className="text-cyan-300 font-bold">{t('ai.pillText')}</span>
            <span className="text-slate-400 text-[10px]">| {t('ai.pillSub')}</span>
          </div>
        )}

        <button
          type="button"
          onClick={() => {
            setIsOpen(!isOpen);
            setIsMinimized(false);
            setHasUnreadGreeting(false);
          }}
          className="relative group p-1.5 sm:p-2 rounded-[22px] bg-gradient-to-b from-white via-slate-100 to-slate-200 hover:from-white hover:to-white shadow-[0_10px_35px_rgba(0,0,0,0.6)] transition-all transform active:scale-95 cursor-pointer border-2 border-red-500/80 hover:border-red-500 hover:scale-110 flex items-center justify-center"
          title={isKm ? "GZ AI ជំនួយការ" : "GZ AI Assistant"}
        >
          <div className="relative w-12 h-12 sm:w-14 sm:h-14 flex items-center justify-center">
            {isOpen ? (
              <div className="w-10 h-10 rounded-full bg-slate-900 flex items-center justify-center shadow-inner">
                <X className="w-6 h-6 text-white stroke-[3]" />
              </div>
            ) : (
              <div className="relative w-full h-full flex items-center justify-center">
                <img
                  src="/assets/genz-logo.png"
                  alt="GZ"
                  className="w-full h-full object-contain drop-shadow-[0_4px_10px_rgba(0,0,0,0.3)] group-hover:scale-105 transition-transform duration-300"
                />
              </div>
            )}
          </div>

          {/* Glowing aura */}
          <span className="absolute -inset-1 rounded-[24px] bg-gradient-to-r from-red-500 to-rose-600 opacity-40 group-hover:opacity-75 blur transition duration-500 -z-10" />
        </button>
      </div>

      {/* Slide-Up Customer AI Assistant Window */}
      {isOpen && (
        <div
          className={`fixed right-4 sm:right-6 bottom-24 z-50 w-[94vw] sm:w-[420px] rounded-3xl overflow-hidden glass-card border border-cyan-500/40 shadow-2xl shadow-cyan-950/80 transition-all duration-300 flex flex-col ${
            isMinimized ? 'h-16' : 'h-[580px] max-h-[82vh]'
          }`}
        >
          {/* Header */}
          <div className="p-4 bg-gradient-to-r from-[#0b1730] via-[#091f3c] to-[#0b1730] border-b border-dark-border flex items-center justify-between shrink-0">
            <div className="flex items-center gap-2.5">
              <div className="w-10 h-10 rounded-full overflow-hidden border border-red-500/60 p-0.5 shadow-lg shadow-red-500/20 shrink-0 bg-[#080d1a]">
                <img src="/assets/genz-logo.png" alt="GENZ AI" className="w-full h-full object-contain" />
              </div>
              <div>
                <h3 className="text-xs font-black text-white flex items-center gap-1.5">
                  <span>{t('ai.title')}</span>
                  <span className="px-1.5 py-0.5 rounded text-[9px] font-black uppercase bg-emerald-500 text-slate-950">
                    {t('ai.status')}
                  </span>
                </h3>
                <p className="text-[10px] text-slate-300">{t('ai.subtitle')}</p>
              </div>
            </div>

            <div className="flex items-center gap-1 text-slate-400">
              {/* Language Switcher */}
              <button
                type="button"
                onClick={toggleLanguage}
                className="px-2 py-1 rounded-lg bg-slate-800/80 hover:bg-slate-700 text-cyan-400 text-[10px] font-black transition-all border border-slate-700/50 flex items-center gap-1"
                title="Change Language (ប្តូរភាសា)"
              >
                <Languages className="w-3 h-3" />
                <span>{isKm ? '🇰🇭 ខ្មែរ' : '🇺🇸 EN'}</span>
              </button>

              {/* Reset Chat */}
              <button
                type="button"
                onClick={resetChat}
                className="p-1 rounded-lg hover:text-white hover:bg-slate-800 transition-colors"
                title={isKm ? 'ជម្រះសារ' : 'Clear Chat'}
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>

              <button
                type="button"
                onClick={() => setIsMinimized(!isMinimized)}
                className="p-1 rounded-lg hover:text-white hover:bg-slate-800 transition-colors"
                title={isMinimized ? 'Expand' : 'Minimize'}
              >
                {isMinimized ? <Maximize2 className="w-3.5 h-3.5" /> : <Minimize2 className="w-3.5 h-3.5" />}
              </button>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                className="p-1 rounded-lg hover:text-white hover:bg-slate-800 transition-colors"
                title="Close"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {!isMinimized && (
            <>
              {/* Chat Message Stream */}
              <div className="flex-1 p-4 overflow-y-auto space-y-3.5 scrollbar-thin bg-[#070b16]/95">
                {chatHistory.map((msg, idx) => (
                  <div
                    key={idx}
                    className={`flex gap-2.5 text-xs ${
                      msg.role === 'user' ? 'justify-end' : 'justify-start'
                    }`}
                  >
                    {msg.role !== 'user' && (
                      <div className="w-7 h-7 rounded-full overflow-hidden border border-red-500/60 p-0.5 shadow-md shrink-0 mt-0.5 bg-[#080d1a]">
                        <img src="/assets/genz-logo.png" alt="GENZ AI" className="w-full h-full object-contain" />
                      </div>
                    )}

                    <div
                      className={`max-w-[85%] p-3.5 rounded-2xl ${
                        msg.role === 'user'
                          ? 'bg-gradient-to-r from-cyan-500 to-blue-600 text-slate-950 font-bold rounded-tr-none shadow-md'
                          : 'bg-dark-card border border-dark-border text-slate-200 rounded-tl-none space-y-2.5 shadow'
                      }`}
                    >
                      <div className="whitespace-pre-wrap leading-relaxed font-medium">
                        {msg.text}
                      </div>

                      {/* Interactive Game Link Action Card */}
                      {msg.payload?.link && msg.action === 'game_info' && (
                        <div className="pt-1">
                          <button
                            type="button"
                            onClick={() => {
                              navigate(msg.payload.link);
                              setIsOpen(false);
                            }}
                            className="w-full py-2 px-3 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:opacity-95 text-slate-950 font-black text-xs flex items-center justify-center gap-1.5 transition-all shadow-md cursor-pointer"
                          >
                            <Gamepad2 className="w-4 h-4" />
                            <span>{t('ai.goToGame')}</span>
                            <ArrowRight className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      )}

                      {/* Interactive Order Status Action Card */}
                      {msg.payload?.link && msg.action === 'order_status' && (
                        <div className="pt-1">
                          <button
                            type="button"
                            onClick={() => {
                              navigate(msg.payload.link);
                              setIsOpen(false);
                            }}
                            className="w-full py-2 px-3 rounded-xl bg-gradient-to-r from-emerald-500 to-cyan-500 hover:opacity-95 text-slate-950 font-black text-xs flex items-center justify-center gap-1.5 transition-all shadow-md cursor-pointer"
                          >
                            <ExternalLink className="w-3.5 h-3.5" />
                            <span>{t('ai.viewTracking')}</span>
                          </button>
                        </div>
                      )}

                      {/* Promo Coupons Action Card */}
                      {msg.payload?.coupons && (
                        <div className="space-y-1.5 pt-1">
                          {msg.payload.coupons.map((c, i) => (
                            <div
                              key={i}
                              className="p-2 rounded-xl bg-dark-bg border border-amber-500/40 flex items-center justify-between"
                            >
                              <div className="flex items-center gap-1.5">
                                <Tag className="w-3.5 h-3.5 text-amber-400" />
                                <span className="font-mono font-black text-amber-300 text-xs">{c.code}</span>
                                <span className="text-[10px] text-slate-400">({c.discount} OFF)</span>
                              </div>
                              <button
                                type="button"
                                onClick={() => copyCoupon(c.code)}
                                className="px-2 py-0.5 rounded bg-amber-500/20 text-amber-300 hover:bg-amber-500/30 text-[10px] font-bold flex items-center gap-1 transition-colors cursor-pointer"
                              >
                                {copiedCode === c.code ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                                <span>{copiedCode === c.code ? t('ai.copied') : t('ai.copy')}</span>
                              </button>
                            </div>
                          ))}
                        </div>
                      )}

                      <div className={`text-[8px] mt-1 ${msg.role === 'user' ? 'text-slate-900/80 text-right' : 'text-slate-500'}`}>
                        {msg.timestamp}
                      </div>
                    </div>
                  </div>
                ))}

                {loading && (
                  <div className="flex items-center gap-2 text-xs text-cyan-400 font-bold animate-pulse">
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>{t('ai.searching')}</span>
                  </div>
                )}
                <div ref={chatBottomRef} />
              </div>

              {/* Input Prompt Bar */}
              <div className="p-3 bg-dark-card border-t border-dark-border">
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    handleSend();
                  }}
                  className="flex items-center gap-2"
                >
                  <input
                    type="text"
                    value={prompt}
                    onChange={(e) => setPrompt(e.target.value)}
                    placeholder={t('ai.placeholder')}
                    className="flex-1 px-3.5 py-2.5 rounded-xl bg-dark-bg border border-dark-border text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-cyan-400 font-medium"
                  />
                  <button
                    type="submit"
                    disabled={loading || !prompt.trim()}
                    className="p-2.5 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-slate-950 font-black transition-all disabled:opacity-50 cursor-pointer shadow"
                  >
                    <Send className="w-4 h-4" />
                  </button>
                </form>
              </div>
            </>
          )}
        </div>
      )}
    </>
  );
};
