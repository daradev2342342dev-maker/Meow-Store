import React from 'react';

export const TermsPage = () => {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-6 text-xs text-slate-300 leading-relaxed">
      <h1 className="text-2xl sm:text-3xl font-black text-white">Terms of Service</h1>
      <p className="text-slate-400">Last updated: September 2026</p>

      <section className="space-y-2">
        <h2 className="text-sm font-bold text-white uppercase tracking-wider text-cyan-400">1. Acceptance of Terms</h2>
        <p>
          By accessing and placing orders on Meow store, you agree to be bound by these Terms of Service. If you do not agree with any part of these terms, please do not use our services.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="text-sm font-bold text-white uppercase tracking-wider text-cyan-400">2. Description of Service</h2>
        <p>
          Meow store operates as an authorized digital reseller providing automated in-game reloads and digital redeem codes. All items are delivered through official publisher channels and API connections.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="text-sm font-bold text-white uppercase tracking-wider text-cyan-400">3. Accurate Account Information</h2>
        <p>
          Users are solely responsible for ensuring that their in-game Player ID, Server ID, or Username is entered accurately. Meow store is not liable for orders delivered to incorrect accounts due to user typo or error.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="text-sm font-bold text-white uppercase tracking-wider text-cyan-400">4. Payments & CutLuy</h2>
        <p>
          We use CutLuy for Bakong KHQR payments. We do not store sensitive payment card details on our servers.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="text-sm font-bold text-white uppercase tracking-wider text-cyan-400">5. Refunds & Cancellations</h2>
        <p>
          Due to the digital nature and instantaneous delivery of game diamonds and vouchers, all completed orders are final and non-refundable once successfully delivered.
        </p>
      </section>
    </div>
  );
};
