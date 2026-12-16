import React, { useMemo } from 'react';
import { useApp } from '../context/AppContext';
import {
  Phone,
  MessageCircle,
  MessageSquare,
  ShieldCheck,
  Clock,
  MapPin,
  Calendar,
  CheckCircle,
  Info,
  UserCheck,
  MessageSquareText,
  PlusCircle,
  Pencil
} from 'lucide-react';

export const DonorDirectory = () => {
  const {
    lang,
    t,
    currentUser,
    isAdmin,
    donors,
    selectedBloodGroup,
    selectedDistrict,
    selectedUpazila,
    searchQuery,
    verifiedOnly,
    setVerifiedOnly,
    availableOnly,
    setAvailableOnly,
    setSelectedDonorForDetails,
    setEditingDonor,
    setIsRegisterModalOpen,
    openSmsForDonor
  } = useApp();

  // Helper to compute cooldown days if recently donated (90 days required between donations)
  const getDonationCooldown = (lastDonationDate) => {
    if (!lastDonationDate) return { isReady: true, daysLeft: 0 };
    const last = new Date(lastDonationDate);
    const now = new Date();
    const diffTime = Math.abs(now.getTime() - last.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffDays >= 90) {
      return { isReady: true, daysLeft: 0 };
    } else {
      return { isReady: false, daysLeft: 90 - diffDays };
    }
  };

  // Filtered Donors list
  const filteredDonors = useMemo(() => {
    return donors.filter(donor => {
      // Blood Group filter
      if (selectedBloodGroup !== 'all' && donor.bloodGroup !== selectedBloodGroup) {
        return false;
      }

      // District filter
      if (selectedDistrict && donor.district.toLowerCase() !== selectedDistrict.toLowerCase()) {
        return false;
      }

      // Upazila filter
      if (selectedUpazila && donor.upazila.toLowerCase() !== selectedUpazila.toLowerCase()) {
        return false;
      }

      // Verified only
      if (verifiedOnly && donor.verificationStatus !== 'verified') {
        return false;
      }

      // Available only
      if (availableOnly) {
        const cooldown = getDonationCooldown(donor.lastDonationDate);
        if (!donor.isAvailable || !cooldown.isReady) {
          return false;
        }
      }

      // Search Query
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase().trim();
        const matchName = donor.name.toLowerCase().includes(q);
        const matchPhone = donor.phone.includes(q);
        const matchAddress = donor.address.toLowerCase().includes(q);
        const matchUpazila = donor.upazila.toLowerCase().includes(q);
        const matchDistrict = donor.district.toLowerCase().includes(q);
        if (!matchName && !matchPhone && !matchAddress && !matchUpazila && !matchDistrict) {
          return false;
        }
      }

      return true;
    });
  }, [donors, selectedBloodGroup, selectedDistrict, selectedUpazila, verifiedOnly, availableOnly, searchQuery]);

  // Clean phone number for WhatsApp Bangladesh format (removes leading 0 if needed or formats to 880...)
  const formatWhatsAppUrl = (phone, donorName, bloodGroup) => {
    let cleanPhone = phone.replace(/[^0-9]/g, '');
    if (cleanPhone.startsWith('0')) {
      cleanPhone = '88' + cleanPhone;
    } else if (!cleanPhone.startsWith('880')) {
      cleanPhone = '880' + cleanPhone;
    }

    const message = lang === 'bn'
      ? `আসসালামু আলাইকুম ${donorName} ভাই/আপু, রক্তসেতু (RoktoSetu) প্ল্যাটফর্ম থেকে আপনার সাথে ${bloodGroup} রক্তের বিশেষ প্রয়োজনে যোগাযোগ করছি। আপনি কি রক্ত দিতে পারবেন?`
      : `Hello ${donorName}, I am contacting you regarding an urgent need for ${bloodGroup} blood via RoktoSetu Blood Network. Are you available to donate?`;

    return `https://wa.me/${cleanPhone}?text=${encodeURIComponent(message)}`;
  };

  return (
    <section id="donors-section" className="py-12 sm:py-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      {/* Directory Section Header & Filter Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-6 border-b border-slate-200 dark:border-slate-800">
        <div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            {t('donorDirectoryHeading')}
          </h2>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            {filteredDonors.length} {t('availableDonorsCount')}
          </p>
        </div>

        {/* Toggle Filters: Available only / Verified only */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setAvailableOnly(!availableOnly)}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg border transition-colors ${
              availableOnly
                ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-300 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300'
                : 'bg-white dark:bg-slate-900 border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-50'
            }`}
          >
            <UserCheck className="w-3.5 h-3.5 text-emerald-600" />
            <span>{t('availableOnly')}</span>
          </button>

          <button
            type="button"
            onClick={() => setVerifiedOnly(!verifiedOnly)}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg border transition-colors ${
              verifiedOnly
                ? 'bg-blue-50 dark:bg-blue-950/40 border-blue-300 dark:border-blue-800 text-blue-700 dark:text-blue-300'
                : 'bg-white dark:bg-slate-900 border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-50'
            }`}
          >
            <ShieldCheck className="w-3.5 h-3.5 text-blue-600" />
            <span>{t('verifiedOnly')}</span>
          </button>
        </div>
      </div>

      {/* Donors Grid */}
      {filteredDonors.length === 0 ? (
        <div className="py-14 px-4 text-center rounded-2xl border border-dashed border-slate-200 dark:border-slate-800 mt-6">
          <div className="w-14 h-14 mx-auto rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-400 mb-3">
            <Info className="w-7 h-7" />
          </div>
          <h3 className="text-base font-bold text-slate-800 dark:text-slate-200">
            {donors.length === 0
              ? lang === 'bn'
                ? 'এখনো কোনো রক্তদাতা তালিকায় নেই'
                : 'No donors registered yet'
              : t('noDonorsFound')}
          </h3>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 max-w-md mx-auto">
            {donors.length === 0
              ? lang === 'bn'
                ? 'স্বেচ্ছাসেবী রক্তদাতা হিসেবে এখনই নিবন্ধন করুন—আপনার এলাকায় জরুরি রক্তের প্রয়োজনে রোগীর স্বজনরা আপনাকে খুঁজে পাবেন।'
                : 'Join as a voluntary blood donor so patients in your district can find you when needed.'
              : lang === 'bn'
              ? 'অনুগ্রহ করে রক্তের গ্রুপ, জেলা বা উপজেলার ফিল্টার পরিবর্তন করে দেখুন অথবা অন্য কি-ওয়ার্ড দিয়ে খুঁজুন।'
              : 'Please broaden your search or choose different districts/blood groups.'}
          </p>
          {donors.length === 0 && (
            <button
              type="button"
              onClick={() => {
                setEditingDonor(null);
                setIsRegisterModalOpen(true);
              }}
              className="mt-4 inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold shadow-xs transition-colors"
            >
              <PlusCircle className="w-4 h-4" />
              <span>{t('becomeDonor')}</span>
            </button>
          )}
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredDonors.map(donor => {
            const cooldown = getDonationCooldown(donor.lastDonationDate);
            const isReady = donor.isAvailable && cooldown.isReady;

            return (
              <div
                key={donor.id}
                className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200/90 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 shadow-sm hover:shadow-md transition-all flex flex-col justify-between overflow-hidden group"
              >
                {/* Card Top Banner / Blood Group Badge */}
                <div className="p-4 sm:p-5 pb-3">
                  <div className="flex flex-col xs:flex-row xs:items-start justify-between gap-3">
                    {/* Blood Group Display / Profile Photo & Name */}
                    <div className="flex items-center gap-3 min-w-0 flex-1">
                      {donor.photoUrl ? (
                        <button
                          type="button"
                          onClick={() => setSelectedDonorForDetails(donor)}
                          className="relative w-12 h-12 sm:w-14 sm:h-14 flex-shrink-0 group/avatar"
                          title={t('viewDetails')}
                        >
                          <img
                            src={donor.photoUrl}
                            alt={donor.name}
                            loading="lazy"
                            decoding="async"
                            className="w-12 h-12 sm:w-14 sm:h-14 rounded-xl object-cover border border-slate-200 dark:border-slate-700 shadow-sm"
                          />
                          <span className="absolute -bottom-1 -right-1 bg-rose-600 text-white text-[10px] font-black px-1.5 py-0.5 rounded-md shadow-sm ring-2 ring-white dark:ring-slate-900 leading-none">
                            {donor.bloodGroup}
                          </span>
                        </button>
                      ) : (
                        <div className="w-12 h-12 sm:w-13 sm:h-13 rounded-xl bg-gradient-to-br from-rose-600 to-red-600 text-white flex items-center justify-center font-black text-lg sm:text-xl shadow-sm tracking-tight flex-shrink-0">
                          {donor.bloodGroup}
                        </div>
                      )}

                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <h3 className="font-bold text-sm sm:text-base text-slate-900 dark:text-white truncate">
                            {donor.name}
                          </h3>
                          {donor.verificationStatus === 'verified' && (
                            <span
                              className="inline-flex items-center text-blue-600 dark:text-blue-400 flex-shrink-0"
                              title={t('documentVerifiedTooltip')}
                            >
                              <ShieldCheck className="w-4 h-4 fill-blue-500 text-white" />
                            </span>
                          )}
                          {donor.memberId && (
                            <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                              {donor.memberId}
                            </span>
                          )}
                        </div>

                        {/* Location */}
                        <div className="flex items-center gap-1 mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                          <MapPin className="w-3.5 h-3.5 text-slate-400 flex-shrink-0" />
                          <span className="truncate">
                            {donor.upazila}, {donor.district}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Availability Dot & Status */}
                    <div className="xs:text-right flex-shrink-0">
                      {isReady ? (
                        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/40 px-2 py-0.5 rounded-md xs:bg-transparent xs:p-0">
                          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                          <span>{t('readyToDonate')}</span>
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/40 px-2 py-0.5 rounded-md xs:bg-transparent xs:p-0">
                          <span className="w-2 h-2 rounded-full bg-amber-500" />
                          <span>{cooldown.daysLeft} {t('readyInDays')}</span>
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Metadata Row (Unboxed anti-slop text styling) */}
                  <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 text-xs text-slate-500 dark:text-slate-400 flex items-center justify-between flex-wrap gap-2">
                    <div className="flex items-center gap-1.5">
                      <Calendar className="w-3.5 h-3.5 text-slate-400 flex-shrink-0" />
                      <span>{t('lastDonation')}</span>
                      <span className="font-semibold text-slate-700 dark:text-slate-300">
                        {donor.lastDonationDate || t('notDonatedYet')}
                      </span>
                    </div>

                    <div className="font-medium text-slate-700 dark:text-slate-300">
                      {donor.totalDonations} {t('timesDonated')}
                    </div>
                  </div>

                  {/* Bio / Special Note */}
                  {donor.bio && (
                    <p className="mt-2.5 text-xs text-slate-600 dark:text-slate-300 line-clamp-2 bg-slate-50 dark:bg-slate-800/40 p-2 rounded-lg italic">
                      "{donor.bio}"
                    </p>
                  )}
                </div>

                {/* Card Action Buttons (Direct Call, Website SMS, WhatsApp, Carrier SMS, Details) */}
                <div className="p-3 bg-slate-50/70 dark:bg-slate-850/60 border-t border-slate-100 dark:border-slate-800 flex items-center gap-1.5">
                  {/* Direct Call Button */}
                  <a
                    href={`tel:${donor.phone}`}
                    className="flex-1 inline-flex items-center justify-center gap-1.5 py-2.5 px-2.5 bg-rose-600 hover:bg-rose-700 active:bg-rose-800 text-white text-xs font-semibold rounded-lg shadow-xs transition-colors min-h-[42px]"
                    title={t('callNow')}
                  >
                    <Phone className="w-3.5 h-3.5 flex-shrink-0" />
                    <span className="truncate">{t('callNow')}</span>
                  </a>

                  {/* In-Website SMS Button */}
                  <button
                    type="button"
                    onClick={() => openSmsForDonor(donor)}
                    className="inline-flex items-center justify-center p-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg shadow-xs transition-colors min-w-[40px] min-h-[42px]"
                    title={t('sendWebsiteSms')}
                    aria-label="Website SMS"
                  >
                    <MessageSquareText className="w-4 h-4" />
                  </button>

                  {/* WhatsApp Direct Chat */}
                  <a
                    href={formatWhatsAppUrl(donor.phone, donor.name, donor.bloodGroup)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center p-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg shadow-xs transition-colors min-w-[40px] min-h-[42px]"
                    title={t('whatsappChat')}
                    aria-label="WhatsApp"
                  >
                    <MessageCircle className="w-4 h-4" />
                  </a>

                  {/* Phone Carrier SMS */}
                  <a
                    href={`sms:${donor.phone}`}
                    className="inline-flex items-center justify-center p-2.5 bg-slate-200 hover:bg-slate-300 dark:bg-slate-700 dark:hover:bg-slate-600 text-slate-700 dark:text-slate-200 rounded-lg transition-colors min-w-[40px] min-h-[42px]"
                    title={t('sendSms')}
                    aria-label="Phone SMS"
                  >
                    <MessageSquare className="w-4 h-4" />
                  </a>

                  {/* View Details Modal Trigger */}
                  {(isAdmin || (currentUser && donor.userId === currentUser.id)) && (
                    <button
                      type="button"
                      onClick={() => {
                        setEditingDonor(donor);
                        setIsRegisterModalOpen(true);
                      }}
                      className="p-2.5 text-indigo-600 hover:text-indigo-700 dark:text-indigo-400 rounded-lg hover:bg-indigo-50 dark:hover:bg-indigo-950/40 transition-colors min-w-[40px] min-h-[42px] flex items-center justify-center"
                      title={lang === 'bn' ? 'প্রোফাইল এডিট' : 'Edit Profile'}
                      aria-label="Edit Donor"
                    >
                      <Pencil className="w-4 h-4" />
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => setSelectedDonorForDetails(donor)}
                    className="p-2.5 text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-100 rounded-lg hover:bg-slate-200/60 dark:hover:bg-slate-700/60 transition-colors min-w-[40px] min-h-[42px] flex items-center justify-center"
                    title={t('viewDetails')}
                    aria-label="Details"
                  >
                    <Info className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
};
