import { AbaKhqrLabel } from '../../components/GameIcons';
import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import {
  Settings,
  Save,
  CheckCircle2,
  Image as ImageIcon,
  Send,
  Bot,
  ShieldCheck,
  Bell,
  ExternalLink,
  AlertCircle,
  RefreshCw
} from 'lucide-react';
import { ImageUploadField } from '../../components/common/ImageUploadField';

export const AdminSettingsPage = () => {
  const [siteSettings, setSiteSettings] = useState({
    site_name: 'Meow store',
    tagline: 'Fast, Secure & Automated Game Top-Ups in Cambodia',
    logo_url: '/assets/genz-logo.png',
    hero_banner_url: '/assets/genztopup-hero.jpg',
    payment_badge_url: '/assets/aba-khqr-badge.png',
    support_email: 'support@genzshop.com',
    support_phone: '+855 12 345 678',
    telegram_link: 'https://t.me/DaraApi',
    facebook_link: 'https://facebook.com/genzshop',
    maintenance_mode: false,
    registration_enabled: true,
    google_login_enabled: true,
    aba_payway_enabled: false,
    khqr_enabled: true,
    auto_delivery_enabled: true
  });

  const [telegramSettings, setTelegramSettings] = useState({
    bot_token: '',
    bot_username: 'sabitopro_bot',
    admin_chat_id: '',
    admin_usernames: 'admin, rosv2',
    admin_ids: '',
    login_enabled: true,
    notifications_enabled: true
  });

  const [loadFailed, setLoadFailed] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [testingTg, setTestingTg] = useState(false);
  const [tgTestResult, setTgTestResult] = useState(null);
  const [msg, setMsg] = useState('');

  useEffect(() => {
    api.get('/admin/settings')
      .then((res) => {
        if (res.data?.data?.settings?.site_settings) {
          setSiteSettings(prev => ({
            ...prev,
            ...res.data.data.settings.site_settings
          }));
        }
        if (res.data?.data?.settings?.telegram_settings) {
          setTelegramSettings(prev => ({
            ...prev,
            ...res.data.data.settings.telegram_settings
          }));
        }
      })
      .catch(() => setLoadFailed(true))
      .finally(() => setLoading(false));
  }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await Promise.all([
        api.post('/admin/settings', {
          key: 'site_settings',
          value: siteSettings
        }),
        api.post('/admin/settings', {
          key: 'telegram_settings',
          value: telegramSettings
        })
      ]);
      setMsg('All system & Telegram settings saved successfully!');
      setTimeout(() => setMsg(''), 4000);
    } catch (err) {
      alert('Save failed: ' + (err.response?.data?.message || err.message));
    } finally {
      setSaving(false);
    }
  };

  const handleTestTelegram = async () => {
    setTestingTg(true);
    setTgTestResult(null);
    try {
      const res = await api.post('/admin/telegram/test', {
        botToken: telegramSettings.bot_token,
        chatId: telegramSettings.admin_chat_id
      });
      setTgTestResult({
        success: res.data.success,
        message: res.data.message
      });
    } catch (err) {
      setTgTestResult({
        success: false,
        message: err.response?.data?.message || 'Failed to connect to Telegram Bot'
      });
    } finally {
      setTestingTg(false);
    }
  };

  return (
    <div className="space-y-6">
      
      <div>
        <h1 className="text-xl font-bold text-white flex items-center gap-2">
          <Settings className="w-5 h-5 text-cyan-400" />
          <span>System & Website Settings</span>
        </h1>
        <p className="text-xs text-slate-400">Configure global business settings, Telegram Admin Login, branding images, and official contacts</p>
      </div>

      {msg && (
        <div className="p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs flex items-center gap-2 animate-fade-in-up">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{msg}</span>
        </div>
      )}

      {loadFailed && <p role="alert">Settings could not load. Refresh before saving.</p>}
      <form onSubmit={handleSave} className="space-y-6 max-w-4xl">
        
        {/* Telegram Admin Integration & Security Section */}
        <div className="glass-card p-6 sm:p-8 rounded-3xl border border-pink-500/30 bg-gradient-to-br from-[#2b0824] via-[#20061c] to-[#180415] shadow-xl space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-sky-500/20 pb-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-sky-500 to-blue-600 flex items-center justify-center text-white shadow-lg shadow-sky-500/30">
                <Send className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-black text-white flex items-center gap-2">
                  <span>Telegram Admin Login & Bot Integration</span>
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-sky-500/20 text-sky-400 border border-sky-500/40">
                    Official Bot
                  </span>
                </h3>
                <p className="text-xs text-slate-400">
                  Authenticate administrators with 6-Digit Telegram PIN, Telegram Web OAuth, and receive real-time admin alerts
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={handleTestTelegram}
              disabled={testingTg}
              className="px-4 py-2 rounded-xl bg-sky-600 hover:bg-sky-500 text-white font-bold text-xs flex items-center gap-2 shadow-md shadow-sky-500/20 transition-all cursor-pointer disabled:opacity-50 self-start sm:self-auto"
            >
              {testingTg ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Bot className="w-3.5 h-3.5" />}
              <span>{testingTg ? 'Testing Bot...' : 'Test Telegram Bot'}</span>
            </button>
          </div>

          {tgTestResult && (
            <div className={`p-3.5 rounded-2xl text-xs flex items-center gap-2.5 animate-fade-in-up ${
              tgTestResult.success
                ? 'bg-emerald-500/10 border border-emerald-500/30 text-emerald-400'
                : 'bg-rose-500/10 border border-rose-500/30 text-rose-400'
            }`}>
              {tgTestResult.success ? <CheckCircle2 className="w-4 h-4 shrink-0" /> : <AlertCircle className="w-4 h-4 shrink-0" />}
              <span className="font-medium">{tgTestResult.message}</span>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div>
              <label className="text-slate-300 font-semibold block mb-1">
                Telegram Bot Token
                <span className="text-slate-500 font-normal ml-1">(From @BotFather)</span>
              </label>
              <input
                type="text"
                value={telegramSettings.bot_token}
                onChange={(e) => setTelegramSettings({ ...telegramSettings, bot_token: e.target.value })}
                placeholder="123456789:ABCdefGhIJKlmNoPQRsTUVwxyZ"
                className="w-full px-3.5 py-2.5 rounded-xl bg-dark-bg border border-dark-border text-white placeholder-slate-600 focus:outline-none focus:border-sky-400 font-mono text-[11px]"
              />
            </div>

            <div>
              <label className="text-slate-300 font-semibold block mb-1">
                Telegram Bot Username
                <span className="text-slate-500 font-normal ml-1">(@YourBotUsername)</span>
              </label>
              <input
                type="text"
                value={telegramSettings.bot_username}
                onChange={(e) => setTelegramSettings({ ...telegramSettings, bot_username: e.target.value })}
                placeholder="GenzShopAdminBot"
                className="w-full px-3.5 py-2.5 rounded-xl bg-dark-bg border border-dark-border text-white placeholder-slate-600 focus:outline-none focus:border-sky-400 font-mono text-[11px]"
              />
            </div>

            <div>
              <label className="text-slate-300 font-semibold block mb-1">
                Admin Chat ID
                <span className="text-slate-500 font-normal ml-1">(Receives OTPs & order alerts)</span>
              </label>
              <input
                type="text"
                value={telegramSettings.admin_chat_id}
                onChange={(e) => setTelegramSettings({ ...telegramSettings, admin_chat_id: e.target.value })}
                placeholder="e.g. 583920194 or -100123456789"
                className="w-full px-3.5 py-2.5 rounded-xl bg-dark-bg border border-dark-border text-white placeholder-slate-600 focus:outline-none focus:border-sky-400 font-mono text-[11px]"
              />
            </div>

            <div>
              <label className="text-slate-300 font-semibold block mb-1">
                Authorized Admin Usernames
                <span className="text-slate-500 font-normal ml-1">(Comma-separated)</span>
              </label>
              <input
                type="text"
                value={telegramSettings.admin_usernames}
                onChange={(e) => setTelegramSettings({ ...telegramSettings, admin_usernames: e.target.value })}
                placeholder="admin, rosv2, ceo_username"
                className="w-full px-3.5 py-2.5 rounded-xl bg-dark-bg border border-dark-border text-white placeholder-slate-600 focus:outline-none focus:border-sky-400 font-mono text-[11px]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs pt-2">
            <label className="p-3.5 rounded-2xl bg-dark-bg/80 border border-sky-500/20 flex items-center justify-between cursor-pointer hover:border-sky-500/40 transition-colors">
              <div className="flex items-center gap-2.5">
                <ShieldCheck className="w-4 h-4 text-sky-400" />
                <div>
                  <div className="font-bold text-white">Allow Telegram Admin Login</div>
                  <div className="text-[11px] text-slate-400">Permit authorized admins to sign in via Telegram</div>
                </div>
              </div>
              <input
                type="checkbox"
                checked={telegramSettings.login_enabled}
                onChange={(e) => setTelegramSettings({ ...telegramSettings, login_enabled: e.target.checked })}
                className="accent-sky-500 w-4 h-4 cursor-pointer"
              />
            </label>

            <label className="p-3.5 rounded-2xl bg-dark-bg/80 border border-sky-500/20 flex items-center justify-between cursor-pointer hover:border-sky-500/40 transition-colors">
              <div className="flex items-center gap-2.5">
                <Bell className="w-4 h-4 text-sky-400" />
                <div>
                  <div className="font-bold text-white">Instant Telegram Alerts</div>
                  <div className="text-[11px] text-slate-400">Send alerts for new orders & security events</div>
                </div>
              </div>
              <input
                type="checkbox"
                checked={telegramSettings.notifications_enabled}
                onChange={(e) => setTelegramSettings({ ...telegramSettings, notifications_enabled: e.target.checked })}
                className="accent-sky-500 w-4 h-4 cursor-pointer"
              />
            </label>
          </div>
        </div>

        {/* Brand Images & Media Assets */}
        <div className="glass-card p-6 sm:p-8 rounded-3xl border border-dark-border space-y-6">
          <h3 className="text-sm font-bold text-white border-b border-dark-border/80 pb-2 flex items-center gap-2">
            <ImageIcon className="w-4 h-4 text-cyan-400" />
            <span>Storefront Branding & Images</span>
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <ImageUploadField
              label="Store Logo Image"
              value={siteSettings.logo_url}
              onChange={(val) => setSiteSettings({ ...siteSettings, logo_url: val })}
              placeholder="/assets/genz-logo.png"
              presetOptions={[
                { label: 'GZ 3D Logo', src: '/assets/genz-logo.png' }
              ]}
            />

            <ImageUploadField
              label="Payment / KHQR Badge"
              value={siteSettings.payment_badge_url}
              onChange={(val) => setSiteSettings({ ...siteSettings, payment_badge_url: val })}
              placeholder="/assets/aba-khqr-badge.png"
              presetOptions={[
                { label: 'ABA & KHQR Badge', src: '/assets/aba-khqr-badge.png' },
                { label: 'ABA PayWay Badge', src: '/assets/aba-payway.png' }
              ]}
            />
          </div>

          <ImageUploadField
            label="Default Hero Banner"
            value={siteSettings.hero_banner_url}
            onChange={(val) => setSiteSettings({ ...siteSettings, hero_banner_url: val })}
            placeholder="/assets/genztopup-hero.jpg"
            presetOptions={[
              { label: 'GenZ Hero', src: '/assets/genztopup-hero.jpg' },
              { label: 'Anime Hero', src: '/assets/genztopup-hero-anime.jpg' },
              { label: 'KHQR Banner', src: '/assets/genztopup-khqr-banner.jpg' },
              { label: 'FF Details Banner', src: '/assets/ff-details-banner.jpg' }
            ]}
          />
        </div>

        {/* Brand Information */}
        <div className="glass-card p-6 sm:p-8 rounded-3xl border border-dark-border space-y-6">
          <h3 className="text-sm font-bold text-white border-b border-dark-border/80 pb-2">
            Branding & Support Info
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div>
              <label className="text-slate-300 font-semibold block mb-1">Store Brand Name</label>
              <input
                type="text"
                value={siteSettings.site_name}
                onChange={(e) => setSiteSettings({ ...siteSettings, site_name: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl bg-dark-bg border border-dark-border text-white focus:outline-none focus:border-cyan-400"
              />
            </div>

            <div>
              <label className="text-slate-300 font-semibold block mb-1">Support Email</label>
              <input
                type="email"
                value={siteSettings.support_email}
                onChange={(e) => setSiteSettings({ ...siteSettings, support_email: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl bg-dark-bg border border-dark-border text-white focus:outline-none focus:border-cyan-400"
              />
            </div>

            <div>
              <label className="text-slate-300 font-semibold block mb-1">Telegram Support Link</label>
              <input
                type="text"
                value={siteSettings.telegram_link}
                onChange={(e) => setSiteSettings({ ...siteSettings, telegram_link: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl bg-dark-bg border border-dark-border text-white focus:outline-none focus:border-cyan-400"
              />
            </div>

            <div>
              <label className="text-slate-300 font-semibold block mb-1">Facebook Page Link</label>
              <input
                type="text"
                value={siteSettings.facebook_link}
                onChange={(e) => setSiteSettings({ ...siteSettings, facebook_link: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl bg-dark-bg border border-dark-border text-white focus:outline-none focus:border-cyan-400"
              />
            </div>
          </div>
        </div>

        {/* Feature Switches & Gateway Toggles */}
        <div className="glass-card p-6 sm:p-8 rounded-3xl border border-dark-border space-y-6">
          <h3 className="text-sm font-bold text-white border-b border-dark-border/80 pb-2">
            Payment Gateways & System Automation
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            <label className="col-span-full flex items-center justify-between gap-4 rounded-xl border border-dark-border bg-dark-bg p-4 cursor-pointer">
              <span>
                <span className="font-bold text-white"><AbaKhqrLabel /> · {siteSettings.khqr_enabled ? 'Open' : 'Closed'}</span>
                <span className="mt-1 block text-slate-400">Turn off to pause new KHQR orders and wallet deposits. Existing payments can still be verified. Save settings to apply.</span>
              </span>
              <input type="checkbox" role="switch" aria-label="Enable KHQR payments"
                className="h-5 w-5 shrink-0 accent-cyan-400" checked={siteSettings.khqr_enabled}
                disabled={loading || loadFailed || saving}
                onChange={e => setSiteSettings({ ...siteSettings, khqr_enabled: e.target.checked })} />
            </label>

            <label className="p-3 rounded-xl bg-dark-bg border border-dark-border flex items-center justify-between cursor-pointer">
              <span className="font-semibold text-white">Auto-Delivery Engine</span>
              <input
                type="checkbox"
                checked={siteSettings.auto_delivery_enabled}
                onChange={(e) => setSiteSettings({ ...siteSettings, auto_delivery_enabled: e.target.checked })}
              />
            </label>

            <label className="p-3 rounded-xl bg-dark-bg border border-dark-border flex items-center justify-between cursor-pointer">
              <span className="font-semibold text-white">Maintenance Mode</span>
              <input
                type="checkbox"
                checked={siteSettings.maintenance_mode}
                onChange={(e) => setSiteSettings({ ...siteSettings, maintenance_mode: e.target.checked })}
              />
            </label>
          </div>
        </div>

        <button
          type="submit"
          disabled={saving || loading || loadFailed}
          className="px-6 py-3 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-xs uppercase tracking-wider flex items-center gap-2 shadow-md shadow-cyan-500/20 cursor-pointer disabled:opacity-50"
        >
          <Save className="w-4 h-4" />
          <span>{saving ? 'Saving Settings...' : 'Save All Settings'}</span>
        </button>

      </form>

    </div>
  );
};
