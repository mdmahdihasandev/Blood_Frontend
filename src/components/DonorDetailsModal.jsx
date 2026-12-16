import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import {
  X,
  Phone,
  MessageCircle,
  MessageSquare,
  ShieldCheck,
  MapPin,
  MessageSquareText,
  Pencil,
  Trash2,
  ToggleRight,
  ToggleLeft
} from 'lucide-react';

export const DonorDetailsModal = () => {
  const {
    lang,
    t,
    currentUser,
    isAdmin,
    selectedDonorForDetails,
    setSelectedDonorForDetails,
    setEditingDonor,
    setIsRegisterModalOpen,
    updateDonor,
    deleteDonor,
    openSmsForDonor,
    showToast
  } = useApp();

  const [confirmDelete, setConfirmDelete] = useState(false);

  if (!selectedDonorForDetails) return null;
  const donor = selectedDonorForDetails;
  const canManage = isAdmin || Boolean(currentUser && donor.userId === currentUser.id);

  const formatWhatsAppUrl = (phone, donorName, bloodGroup) => {
    let cleanPhone = phone.replace(/[^0-9]/g, '');
    if (cleanPhone.startsWith('0')) {
      cleanPhone = '88' + cleanPhone;
    } else if (!cleanPhone.startsWith('880')) {
      cleanPhone = '880' + cleanPhone;
    }

    const message = lang === 'bn'
      ? `আসসালামু আলাইকুম ${donorName}, রক্তসেতু (RoktoSetu) প্ল্যাটফর্ম থেকে আপনার সাথে ${bloodGroup} রক্তের বিশেষ প্রয়োজনে যোগাযোগ করছি।`
      : `Hello ${donorName}, contacting you regarding an urgent ${bloodGroup} blood need via RoktoSetu Blood Network.`;

    return `https://wa.me/${cleanPhone}?text=${encodeURIComponent(message)}`;
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/70 backdrop-blur-sm overflow-y-auto">
      <div className="relative w-full max-w-lg bg-white dark:bg-slate-900 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-800 my-8 overflow-hidden animate-zoom-in">
        {/* Header Banner */}
        <div className="bg-gradient-to-r from-rose-600 to-red-600 p-6 text-white relative">
          <button
            type="button"
            onClick={() => {
              setConfirmDelete(false);
              setSelectedDonorForDetails(null);
            }}
            className="absolute top-4 right-4 p-1.5 rounded-lg text-white/80 hover:text-white hover:bg-white/10"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="flex items-center gap-4">
            {donor.photoUrl ? (
              <div className="relative w-16 h-16 flex-shrink-0">
                <img
                  src={donor.photoUrl}
                  alt={donor.name}
                  className="w-16 h-16 rounded-2xl object-cover border-2 border-white/90 shadow-lg"
                />
                <span className="absolute -bottom-1 -right-1 bg-white text-rose-600 text-xs font-black px-1.5 py-0.5 rounded-md shadow">
                  {donor.bloodGroup}
                </span>
              </div>
            ) : (
              <div className="w-16 h-16 rounded-2xl bg-white text-rose-600 font-black text-2xl flex items-center justify-center shadow-lg flex-shrink-0">
                {donor.bloodGroup}
              </div>
            )}
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className="text-xl font-bold tracking-tight text-white truncate">
                  {donor.name}
                </h2>
                {donor.verificationStatus === 'verified' && (
                  <ShieldCheck className="w-5 h-5 text-blue-200 fill-blue-500 flex-shrink-0" />
                )}
                {donor.memberId && (
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-white/20 text-white">
                    {donor.memberId}
                  </span>
                )}
              </div>
              <p className="text-xs text-rose-100 flex items-center gap-1 mt-0.5">
                <MapPin className="w-3.5 h-3.5 flex-shrink-0" />
                <span>{donor.upazila}, {donor.district}</span>
              </p>
            </div>
          </div>
        </div>

        {/* Profile Content */}
        <div className="p-6 space-y-4">
          {/* Owner / Admin Management Strip */}
          {canManage && (
            <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 flex flex-wrap items-center justify-between gap-2">
              <button
                type="button"
                onClick={async () => {
                  const res = await updateDonor(donor.id, { isAvailable: !donor.isAvailable });
                  if (res.ok) {
                    showToast(
                      !donor.isAvailable
                        ? lang === 'bn'
                          ? 'স্ট্যাটাস "রক্তদানে প্রস্তুত" করা হয়েছে।'
                          : 'Status set to Available.'
                        : lang === 'bn'
                        ? 'স্ট্যাটাস "বিরতিতে" করা হয়েছে।'
                        : 'Status set to Paused.'
                    );
                  }
                }}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-bold transition-colors ${
                  donor.isAvailable
                    ? 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300'
                    : 'bg-amber-100 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300'
                }`}
              >
                {donor.isAvailable ? (
                  <ToggleRight className="w-4 h-4" />
                ) : (
                  <ToggleLeft className="w-4 h-4" />
                )}
                <span>
                  {donor.isAvailable
                    ? lang === 'bn'
                      ? 'প্রস্তুত আছেন'
                      : 'Available'
                    : lang === 'bn'
                    ? 'বিরতিতে আছেন'
                    : 'Paused'}
                </span>
              </button>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    setEditingDonor(donor);
                    setSelectedDonorForDetails(null);
                    setIsRegisterModalOpen(true);
                  }}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-bold bg-indigo-50 dark:bg-indigo-950/50 text-indigo-700 dark:text-indigo-300 hover:bg-indigo-100"
                >
                  <Pencil className="w-3.5 h-3.5" />
                  <span>{lang === 'bn' ? 'এডিট' : 'Edit'}</span>
                </button>

                {confirmDelete ? (
                  <div className="flex items-center gap-1 bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-800 rounded-lg px-2 py-1">
                    <button
                      type="button"
                      onClick={async () => {
                        await deleteDonor(donor.id);
                        setConfirmDelete(false);
                        showToast(lang === 'bn' ? 'ডোনার কার্ড মুছে ফেলা হয়েছে।' : 'Donor profile removed.');
                      }}
                      className="text-xs font-bold text-rose-600 hover:underline"
                    >
                      {lang === 'bn' ? 'নিশ্চিত মুছুন?' : 'Confirm?'}
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmDelete(false)}
                      className="text-xs text-slate-500 px-1"
                    >
                      {lang === 'bn' ? 'না' : 'No'}
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => setConfirmDelete(true)}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-bold bg-rose-50 dark:bg-rose-950/40 text-rose-600 dark:text-rose-400 hover:bg-rose-100"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>{lang === 'bn' ? 'মুছুন' : 'Delete'}</span>
                  </button>
                )}
              </div>
            </div>
          )}

          {/* Key Information Badges */}
          <div className="grid grid-cols-2 gap-3 text-xs">
            <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/60 dark:border-slate-700/60">
              <span className="text-slate-400 block text-[11px]">{t('timesDonated')}</span>
              <span className="text-sm font-bold text-slate-800 dark:text-slate-100">
                {donor.totalDonations} {lang === 'bn' ? 'বার' : 'times'}
              </span>
            </div>

            <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/60 dark:border-slate-700/60">
              <span className="text-slate-400 block text-[11px]">{t('lastDonation')}</span>
              <span className="text-sm font-bold text-slate-800 dark:text-slate-100">
                {donor.lastDonationDate || t('notDonatedYet')}
              </span>
            </div>

            {donor.weightKg && (
              <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/60 dark:border-slate-700/60">
                <span className="text-slate-400 block text-[11px]">{t('weightKg')}</span>
                <span className="text-sm font-bold text-slate-800 dark:text-slate-100">
                  {donor.weightKg} kg
                </span>
              </div>
            )}

            <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/60 dark:border-slate-700/60">
              <span className="text-slate-400 block text-[11px]">{lang === 'bn' ? 'জরুরী সাড়া' : 'Emergency Ready'}</span>
              <span className="text-sm font-bold text-emerald-600 dark:text-emerald-400">
                {donor.isEmergencyReady ? (lang === 'bn' ? '২৪/৭ প্রস্তুত' : '24/7 Ready') : 'Daytime only'}
              </span>
            </div>
          </div>

          {/* Full Address */}
          <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/40 text-xs">
            <span className="text-slate-400 block text-[11px] mb-0.5">{t('fullAddress')}</span>
            <span className="text-slate-800 dark:text-slate-200 font-medium">
              {donor.address}
            </span>
          </div>

          {/* Bio */}
          {donor.bio && (
            <div className="p-3 rounded-xl bg-rose-50/50 dark:bg-rose-950/20 text-xs italic text-slate-700 dark:text-slate-300">
              "{donor.bio}"
            </div>
          )}

          {/* Voluntary Donor Status */}
          <div className="p-3 rounded-xl border border-emerald-200/80 dark:border-emerald-900/40 bg-emerald-50/50 dark:bg-emerald-950/20 text-xs flex items-center justify-between">
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-emerald-600" />
              <div>
                <span className="font-semibold text-emerald-900 dark:text-emerald-200 block">
                  {lang === 'bn' ? 'নিবন্ধিত স্বেচ্ছাসেবী রক্তদাতা' : 'Registered Voluntary Donor'}
                </span>
                <span className="text-[11px] text-slate-500 dark:text-slate-400">
                  {lang === 'bn'
                    ? 'মানবিক ও নিঃস্বার্থভাবে রক্তদানে যুক্ত'
                    : 'Voluntary humanitarian blood donor'}
                </span>
              </div>
            </div>
          </div>

          {/* Contact Direct Buttons */}
          <div className="pt-2 grid grid-cols-2 gap-2">
            <a
              href={`tel:${donor.phone}`}
              className="py-2.5 px-3 bg-rose-600 hover:bg-rose-700 active:bg-rose-800 text-white text-xs sm:text-sm font-semibold rounded-xl flex items-center justify-center gap-1.5 shadow-sm transition-colors min-h-[44px]"
            >
              <Phone className="w-4 h-4 flex-shrink-0" />
              <span>{t('callNow')}</span>
            </a>

            <button
              type="button"
              onClick={() => {
                setSelectedDonorForDetails(null);
                openSmsForDonor(donor);
              }}
              className="py-2.5 px-3 bg-blue-600 hover:bg-blue-700 text-white text-xs sm:text-sm font-semibold rounded-xl flex items-center justify-center gap-1.5 shadow-sm transition-colors min-h-[44px]"
            >
              <MessageSquareText className="w-4 h-4 flex-shrink-0" />
              <span>{t('sendWebsiteSms')}</span>
            </button>

            <a
              href={formatWhatsAppUrl(donor.phone, donor.name, donor.bloodGroup)}
              target="_blank"
              rel="noopener noreferrer"
              className="py-2.5 px-3 bg-emerald-600 hover:bg-emerald-700 text-white text-xs sm:text-sm font-semibold rounded-xl flex items-center justify-center gap-1.5 shadow-sm transition-colors min-h-[44px]"
            >
              <MessageCircle className="w-4 h-4 flex-shrink-0" />
              <span>WhatsApp</span>
            </a>

            <a
              href={`sms:${donor.phone}`}
              className="py-2.5 px-3 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 text-xs sm:text-sm font-semibold rounded-xl flex items-center justify-center gap-1.5 transition-colors min-h-[44px]"
            >
              <MessageSquare className="w-4 h-4 flex-shrink-0" />
              <span>{t('sendSms')}</span>
            </a>
          </div>
        </div>
      </div>
    </div>
  );
};
