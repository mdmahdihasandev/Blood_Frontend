import React from 'react';
import { useApp } from '../context/AppContext';
import {
  Search,
  Megaphone,
  HeartHandshake,
  ShieldCheck,
  Zap,
  Clock,
  BadgeCheck
} from 'lucide-react';

const STEPS = [
  {
    icon: Search,
    accent: 'from-rose-500 to-red-600',
    glow: 'bg-rose-500/15',
    bn: {
      title: 'রক্তদাতা খুঁজুন',
      desc: 'রক্তের গ্রুপ, জেলা বা উপজেলা নির্বাচন করে আপনার আশেপাশের রক্তদাতা খুঁজে নিন—মাত্র কয়েক সেকেন্ডে।'
    },
    en: {
      title: 'Find a Donor',
      desc: 'Pick the blood group, district or upazila to instantly discover verified donors near you.'
    }
  },
  {
    icon: Megaphone,
    accent: 'from-amber-500 to-orange-600',
    glow: 'bg-amber-500/15',
    bn: {
      title: 'যোগাযোগ করুন',
      desc: 'সরাসরি কল, WhatsApp বা ওয়েবসাইটের SMS দিয়ে যোগাযোগ করুন। প্রয়োজনে বোর্ডে আপনার রক্তের অনুরোধ পোস্ট করুন।'
    },
    en: {
      title: 'Reach Out',
      desc: 'Connect instantly by call, WhatsApp or the in-app SMS. Or post your blood need on the live board.'
    }
  },
  {
    icon: HeartHandshake,
    accent: 'from-emerald-500 to-teal-600',
    glow: 'bg-emerald-500/15',
    bn: {
      title: 'রক্ত দিন, জীবন বাঁচান',
      desc: 'দাতা ও রোগী একসাথে যুক্ত হয়ে স্বেচ্ছায় রক্তদান নিশ্চিত করুন—কোনো অর্থ লেনদেন ছাড়াই।'
    },
    en: {
      title: 'Donate & Save a Life',
      desc: 'Bring donor and patient together for a voluntary donation—always free, never for money.'
    }
  }
];

const TRUST = [
  { icon: ShieldCheck, bn: 'যাচাইকৃত দাতা', en: 'Verified Donors' },
  { icon: Zap, bn: 'তাৎক্ষণিক অ্যালার্ট', en: 'Instant Alerts' },
  { icon: Clock, bn: '২৪/৭ জরুরি সাপোর্ট', en: '24/7 Support' },
  { icon: BadgeCheck, bn: '১০০% বিনামূল্যে', en: '100% Free' }
];

export const HowItWorks = () => {
  const { lang } = useApp();
  const isBn = lang === 'bn';

  return (
    <section id="how-it-works" className="py-12 sm:py-16 bg-slate-50 dark:bg-slate-950 border-b border-slate-200/70 dark:border-slate-800 transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Heading */}
        <div className="text-center max-w-2xl mx-auto mb-10 sm:mb-12">
          <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-rose-100/90 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-800/80 text-rose-700 dark:text-rose-300 text-xs font-bold mb-3">
            <HeartHandshake className="w-3.5 h-3.5" />
            {isBn ? 'মাত্র ৩ ধাপে' : 'Just 3 Steps'}
          </span>
          <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
            {isBn ? 'রক্তসেতু কীভাবে কাজ করে?' : 'How RoktoSetu Works'}
          </h2>
          <p className="mt-2.5 text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
            {isBn
              ? 'রক্ত খোঁজা ও রক্তদান কখনো ছিল না এত সহজ। নিচের তিনটি সহজ ধাপ অনুসরণ করুন।'
              : 'Finding and donating blood has never been simpler. Follow these three easy steps.'}
          </p>
        </div>

        {/* Steps */}
        <div className="relative grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8">
          {/* Connecting guide line (desktop) */}
          <div className="hidden md:block absolute top-11 left-[16.66%] right-[16.66%] h-px bg-gradient-to-r from-rose-300/70 via-amber-300/70 to-emerald-300/70 dark:from-rose-800/60 dark:via-amber-800/60 dark:to-emerald-800/60" aria-hidden="true" />

          {STEPS.map((step, idx) => {
            const Icon = step.icon;
            const copy = isBn ? step.bn : step.en;
            return (
              <div
                key={idx}
                className="relative group rounded-2xl bg-white/80 dark:bg-slate-900/70 backdrop-blur-sm border border-slate-200/90 dark:border-slate-800 p-6 shadow-sm hover:shadow-lg hover:-translate-y-1 transition-all duration-300"
              >
                {/* Step number badge */}
                <div className="flex items-center justify-between mb-5">
                  <div className={`relative w-14 h-14 rounded-2xl bg-gradient-to-br ${step.accent} flex items-center justify-center text-white shadow-md`}>
                    <span className={`absolute inset-0 rounded-2xl blur-md opacity-70 -z-10 ${step.glow}`} aria-hidden="true" />
                    <Icon className="w-7 h-7" />
                  </div>
                  <span className="text-4xl sm:text-5xl font-black text-slate-100 dark:text-slate-800 select-none leading-none tabular-nums">
                    {idx + 1}
                  </span>
                </div>

                <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                  {copy.title}
                </h3>
                <p className="mt-2 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  {copy.desc}
                </p>
              </div>
            );
          })}
        </div>

        {/* Trust strip */}
        <div className="mt-10 sm:mt-12 grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4">
          {TRUST.map((item, idx) => {
            const Icon = item.icon;
            return (
              <div
                key={idx}
                className="flex items-center justify-center gap-2 px-3 py-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 text-center"
              >
                <Icon className="w-4 h-4 text-rose-600 dark:text-rose-400 flex-shrink-0" />
                <span className="text-xs sm:text-sm font-semibold text-slate-700 dark:text-slate-200">
                  {isBn ? item.bn : item.en}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
