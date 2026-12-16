import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { BLOOD_COMPATIBILITY } from '../data/mockData';
import { X, BookOpen, ArrowRight, ArrowLeft, Check, Shield } from 'lucide-react';

export const BloodCompatibilityModal = () => {
  const {
    lang,
    t,
    isCompatModalOpen,
    setIsCompatModalOpen
  } = useApp();

  const [activeGroup, setActiveGroup] = useState('O+');

  if (!isCompatModalOpen) return null;

  const currentInfo = BLOOD_COMPATIBILITY.find(c => c.group === activeGroup) || BLOOD_COMPATIBILITY[0];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-slate-900/75 backdrop-blur-sm overflow-y-auto">
      <div className="relative w-full max-w-2xl bg-white dark:bg-slate-900 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-800 my-auto overflow-hidden flex flex-col max-h-[92dvh]">
        {/* Header */}
        <div className="px-5 sm:px-6 py-4 sm:py-5 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between bg-slate-50 dark:bg-slate-850 flex-shrink-0">
          <div>
            <h2 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <BookOpen className="w-5 h-5 text-rose-600 flex-shrink-0" />
              <span>{t('compatTitle')}</span>
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              {t('compatSub')}
            </p>
          </div>
          <button
            onClick={() => setIsCompatModalOpen(false)}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-4 sm:p-6 space-y-5 overflow-y-auto min-h-0 flex-1">
          {/* Select Blood Group Tabs */}
          <div>
            <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-2">
              {lang === 'bn' ? 'যেকোনো একটি রক্তের গ্রুপ চাপুন:' : 'Click a blood group to see compatibility:'}
            </label>
            <div className="grid grid-cols-4 sm:grid-cols-8 gap-2">
              {BLOOD_COMPATIBILITY.map(item => (
                <button
                  key={item.group}
                  onClick={() => setActiveGroup(item.group)}
                  className={`py-2.5 text-sm font-black rounded-xl transition-all text-center ${
                    activeGroup === item.group
                      ? 'bg-rose-600 text-white shadow-md shadow-rose-600/30 scale-105'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                  }`}
                >
                  {item.group}
                </button>
              ))}
            </div>
          </div>

          {/* Detailed Compatibility Box for Active Group */}
          <div className="p-5 rounded-2xl bg-rose-50/60 dark:bg-rose-950/20 border border-rose-200/80 dark:border-rose-900/40">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-12 h-12 rounded-xl bg-rose-600 text-white font-black text-xl flex items-center justify-center shadow-sm">
                {activeGroup}
              </div>
              <div>
                <h3 className="font-bold text-base text-slate-900 dark:text-white">
                  {lang === 'bn' ? `${activeGroup} রক্তের গ্রুপ নির্দেশিকা` : `${activeGroup} Compatibility Chart`}
                </h3>
                {activeGroup === 'O-' && (
                  <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400">
                    ★ {t('universalDonor')}
                  </span>
                )}
                {activeGroup === 'AB+' && (
                  <span className="text-xs font-bold text-indigo-600 dark:text-indigo-400">
                    ★ {t('universalRecipient')}
                  </span>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Can give to */}
              <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-600 dark:text-emerald-400 mb-2">
                  <ArrowRight className="w-4 h-4" />
                  <span>{t('whoCanGive')}</span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {currentInfo.giveTo.map(g => (
                    <span
                      key={g}
                      className="px-2.5 py-1 text-xs font-black rounded-lg bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800"
                    >
                      {g}
                    </span>
                  ))}
                </div>
              </div>

              {/* Can receive from */}
              <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                <div className="flex items-center gap-1.5 text-xs font-bold text-blue-600 dark:text-blue-400 mb-2">
                  <ArrowLeft className="w-4 h-4" />
                  <span>{t('whoCanReceive')}</span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {currentInfo.receiveFrom.map(g => (
                    <span
                      key={g}
                      className="px-2.5 py-1 text-xs font-black rounded-lg bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800"
                    >
                      {g}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Quick Universal Tips */}
          <div className="text-xs text-slate-500 dark:text-slate-400 space-y-2 bg-slate-50 dark:bg-slate-800/40 p-4 rounded-xl">
            <p>
              • <strong>O নেগেটিভ (O-):</strong> সার্বজনীন রক্তদাতা (Universal Donor)। যে কাউকে রক্ত দিতে পারে, কিন্তু শুধু O- থেকেই রক্ত নিতে পারে।
            </p>
            <p>
              • <strong>AB পজিটিভ (AB+):</strong> সার্বজনীন গ্রহীতা (Universal Recipient)। যেকোনো গ্রুপ থেকে রক্ত নিতে পারে, কিন্তু শুধু AB+ কেই দিতে পারে।
            </p>
            <p>
              • রক্ত পরিসঞ্চালনের পূর্বে অবশ্যই ক্রস-ম্যাচিং ও স্ক্রিনিং টেস্ট (এইচআইভি, হেপাটাইটিস বি ও সি, ম্যালেরিয়া, সিফিলিস) সম্পন্ন করতে হবে।
            </p>
          </div>

          <div className="pt-2 flex justify-end">
            <button
              onClick={() => setIsCompatModalOpen(false)}
              className="px-5 py-2 text-xs font-semibold bg-slate-900 dark:bg-white text-white dark:text-slate-900 rounded-xl"
            >
              {t('close')}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
