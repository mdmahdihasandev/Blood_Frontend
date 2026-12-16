import React from 'react';
import { useApp } from '../context/AppContext';
import { BANGLADESH_DISTRICTS } from '../data/bangladeshLocations';
import { Search, MapPin, HeartHandshake, PlusCircle, ShieldCheck, Activity, Users } from 'lucide-react';

const BLOOD_GROUPS = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];

export const HeroSearch = () => {
  const {
    lang,
    t,
    donors,
    requests,
    selectedBloodGroup,
    setSelectedBloodGroup,
    selectedDistrict,
    setSelectedDistrict,
    selectedUpazila,
    setSelectedUpazila,
    searchQuery,
    setSearchQuery,
    setIsRequestModalOpen,
    setIsRegisterModalOpen,
    setEditingRequest,
    setEditingDonor
  } = useApp();

  // Find upazilas based on selected district
  const currentDistrictObj = BANGLADESH_DISTRICTS.find(
    d => d.nameEn === selectedDistrict || d.nameBn === selectedDistrict
  );
  const upazilas = currentDistrictObj ? currentDistrictObj.upazilas : [];

  const verifiedDonorsCount = donors.filter(d => d.verificationStatus === 'verified').length;
  const fulfilledRequestsCount = requests.filter(r => r.status === 'fulfilled' || r.unitsFulfilled > 0).length;

  return (
    <section className="relative overflow-hidden pt-8 pb-12 sm:pt-12 sm:pb-16 bg-gradient-to-b from-rose-50/70 via-white to-slate-50 dark:from-slate-900 dark:via-slate-950 dark:to-slate-950 border-b border-slate-200/60 dark:border-slate-800">
      {/* Subtle background decorative aura */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-7xl h-96 opacity-30 dark:opacity-10 pointer-events-none overflow-hidden">
        <div className="absolute -top-24 left-1/4 w-96 h-96 bg-rose-400 rounded-full blur-3xl" />
        <div className="absolute -top-20 right-1/4 w-80 h-80 bg-red-500 rounded-full blur-3xl" />
      </div>

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Hero Header Text */}
        <div className="text-center max-w-3xl mx-auto mb-8 sm:mb-10">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-rose-100/90 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-800/80 text-rose-700 dark:text-rose-300 text-xs font-bold mb-4 shadow-xs">
            <span className="w-2 h-2 rounded-full bg-rose-600 animate-pulse" />
            <span>{lang === 'bn' ? 'রক্তসেতু • নিরাপদ ও উন্মুক্ত রক্তদান প্ল্যাটফর্ম' : 'RoktoSetu • Voluntary Blood Donation Platform'}</span>
          </div>

          <h1 className="text-3xl sm:text-4xl md:text-5xl font-extrabold tracking-tight text-slate-900 dark:text-white leading-[1.15]">
            {t('heroTitle')}
          </h1>
          <p className="mt-3.5 sm:mt-4 text-base sm:text-lg text-slate-600 dark:text-slate-300 leading-relaxed font-normal">
            {t('heroSubtitle')}
          </p>

          {/* Quick Action Trigger Buttons */}
          <div className="mt-6 flex flex-col sm:flex-row items-center justify-center gap-3 max-w-md sm:max-w-none mx-auto flex-wrap">
            <a
              href="#feed-section"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-slate-900 hover:bg-slate-800 dark:bg-white dark:hover:bg-slate-100 text-white dark:text-slate-900 font-semibold text-sm sm:text-base px-6 py-3 sm:py-2.5 rounded-xl shadow-md transition-all"
            >
              <HeartHandshake className="w-5 h-5 text-rose-500 flex-shrink-0" />
              <span>{lang === 'bn' ? 'রক্ত লাগবে / দিতে চাই পোস্ট করুন' : 'Post Blood Need / Donate Offer'}</span>
            </a>
            <button
              onClick={() => {
                setEditingRequest(null);
                setIsRequestModalOpen(true);
              }}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-rose-600 hover:bg-rose-700 active:bg-rose-800 text-white font-medium text-sm sm:text-base px-6 py-3 sm:py-2.5 rounded-xl shadow-md shadow-rose-600/25 transition-all"
            >
              <HeartHandshake className="w-5 h-5 flex-shrink-0" />
              <span>{t('postBloodRequestBtn')}</span>
            </button>
            <button
              onClick={() => {
                setEditingDonor(null);
                setIsRegisterModalOpen(true);
              }}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-750 text-slate-800 dark:text-slate-100 font-medium text-sm sm:text-base px-6 py-3 sm:py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 shadow-xs transition-all"
            >
              <PlusCircle className="w-5 h-5 text-rose-600 flex-shrink-0" />
              <span>{t('becomeDonor')}</span>
            </button>
          </div>
        </div>

        {/* Search & Filter Box Container */}
        <div className="max-w-4xl mx-auto bg-white dark:bg-slate-900 rounded-2xl shadow-xl shadow-slate-200/50 dark:shadow-none border border-slate-200/80 dark:border-slate-800 p-4 sm:p-6 transition-colors">
          <div className="mb-4">
            <div className="flex items-center justify-between mb-2">
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                {t('selectBloodGroup')}
              </label>
              {selectedBloodGroup !== 'all' && (
                <button
                  type="button"
                  onClick={() => setSelectedBloodGroup('all')}
                  className="text-xs text-rose-600 dark:text-rose-400 hover:underline font-semibold"
                >
                  {lang === 'bn' ? 'সব দেখুন' : 'Show All'}
                </button>
              )}
            </div>
            {/* Blood group button filter tabs */}
            <div className="grid grid-cols-3 xs:grid-cols-5 sm:grid-cols-9 gap-1.5 sm:gap-2">
              <button
                type="button"
                onClick={() => setSelectedBloodGroup('all')}
                className={`py-2.5 sm:py-2 px-1 text-xs sm:text-sm font-bold rounded-lg transition-all text-center min-h-[42px] flex items-center justify-center ${
                  selectedBloodGroup === 'all'
                    ? 'bg-rose-600 text-white shadow-xs'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                }`}
              >
                {t('allGroups')}
              </button>
              {BLOOD_GROUPS.map(group => (
                <button
                  key={group}
                  type="button"
                  onClick={() => setSelectedBloodGroup(group)}
                  className={`py-2.5 sm:py-2 px-1 text-xs sm:text-sm font-bold rounded-lg transition-all text-center min-h-[42px] flex items-center justify-center ${
                    selectedBloodGroup === group
                      ? 'bg-rose-600 text-white shadow-xs scale-[1.02] ring-2 ring-rose-500/20'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                  }`}
                >
                  {group}
                </button>
              ))}
            </div>
          </div>

          {/* District, Upazila & Keyword Row */}
          <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 pt-2">
            {/* District Select */}
            <div className="sm:col-span-4">
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">
                {t('selectDistrict')}
              </label>
              <div className="relative">
                <MapPin className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <select
                  value={selectedDistrict}
                  onChange={e => {
                    setSelectedDistrict(e.target.value);
                    setSelectedUpazila('');
                  }}
                  className="w-full pl-9 pr-8 py-2.5 text-base sm:text-sm bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-rose-500"
                >
                  <option value="">{t('allDistricts')}</option>
                  {BANGLADESH_DISTRICTS.map(d => (
                    <option key={d.nameEn} value={d.nameEn}>
                      {lang === 'bn' ? d.nameBn : d.nameEn}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Upazila Select */}
            <div className="sm:col-span-4">
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">
                {t('selectUpazila')}
              </label>
              <div className="relative">
                <MapPin className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <select
                  value={selectedUpazila}
                  onChange={e => setSelectedUpazila(e.target.value)}
                  disabled={!selectedDistrict || upazilas.length === 0}
                  className="w-full pl-9 pr-8 py-2.5 text-base sm:text-sm bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-rose-500 disabled:opacity-50"
                >
                  <option value="">{t('allUpazilas')}</option>
                  {upazilas.map(u => (
                    <option key={u.nameEn} value={u.nameEn}>
                      {lang === 'bn' ? u.nameBn : u.nameEn}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Search Input */}
            <div className="sm:col-span-4">
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">
                {lang === 'bn' ? 'নাম বা এলাকা দিয়ে অনুসন্ধান' : 'Search by Name or Area'}
              </label>
              <div className="relative">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={e => setSearchQuery(e.target.value)}
                  placeholder={t('searchPlaceholder')}
                  className="w-full pl-9 pr-3 py-2.5 text-base sm:text-sm bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-rose-500"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Clean Typographic Stats Row (Anti-Slop compliant, zero pill enclosures) */}
        <div className="mt-8 sm:mt-10 pt-6 border-t border-slate-200/80 dark:border-slate-800/80 grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6 text-center">
          <div>
            <div className="text-xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
              {donors.length}
            </div>
            <div className="mt-1 text-xs sm:text-sm font-medium text-slate-500 dark:text-slate-400 flex items-center justify-center gap-1.5">
              <Users className="w-4 h-4 text-rose-500 flex-shrink-0" />
              <span>{t('statActiveDonors')}</span>
            </div>
          </div>

          <div>
            <div className="text-xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight text-emerald-600 dark:text-emerald-400">
              {verifiedDonorsCount}
            </div>
            <div className="mt-1 text-xs sm:text-sm font-medium text-slate-500 dark:text-slate-400 flex items-center justify-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-emerald-500 flex-shrink-0" />
              <span>{t('statVerifiedDonors')}</span>
            </div>
          </div>

          <div>
            <div className="text-xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight text-rose-600 dark:text-rose-400">
              {fulfilledRequestsCount}
            </div>
            <div className="mt-1 text-xs sm:text-sm font-medium text-slate-500 dark:text-slate-400 flex items-center justify-center gap-1.5">
              <Activity className="w-4 h-4 text-rose-500 flex-shrink-0" />
              <span>{t('statLivesSaved')}</span>
            </div>
          </div>

          <div>
            <div className="text-xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
              {BANGLADESH_DISTRICTS.length}
            </div>
            <div className="mt-1 text-xs sm:text-sm font-medium text-slate-500 dark:text-slate-400 flex items-center justify-center gap-1.5">
              <MapPin className="w-4 h-4 text-indigo-500 flex-shrink-0" />
              <span>{t('statDistrictsCovered')}</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
