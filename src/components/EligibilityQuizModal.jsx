import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { X, FileQuestion, CheckCircle2, AlertCircle, RotateCcw } from 'lucide-react';

export const EligibilityQuizModal = () => {
  const {
    lang,
    t,
    isQuizModalOpen,
    setIsQuizModalOpen,
    setIsRegisterModalOpen
  } = useApp();

  const [answers, setAnswers] = useState({
    age: null,
    weight: null,
    gap: null,
    health: null
  });

  if (!isQuizModalOpen) return null;

  const isComplete = answers.age !== null && answers.weight !== null && answers.gap !== null && answers.health !== null;
  const isEligible = answers.age === true && answers.weight === true && answers.gap === true && answers.health === true;

  const resetQuiz = () => {
    setAnswers({
      age: null,
      weight: null,
      gap: null,
      health: null
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-slate-900/75 backdrop-blur-sm overflow-y-auto">
      <div className="relative w-full max-w-lg bg-white dark:bg-slate-900 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-800 my-auto overflow-hidden flex flex-col max-h-[92dvh]">
        {/* Header */}
        <div className="px-5 sm:px-6 py-4 sm:py-5 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between bg-slate-50 dark:bg-slate-850 flex-shrink-0">
          <div>
            <h2 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <FileQuestion className="w-5 h-5 text-rose-600 flex-shrink-0" />
              <span>{t('eligibilityTitle')}</span>
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              {t('eligibilitySub')}
            </p>
          </div>
          <button
            onClick={() => setIsQuizModalOpen(false)}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Questions Body */}
        <div className="p-4 sm:p-6 space-y-4 overflow-y-auto min-h-0 flex-1">
          {/* Q1: Age */}
          <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/80 dark:border-slate-700/80 flex items-center justify-between gap-3">
            <span className="text-xs font-semibold text-slate-800 dark:text-slate-200">
              ১. {t('qAge')}
            </span>
            <div className="flex items-center gap-1.5 flex-shrink-0">
              <button
                type="button"
                onClick={() => setAnswers(prev => ({ ...prev, age: true }))}
                className={`px-3 py-1 text-xs font-bold rounded-lg transition-colors ${
                  answers.age === true
                    ? 'bg-emerald-600 text-white'
                    : 'bg-white dark:bg-slate-700 text-slate-700 dark:text-slate-300'
                }`}
              >
                {t('yes')}
              </button>
              <button
                type="button"
                onClick={() => setAnswers(prev => ({ ...prev, age: false }))}
                className={`px-3 py-1 text-xs font-bold rounded-lg transition-colors ${
                  answers.age === false
                    ? 'bg-rose-600 text-white'
                    : 'bg-white dark:bg-slate-700 text-slate-700 dark:text-slate-300'
                }`}
              >
                {t('no')}
              </button>
            </div>
          </div>

          {/* Q2: Weight */}
          <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/80 dark:border-slate-700/80 flex items-center justify-between gap-3">
            <span className="text-xs font-semibold text-slate-800 dark:text-slate-200">
              ২. {t('qWeight')}
            </span>
            <div className="flex items-center gap-1.5 flex-shrink-0">
              <button
                type="button"
                onClick={() => setAnswers(prev => ({ ...prev, weight: true }))}
                className={`px-3 py-1 text-xs font-bold rounded-lg transition-colors ${
                  answers.weight === true
                    ? 'bg-emerald-600 text-white'
                    : 'bg-white dark:bg-slate-700 text-slate-700 dark:text-slate-300'
                }`}
              >
                {t('yes')}
              </button>
              <button
                type="button"
                onClick={() => setAnswers(prev => ({ ...prev, weight: false }))}
                className={`px-3 py-1 text-xs font-bold rounded-lg transition-colors ${
                  answers.weight === false
                    ? 'bg-rose-600 text-white'
                    : 'bg-white dark:bg-slate-700 text-slate-700 dark:text-slate-300'
                }`}
              >
                {t('no')}
              </button>
            </div>
          </div>

          {/* Q3: Gap */}
          <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/80 dark:border-slate-700/80 flex items-center justify-between gap-3">
            <span className="text-xs font-semibold text-slate-800 dark:text-slate-200">
              ৩. {t('qGap')}
            </span>
            <div className="flex items-center gap-1.5 flex-shrink-0">
              <button
                type="button"
                onClick={() => setAnswers(prev => ({ ...prev, gap: true }))}
                className={`px-3 py-1 text-xs font-bold rounded-lg transition-colors ${
                  answers.gap === true
                    ? 'bg-emerald-600 text-white'
                    : 'bg-white dark:bg-slate-700 text-slate-700 dark:text-slate-300'
                }`}
              >
                {t('yes')}
              </button>
              <button
                type="button"
                onClick={() => setAnswers(prev => ({ ...prev, gap: false }))}
                className={`px-3 py-1 text-xs font-bold rounded-lg transition-colors ${
                  answers.gap === false
                    ? 'bg-rose-600 text-white'
                    : 'bg-white dark:bg-slate-700 text-slate-700 dark:text-slate-300'
                }`}
              >
                {t('no')}
              </button>
            </div>
          </div>

          {/* Q4: Health */}
          <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/80 dark:border-slate-700/80 flex items-center justify-between gap-3">
            <span className="text-xs font-semibold text-slate-800 dark:text-slate-200">
              ৪. {t('qHealth')}
            </span>
            <div className="flex items-center gap-1.5 flex-shrink-0">
              <button
                type="button"
                onClick={() => setAnswers(prev => ({ ...prev, health: true }))}
                className={`px-3 py-1 text-xs font-bold rounded-lg transition-colors ${
                  answers.health === true
                    ? 'bg-emerald-600 text-white'
                    : 'bg-white dark:bg-slate-700 text-slate-700 dark:text-slate-300'
                }`}
              >
                {t('yes')}
              </button>
              <button
                type="button"
                onClick={() => setAnswers(prev => ({ ...prev, health: false }))}
                className={`px-3 py-1 text-xs font-bold rounded-lg transition-colors ${
                  answers.health === false
                    ? 'bg-rose-600 text-white'
                    : 'bg-white dark:bg-slate-700 text-slate-700 dark:text-slate-300'
                }`}
              >
                {t('no')}
              </button>
            </div>
          </div>

          {/* Result Card */}
          {isComplete && (
            <div
              className={`p-4 rounded-xl border text-xs ${
                isEligible
                  ? 'bg-emerald-50 dark:bg-emerald-950/30 border-emerald-300 dark:border-emerald-800 text-emerald-900 dark:text-emerald-200'
                  : 'bg-amber-50 dark:bg-amber-950/30 border-amber-300 dark:border-amber-800 text-amber-900 dark:text-amber-200'
              }`}
            >
              <div className="flex items-start gap-2.5">
                {isEligible ? (
                  <CheckCircle2 className="w-5 h-5 text-emerald-600 flex-shrink-0" />
                ) : (
                  <AlertCircle className="w-5 h-5 text-amber-600 flex-shrink-0" />
                )}
                <div>
                  <h4 className="font-bold text-sm">
                    {isEligible ? t('eligibleResult') : t('notEligibleResult')}
                  </h4>
                  <p className="mt-1 leading-relaxed text-[11px] opacity-90">
                    {isEligible
                      ? (lang === 'bn' ? 'আপনি এখনই একজন রক্তদাতা হিসেবে নিবন্ধন করতে পারেন অথবা জরুরী রক্তের আবেদনে সাড়া দিতে পারেন।' : 'You can register as a voluntary donor now!')
                      : (lang === 'bn' ? 'রক্তদাতার ওজন নূন্যতম ৪৫ কেজি, বয়স ১৮-৬০ বছর এবং দুই রক্তদানের মাঝে অন্তত ৩-৪ মাসের ব্যবধান থাকা বাধ্যতামূলক।' : 'Safety guidelines require min 45kg weight and 3 months cooldown between donations.')}
                  </p>

                  {isEligible && (
                    <button
                      onClick={() => {
                        setIsQuizModalOpen(false);
                        setIsRegisterModalOpen(true);
                      }}
                      className="mt-3 px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold rounded-lg text-xs"
                    >
                      {t('becomeDonor')}
                    </button>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Footer */}
          <div className="pt-2 flex items-center justify-between">
            <button
              onClick={resetQuiz}
              className="inline-flex items-center gap-1 text-xs text-slate-500 hover:text-slate-800 dark:hover:text-slate-200"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>{t('checkAgain')}</span>
            </button>

            <button
              onClick={() => setIsQuizModalOpen(false)}
              className="px-4 py-2 text-xs font-semibold bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 rounded-xl"
            >
              {t('close')}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
