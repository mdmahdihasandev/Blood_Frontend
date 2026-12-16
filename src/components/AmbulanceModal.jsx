import React, { useState, useMemo } from 'react';
import { useApp } from '../context/AppContext';
import { EMERGENCY_CONTACTS } from '../data/mockData';
import {
  X,
  Ambulance,
  Phone,
  Search,
  MapPin,
  Heart,
  Hospital,
  ShieldAlert,
  Clock,
  Copy,
  Check
} from 'lucide-react';

export const AmbulanceModal = () => {
  const {
    lang,
    t,
    isAmbulanceModalOpen,
    setIsAmbulanceModalOpen
  } = useApp();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedType, setSelectedType] = useState('all');
  const [selectedDistrict, setSelectedDistrict] = useState('all');
  const [copiedId, setCopiedId] = useState(null);

  const handleCopyNumber = (contact) => {
    navigator.clipboard.writeText(contact.number);
    setCopiedId(contact.id);
    setTimeout(() => {
      setCopiedId(null);
    }, 2000);
  };

  // Filtered contacts based on query, type, and district
  const filteredContacts = useMemo(() => {
    return EMERGENCY_CONTACTS.filter(contact => {
      // Type filter
      if (selectedType !== 'all' && contact.type !== selectedType) {
        return false;
      }

      // District filter
      if (selectedDistrict !== 'all') {
        if (contact.district.toLowerCase() !== selectedDistrict.toLowerCase() && contact.district !== 'National') {
          return false;
        }
      }

      // Search Query
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase().trim();
        const matchNameBn = contact.nameBn.toLowerCase().includes(q);
        const matchNameEn = contact.nameEn.toLowerCase().includes(q);
        const matchNumber = contact.number.includes(q);
        const matchDistrict = contact.district.toLowerCase().includes(q);
        const matchUpazila = contact.upazila ? contact.upazila.toLowerCase().includes(q) : false;
        const matchNote = contact.noteBn.toLowerCase().includes(q) || (contact.noteEn ? contact.noteEn.toLowerCase().includes(q) : false);

        // Common Bengali transliteration aliases
        const matchAliases =
          (q.includes('ঢাকা') && contact.district.toLowerCase() === 'dhaka') ||
          ((q.includes('সাভার') || q.includes('থানা স্ট্যান্ড') || q.includes('savar')) &&
            (contact.upazila?.toLowerCase().includes('savar') || contact.nameBn.includes('সাভার') || contact.noteBn.includes('সাভার'))) ||
          (q.includes('চাঁদপুর') && contact.district.toLowerCase() === 'chandpur') ||
          (q.includes('কুমিল্লা') && contact.district.toLowerCase() === 'cumilla') ||
          (q.includes('চট্টগ্রাম') && contact.district.toLowerCase() === 'chattogram') ||
          (q.includes('সিলেট') && contact.district.toLowerCase() === 'sylhet') ||
          (q.includes('রাজশাহী') && contact.district.toLowerCase() === 'rajshahi') ||
          (q.includes('খুলনা') && contact.district.toLowerCase() === 'khulna') ||
          (q.includes('বরিশাল') && contact.district.toLowerCase() === 'barishal') ||
          (q.includes('রংপুর') && contact.district.toLowerCase() === 'rangpur') ||
          (q.includes('ময়মনসিংহ') && contact.district.toLowerCase() === 'mymensingh') ||
          (q.includes('নোয়াখালী') && contact.district.toLowerCase() === 'noakhali') ||
          (q.includes('ফেনী') && contact.district.toLowerCase() === 'feni') ||
          (q.includes('লক্ষ্মীপুর') && contact.district.toLowerCase() === 'laxmipur') ||
          (q.includes('ব্রাহ্মণবাড়িয়া') && contact.district.toLowerCase() === 'brahmanbaria');

        if (!matchNameBn && !matchNameEn && !matchNumber && !matchDistrict && !matchUpazila && !matchNote && !matchAliases) {
          return false;
        }
      }

      return true;
    });
  }, [searchQuery, selectedType, selectedDistrict]);

  if (!isAmbulanceModalOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/75 backdrop-blur-sm overflow-y-auto">
      <div className="relative w-full max-w-3xl bg-white dark:bg-slate-900 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-800 my-6 sm:my-8 overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="px-6 py-5 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between bg-gradient-to-r from-emerald-600 to-teal-600 text-white flex-shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-white/20 backdrop-blur-md flex items-center justify-center text-white flex-shrink-0">
              <Ambulance className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-lg sm:text-xl font-bold leading-tight flex items-center gap-2">
                <span>{lang === 'bn' ? 'জরুরী অ্যাম্বুলেন্স ও ব্লাড ব্যাংক ডিরেক্টরি' : 'Emergency Ambulance & Blood Directory'}</span>
              </h2>
              <p className="text-xs text-emerald-100 mt-0.5 font-normal">
                {lang === 'bn' ? 'ঢাকা ও সমগ্র বাংলাদেশের সার্বক্ষণিক হটলাইন ও জরুরী যোগাযোগ নম্বর' : '24/7 emergency hotlines & medical ambulance transport across Dhaka and Bangladesh'}
              </p>
            </div>
          </div>
          <button
            onClick={() => setIsAmbulanceModalOpen(false)}
            className="p-1.5 rounded-lg text-white/80 hover:text-white hover:bg-white/10 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Search & Filter Controls Bar */}
        <div className="p-3.5 sm:p-5 bg-slate-50 dark:bg-slate-850 border-b border-slate-200 dark:border-slate-800 space-y-3 flex-shrink-0">
          {/* Main Search Input */}
          <div className="relative">
            <Search className="w-5 h-5 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              autoFocus
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              placeholder={lang === 'bn' ? 'এলাকা, জেলা বা হাসপাতালের নাম লিখুন (যেমন: ঢাকা, ধানমন্ডি, মিরপুর, 999)...' : 'Search area, district, hospital or hotline (e.g. Dhaka, Dhanmondi, Mirpur, 999)...'}
              className="w-full pl-11 pr-10 py-2.5 sm:py-3 text-base sm:text-sm bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500 shadow-xs"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 text-xs"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          {/* Filter Pills / Tabs */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 pt-1">
            {/* Category tabs */}
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1 max-w-full scrollbar-none">
              <button
                onClick={() => setSelectedType('all')}
                className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap min-h-[36px] flex items-center ${
                  selectedType === 'all'
                    ? 'bg-emerald-600 text-white shadow-xs'
                    : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:bg-slate-100'
                }`}
              >
                {lang === 'bn' ? 'সকল সেবা' : 'All'}
              </button>
              <button
                onClick={() => setSelectedType('ambulance')}
                className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors flex items-center gap-1.5 whitespace-nowrap min-h-[36px] ${
                  selectedType === 'ambulance'
                    ? 'bg-emerald-600 text-white shadow-xs'
                    : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:bg-slate-100'
                }`}
              >
                <Ambulance className="w-3.5 h-3.5 flex-shrink-0" />
                <span>{lang === 'bn' ? 'অ্যাম্বুলেন্স' : 'Ambulance'}</span>
              </button>
              <button
                onClick={() => setSelectedType('blood_bank')}
                className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors flex items-center gap-1.5 whitespace-nowrap min-h-[36px] ${
                  selectedType === 'blood_bank'
                    ? 'bg-rose-600 text-white shadow-xs'
                    : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:bg-slate-100'
                }`}
              >
                <Heart className="w-3.5 h-3.5 text-rose-500 fill-current flex-shrink-0" />
                <span>{lang === 'bn' ? 'ব্লাড ব্যাংক' : 'Blood Bank'}</span>
              </button>
              <button
                onClick={() => setSelectedType('hotline')}
                className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors flex items-center gap-1.5 whitespace-nowrap min-h-[36px] ${
                  selectedType === 'hotline'
                    ? 'bg-amber-600 text-white shadow-xs'
                    : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:bg-slate-100'
                }`}
              >
                <ShieldAlert className="w-3.5 h-3.5 text-amber-500 flex-shrink-0" />
                <span>{lang === 'bn' ? 'জরুরি হটলাইন' : 'Hotlines'}</span>
              </button>
              <button
                onClick={() => setSelectedType('hospital')}
                className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors flex items-center gap-1.5 whitespace-nowrap min-h-[36px] ${
                  selectedType === 'hospital'
                    ? 'bg-indigo-600 text-white shadow-xs'
                    : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:bg-slate-100'
                }`}
              >
                <Hospital className="w-3.5 h-3.5 text-indigo-500 flex-shrink-0" />
                <span>{lang === 'bn' ? 'হাসপাতাল' : 'Hospitals'}</span>
              </button>
            </div>

            {/* District dropdown */}
            <div className="flex items-center gap-1.5 flex-shrink-0">
              <MapPin className="w-3.5 h-3.5 text-slate-400 flex-shrink-0" />
              <select
                value={selectedDistrict}
                onChange={e => setSelectedDistrict(e.target.value)}
                className="w-full sm:w-auto py-1.5 px-2.5 text-base sm:text-xs bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-700 dark:text-slate-200 focus:outline-none focus:ring-1 focus:ring-emerald-500 font-medium"
              >
                <option value="all">{lang === 'bn' ? 'সকল জেলা' : 'All Districts'}</option>
                <option value="Dhaka">{lang === 'bn' ? 'ঢাকা' : 'Dhaka'}</option>
                <option value="Chandpur">{lang === 'bn' ? 'চাঁদপুর' : 'Chandpur'}</option>
                <option value="Chattogram">{lang === 'bn' ? 'চট্টগ্রাম' : 'Chattogram'}</option>
                <option value="Cumilla">{lang === 'bn' ? 'কুমিল্লা' : 'Cumilla'}</option>
                <option value="Sylhet">{lang === 'bn' ? 'সিলেট' : 'Sylhet'}</option>
                <option value="Rajshahi">{lang === 'bn' ? 'রাজশাহী' : 'Rajshahi'}</option>
                <option value="Khulna">{lang === 'bn' ? 'খুলনা' : 'Khulna'}</option>
                <option value="Barishal">{lang === 'bn' ? 'বরিশাল' : 'Barishal'}</option>
                <option value="Rangpur">{lang === 'bn' ? 'রংপুর' : 'Rangpur'}</option>
                <option value="Mymensingh">{lang === 'bn' ? 'ময়মনসিংহ' : 'Mymensingh'}</option>
                <option value="Brahmanbaria">{lang === 'bn' ? 'ব্রাহ্মণবাড়িয়া' : 'Brahmanbaria'}</option>
                <option value="Noakhali">{lang === 'bn' ? 'নোয়াখালী' : 'Noakhali'}</option>
                <option value="Feni">{lang === 'bn' ? 'ফেনী' : 'Feni'}</option>
                <option value="Laxmipur">{lang === 'bn' ? 'লক্ষ্মীপুর' : 'Laxmipur'}</option>
              </select>
            </div>
          </div>
        </div>

        {/* Results Counter Sub-bar */}
        <div className="px-6 py-2 bg-slate-100/60 dark:bg-slate-900 border-b border-slate-200/60 dark:border-slate-800 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 flex-shrink-0">
          <span>
            {lang === 'bn'
              ? `${filteredContacts.length}টি জরুরী অ্যাম্বুলেন্স ও ব্লাড ব্যাংক সেবা পাওয়া গেছে`
              : `${filteredContacts.length} emergency contacts found`}
          </span>
          {searchQuery && (
            <span className="text-emerald-600 dark:text-emerald-400 font-medium">
              "{searchQuery}" এর ফলাফল
            </span>
          )}
        </div>

        {/* Contacts Grid / List */}
        <div className="p-4 sm:p-6 space-y-3 overflow-y-auto flex-1">
          {filteredContacts.length === 0 ? (
            <div className="py-12 text-center">
              <div className="w-14 h-14 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-400 mx-auto mb-3">
                <Search className="w-6 h-6" />
              </div>
              <h3 className="font-semibold text-sm text-slate-800 dark:text-slate-200">
                {lang === 'bn' ? 'কোনো নম্বর খুঁজে পাওয়া যায়নি' : 'No contacts found'}
              </h3>
              <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
                {lang === 'bn'
                  ? 'অনুগ্রহ করে জেলা বা উপজেলার বানান ঠিক করে লিখুন অথবা জাতীয় জরুরী সেবা ৯৯৯ এ কল করুন।'
                  : 'Try typing a different area name or call national emergency 999.'}
              </p>
              <div className="mt-4 flex items-center justify-center gap-3">
                <button
                  onClick={() => {
                    setSearchQuery('');
                    setSelectedType('all');
                    setSelectedDistrict('all');
                  }}
                  className="px-3.5 py-1.5 text-xs font-semibold bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 rounded-lg"
                >
                  {lang === 'bn' ? 'ফিল্টার রিসেট করুন' : 'Reset Filters'}
                </button>
                <a
                  href="tel:999"
                  className="px-3.5 py-1.5 text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg inline-flex items-center gap-1.5 shadow-xs"
                >
                  <Phone className="w-3.5 h-3.5" />
                  <span>৯৯৯ কল করুন</span>
                </a>
              </div>
            </div>
          ) : (
            filteredContacts.map(contact => {
              const isAmbulance = contact.type === 'ambulance';
              const isBloodBank = contact.type === 'blood_bank';
              const isHotline = contact.type === 'hotline';

              return (
                <div
                  key={contact.id}
                  className="p-4 rounded-xl border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-850 hover:border-emerald-300 dark:hover:border-emerald-800/80 shadow-xs hover:shadow-sm transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-3.5"
                >
                  {/* Left info */}
                  <div className="flex items-start gap-3 min-w-0">
                    <div
                      className={`w-11 h-11 rounded-xl flex items-center justify-center flex-shrink-0 shadow-xs ${
                        isAmbulance
                          ? 'bg-emerald-100 dark:bg-emerald-950/70 text-emerald-700 dark:text-emerald-300'
                          : isBloodBank
                          ? 'bg-rose-100 dark:bg-rose-950/70 text-rose-700 dark:text-rose-300'
                          : isHotline
                          ? 'bg-amber-100 dark:bg-amber-950/70 text-amber-700 dark:text-amber-300'
                          : 'bg-indigo-100 dark:bg-indigo-950/70 text-indigo-700 dark:text-indigo-300'
                      }`}
                    >
                      {isAmbulance && <Ambulance className="w-5 h-5" />}
                      {isBloodBank && <Heart className="w-5 h-5 fill-current" />}
                      {isHotline && <ShieldAlert className="w-5 h-5" />}
                      {contact.type === 'hospital' && <Hospital className="w-5 h-5" />}
                    </div>

                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <h3 className="font-bold text-sm sm:text-base text-slate-900 dark:text-white leading-tight">
                          {lang === 'bn' ? contact.nameBn : contact.nameEn}
                        </h3>

                        {/* Location Badge */}
                        {contact.district !== 'National' ? (
                          <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-500 dark:text-slate-400 bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded">
                            <MapPin className="w-3 h-3 text-slate-400" />
                            <span>
                              {contact.upazila ? `${contact.upazila}, ` : ''}{contact.district}
                            </span>
                          </span>
                        ) : (
                          <span className="text-[10px] font-bold uppercase tracking-wider bg-emerald-100 dark:bg-emerald-950/80 text-emerald-700 dark:text-emerald-300 px-2 py-0.5 rounded">
                            {lang === 'bn' ? 'সারাদেশ' : 'Nationwide'}
                          </span>
                        )}
                      </div>

                      <p className="text-xs text-slate-600 dark:text-slate-300 mt-1 leading-relaxed">
                        {lang === 'bn' ? contact.noteBn : (contact.noteEn || contact.noteBn)}
                      </p>

                      <div className="flex items-center gap-3 mt-1.5 text-[11px] text-slate-400">
                        <span className="flex items-center gap-1 text-emerald-600 dark:text-emerald-400 font-medium">
                          <Clock className="w-3 h-3" />
                          <span>{contact.availableHours || '২৪ ঘণ্টা'}</span>
                        </span>
                        <span>•</span>
                        <span className="capitalize">{contact.type.replace('_', ' ')}</span>
                      </div>
                    </div>
                  </div>

                  {/* Right Actions: Call & Copy */}
                  <div className="flex items-center gap-2 self-stretch sm:self-center justify-end sm:justify-start flex-shrink-0 pt-2 sm:pt-0 border-t sm:border-t-0 border-slate-100 dark:border-slate-800">
                    <button
                      type="button"
                      onClick={() => handleCopyNumber(contact)}
                      className="p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300 text-xs transition-colors min-h-[42px] min-w-[42px] flex items-center justify-center flex-shrink-0"
                      title={lang === 'bn' ? 'নম্বর কপি করুন' : 'Copy Number'}
                      aria-label="Copy Number"
                    >
                      {copiedId === contact.id ? (
                        <Check className="w-4 h-4 text-emerald-600" />
                      ) : (
                        <Copy className="w-4 h-4" />
                      )}
                    </button>

                    <a
                      href={`tel:${contact.number}`}
                      className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 active:bg-emerald-800 text-white font-bold text-xs sm:text-sm shadow-xs hover:shadow-md transition-all tracking-tight min-h-[42px]"
                    >
                      <Phone className="w-4 h-4 flex-shrink-0" />
                      <span>{contact.number}</span>
                    </a>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Modal Footer */}
        <div className="p-4 bg-slate-50 dark:bg-slate-850 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 flex-shrink-0">
          <div className="flex items-center gap-1.5">
            <ShieldAlert className="w-4 h-4 text-emerald-600" />
            <span>
              {lang === 'bn'
                ? 'জরুরী বিপদে প্রথমে ৯৯৯ অথবা ১৬২৬৩ এ কল করুন'
                : 'For critical emergency, call 999 or 16263 immediately'}
            </span>
          </div>
          <button
            onClick={() => setIsAmbulanceModalOpen(false)}
            className="px-4 py-2 font-semibold bg-slate-200 hover:bg-slate-300 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 rounded-xl transition-colors"
          >
            {t('close')}
          </button>
        </div>
      </div>
    </div>
  );
};
