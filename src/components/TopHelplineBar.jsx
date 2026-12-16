import React from 'react';
import { useApp } from '../context/AppContext';
import { PhoneCall, MapPin } from 'lucide-react';

export const TopHelplineBar = () => {
  const { lang } = useApp();

  return (
    <div className="bg-slate-900 dark:bg-slate-950 text-slate-200 border-b border-slate-800 text-[11px] sm:text-xs py-1.5 px-3 sm:px-6">
      <div className="max-w-7xl mx-auto flex items-center justify-between gap-2">
        {/* Left: Main Admin / Coordination Location */}
        <div className="flex items-center gap-1.5 min-w-0 truncate">
          <MapPin className="w-3.5 h-3.5 text-rose-500 flex-shrink-0" />
          <span className="truncate font-medium text-slate-300">
            {lang === 'bn'
              ? 'প্রধান সমন্বয় কেন্দ্র: সাভার থানা স্ট্যান্ড, ঢাকা'
              : 'Head Hub: Savar Thana Stand, Dhaka'}
          </span>
        </div>

        {/* Right: Main Coordinator Direct Number */}
        <a
          href="tel:01836104687"
          className="inline-flex items-center gap-1.5 bg-rose-600/20 hover:bg-rose-600/30 text-rose-300 hover:text-white border border-rose-500/30 px-2.5 py-0.5 rounded-full font-bold transition-colors flex-shrink-0"
        >
          <PhoneCall className="w-3 h-3 text-rose-400" />
          <span>{lang === 'bn' ? 'হটলাইন: 01836104687' : 'Hotline: 01836104687'}</span>
        </a>
      </div>
    </div>
  );
};
