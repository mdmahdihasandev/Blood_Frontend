import React from 'react';
import { useApp } from '../context/AppContext';
import { Heart, Phone, MapPin, ShieldCheck, Mail, AlertTriangle } from 'lucide-react';

export const Footer = () => {
  const {
    lang,
    t,
    setIsRequestModalOpen,
    setIsRegisterModalOpen,
    setIsCompatModalOpen,
    setIsQuizModalOpen,
    setIsAmbulanceModalOpen,
    setIsAdminModalOpen
  } = useApp();

  return (
    <footer className="bg-slate-900 text-slate-300 pt-14 pb-8 border-t border-slate-800 transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 pb-12 border-b border-slate-800">
          {/* Col 1: Brand & Mission */}
          <div className="md:col-span-1 space-y-3">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-rose-600 to-red-500 flex items-center justify-center text-white shadow-md">
                <Heart className="w-4 h-4 fill-current" />
              </div>
              <span className="font-extrabold text-lg text-white tracking-tight">
                {lang === 'bn' ? 'রক্তসেতু (RoktoSetu)' : 'RoktoSetu'}
              </span>
            </div>
            <p className="text-xs text-slate-400 leading-relaxed">
              {lang === 'bn'
                ? 'রক্তসেতু (RoktoSetu) হলো সাভার, ঢাকা ও সমগ্র বাংলাদেশে মুমূর্ষু রোগীদের জীবন বাঁচাতে স্বেচ্ছাসেবী রক্তদাতাদের একত্রিত করার একটি উন্মুক্ত ও নির্ভরযোগ্য মানবিক প্ল্যাটফর্ম।'
                : 'RoktoSetu is a free humanitarian voluntary blood donation network connecting patients with verified donors across Savar, Dhaka, and Bangladesh.'}
            </p>
            <div className="pt-2 text-xs text-rose-400 font-semibold flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 flex-shrink-0" />
              <span>{lang === 'bn' ? '১০০% নিঃস্বার্থ ও বিনামূল্যে রক্তদান' : '100% Free & Voluntary'}</span>
            </div>
          </div>

          {/* Col 2: Quick Links */}
          <div className="space-y-3">
            <h4 className="text-sm font-bold text-white uppercase tracking-wider">
              {lang === 'bn' ? 'গুরুত্বপূর্ণ সেবা' : 'Services'}
            </h4>
            <ul className="space-y-2 text-xs">
              <li>
                <a href="#donors-section" className="hover:text-white transition-colors">
                  {t('findDonors')}
                </a>
              </li>
              <li>
                <a href="#requests-section" className="hover:text-white transition-colors">
                  {t('urgentRequests')}
                </a>
              </li>
              <li>
                <button
                  onClick={() => setIsRegisterModalOpen(true)}
                  className="hover:text-white transition-colors text-left"
                >
                  {t('becomeDonor')}
                </button>
              </li>
              <li>
                <button
                  onClick={() => setIsCompatModalOpen(true)}
                  className="hover:text-white transition-colors text-left"
                >
                  {t('compatibility')}
                </button>
              </li>
              <li>
                <button
                  onClick={() => setIsQuizModalOpen(true)}
                  className="hover:text-white transition-colors text-left"
                >
                  {t('eligibilityCheck')}
                </button>
              </li>
              <li>
                <a href="#faq-section" className="hover:text-white transition-colors">
                  {lang === 'bn' ? 'সাধারণ জিজ্ঞাসা' : 'FAQ'}
                </a>
              </li>
            </ul>
          </div>

          {/* Col 3: Emergency & Health */}
          <div className="space-y-3">
            <h4 className="text-sm font-bold text-white uppercase tracking-wider">
              {lang === 'bn' ? 'জরুরী যোগাযোগ' : 'Emergency'}
            </h4>
            <ul className="space-y-2 text-xs">
              <li>
                <button
                  onClick={() => setIsAmbulanceModalOpen(true)}
                  className="hover:text-white transition-colors text-left text-emerald-400 font-medium"
                >
                  {t('emergencyHotlines')}
                </button>
              </li>
              <li>
                <a href="tel:999" className="hover:text-white transition-colors">
                  {lang === 'bn' ? 'জাতীয় কল সেন্টার: ৯৯৯' : 'National Hotline: 999'}
                </a>
              </li>
              <li>
                <a href="tel:16263" className="hover:text-white transition-colors">
                  {lang === 'bn' ? 'স্বাস্থ্য বাতায়ন: ১৬২৬৩' : 'Health Helpline: 16263'}
                </a>
              </li>
              <li>
                <button
                  onClick={() => setIsAdminModalOpen(true)}
                  className="hover:text-white transition-colors text-left text-slate-400"
                >
                  {t('adminPanel')}
                </button>
              </li>
              <li className="pt-2 border-t border-slate-800/80 space-y-1.5">
                <div className="flex items-start gap-1.5 text-slate-300">
                  <MapPin className="w-3.5 h-3.5 text-rose-400 flex-shrink-0 mt-0.5" />
                  <div>
                    <span className="block text-[11px] font-semibold text-white">
                      {lang === 'bn' ? 'প্রধান অ্যাডমিন ও সমন্বয় কেন্দ্র:' : 'Main Admin Location:'}
                    </span>
                    <span className="text-slate-400">
                      {lang === 'bn' ? 'সাভার থানা স্ট্যান্ড, সাভার, ঢাকা' : 'Savar Thana Stand, Savar, Dhaka'}
                    </span>
                  </div>
                </div>
                <a
                  href="tel:01836104687"
                  className="inline-flex items-center gap-1.5 text-rose-400 hover:text-rose-300 font-bold text-xs transition-colors"
                >
                  <Phone className="w-3.5 h-3.5 flex-shrink-0" />
                  <span>{lang === 'bn' ? 'সরাসরি যোগাযোগ: 01836104687' : 'Direct Helpline: 01836104687'}</span>
                </a>
              </li>
            </ul>
          </div>

          {/* Col 4: Important Advisory */}
          <div className="space-y-3">
            <h4 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-1.5 text-amber-400">
              <AlertTriangle className="w-4 h-4" />
              <span>{lang === 'bn' ? 'সতর্কতা ও অনুশাসন' : 'Safety Advisory'}</span>
            </h4>
            <p className="text-xs text-slate-400 leading-relaxed">
              {lang === 'bn'
                ? 'রক্ত কেনাবেচা দণ্ডনীয় অপরাধ। রক্ত পরিসঞ্চালনের পূর্বে রোগীর রক্তের সাথে দাতার রক্তের সঠিক ক্রস-ম্যাচিং ও স্ক্রিনিং টেস্ট নিশ্চিত করুন। কোনো আর্থিক লেনদেনে জড়াবেন না।'
                : 'Commercial sale of blood is strictly prohibited. Always ensure proper cross-matching and mandatory viral screening before transfusion.'}
            </p>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-500 gap-3 text-center sm:text-left">
          <p>© {new Date().getFullYear()} {t('rightsReserved')}</p>
          <p className="text-slate-400 flex items-center justify-center gap-1.5">
            <MapPin className="w-3.5 h-3.5 text-rose-500 flex-shrink-0" />
            <span>
              {lang === 'bn'
                ? 'প্রধান অ্যাডমিন কার্যালয়: সাভার থানা স্ট্যান্ড, সাভার, ঢাকা, বাংলাদেশ'
                : 'Main Admin Location: Savar Thana Stand, Savar, Dhaka, Bangladesh'}
            </span>
          </p>
        </div>
      </div>
    </footer>
  );
};
