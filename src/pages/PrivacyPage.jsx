import React from 'react';

export const PrivacyPage = () => {
  return (
    <div className="max-w-4xl mx-auto my-8 bg-white rounded-2xl px-4 sm:px-6 lg:px-8 py-12 space-y-6 text-xs text-black leading-relaxed">
      <h1 className="text-2xl sm:text-3xl font-black">Privacy Policy</h1>
      <p>Last updated: September 2026</p>

      <section className="space-y-2">
        <h2 className="text-sm font-bold uppercase tracking-wider">1. Information We Collect</h2>
        <p>
          We only collect information necessary to fulfill your digital top-up orders: game Player ID/Zone ID, customer email address for delivery receipts, and optional contact phone numbers.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="text-sm font-bold uppercase tracking-wider">2. How We Protect Your Data</h2>
        <p>
          We enforce end-to-end TLS encryption, secure database role policies, and do not sell, rent, or trade your personal information with third parties.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="text-sm font-bold uppercase tracking-wider">3. Payment Security</h2>
        <p>
          Payment transactions are handed off directly to CutLuy and the National Bank of Cambodia Bakong network via encrypted channels. No credit card numbers or banking secrets are ever saved in our databases.
        </p>
      </section>
    </div>
  );
};
