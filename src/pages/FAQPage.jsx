import React, { useState } from 'react';
import { ChevronDown, HelpCircle } from 'lucide-react';

export const FAQPage = () => {
  const [openIdx, setOpenIdx] = useState(null);

  const faqs = [
    {
      cat: 'Ordering & Delivery',
      items: [
        {
          q: 'How long does top-up delivery take?',
          a: 'Our systems are 100% automated. In most cases, diamonds or in-game credits appear in your account within 10 to 60 seconds after payment is confirmed.'
        },
        {
          q: 'Do you need my game login password?',
          a: 'NEVER! MEOW STORE only requires your publicly visible User ID and Zone ID. We will never ask for your game password or 2FA codes.'
        },
        {
          q: 'Where do I find my digital voucher codes after purchase?',
          a: 'If you purchased a voucher product (such as Roblox gift codes), the code is immediately displayed on the Payment Result page with a convenient copy button, and is also saved in your Order Tracking record and sent to your email.'
        }
      ]
    },
    {
      cat: 'Payments & CutLuy',
      items: [
        {
          q: 'How do I pay with ABAKHQR?',
          a: 'Choose ABAKHQR. Scan the code with your banking app or open the checkout link. Check the merchant and amount before confirming.'
        },
        {
          q: 'Can I pay using banks other than ABA?',
          a: 'YES! With NBC Bakong KHQR integration, you can scan the KHQR code using ANY Cambodian banking app (including Acleda, Canadia, Wing, Chip Mong, Sathapana, etc.).'
        },
        {
          q: 'Are there any extra transaction fees?',
          a: 'No. MEOW STORE covers standard payment gateway fees, so the price you see is the exact amount you pay.'
        }
      ]
    },
    {
      cat: 'Troubleshooting & Refunds',
      items: [
        {
          q: 'What should I do if my payment was deducted but my order says pending?',
          a: 'Bank webhook notifications usually resolve within 1-2 minutes. If your order status does not update, visit our Order Tracker or contact support on Telegram (@justmeandmyself_6) with your Order ID.'
        },
        {
          q: 'Can I get a refund if I entered the wrong Player ID?',
          a: 'Because our system reloads games automatically and instantly, credits dispatched to an existing wrong account cannot be reversed by game publishers. Please verify your ID before confirming payment!'
        }
      ]
    }
  ];

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-10">
      <div className="text-center space-y-2">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 text-xs font-bold">
          <HelpCircle className="w-3.5 h-3.5" />
          <span>Knowledge Base</span>
        </div>
        <h1 className="text-3xl font-black text-white">Frequently Asked Questions</h1>
        <p className="text-xs sm:text-sm text-slate-400 max-w-md mx-auto">
          Everything you need to know about game reloads, payment processing, and delivery.
        </p>
      </div>

      <div className="space-y-8">
        {faqs.map((group, gIdx) => (
          <div key={gIdx} className="space-y-3">
            <h2 className="text-sm font-extrabold uppercase tracking-wider text-black">
              {group.cat}
            </h2>
            <div className="space-y-2.5">
              {group.items.map((item, iIdx) => {
                const globalKey = `${gIdx}-${iIdx}`;
                const isOpen = openIdx === globalKey;
                return (
                  <div key={iIdx} className="bg-white/95 rounded-2xl border border-pink-200 shadow-sm overflow-hidden">
                    <button
                      type="button"
                      onClick={() => setOpenIdx(isOpen ? null : globalKey)}
                      className="w-full p-4 sm:p-5 flex items-center justify-between text-left gap-4"
                    >
                      <span className="text-sm font-bold text-black">{item.q}</span>
                      <ChevronDown className={`w-4 h-4 text-black shrink-0 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
                    </button>
                    {isOpen && (
                      <div className="px-5 pb-5 text-xs text-black leading-relaxed border-t border-pink-100 pt-3">
                        {item.a}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
