import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import {
  X,
  Heart,
  Phone,
  CheckCircle2,
  MessageSquare,
  MessageCircle,
  Copy,
  Info,
  MessageSquareText
} from 'lucide-react';

const ADMIN_PHONE = '01836104687';

export const PledgeModal = () => {
  const {
    lang,
    t,
    currentUser,
    selectedRequestForPledge,
    setSelectedRequestForPledge,
    pledgeToRequest,
    openSmsForRequest,
    showToast
  } = useApp();

  const [donorName, setDonorName] = useState('');
  const [donorPhone, setDonorPhone] = useState('');
  const [donorBloodGroup, setDonorBloodGroup] = useState('O+');
  const [message, setMessage] = useState('');
  const [isSubmitted, setIsSubmitted] = useState(false);

  // Reset form state whenever a different request is opened or closed
  useEffect(() => {
    if (selectedRequestForPledge) {
      setDonorName(currentUser?.name || '');
      setDonorPhone(currentUser?.phone || '');
      setDonorBloodGroup(currentUser?.bloodGroup || selectedRequestForPledge.bloodGroup);
      setIsSubmitted(false);
    } else {
      setDonorName('');
      setDonorPhone('');
      setMessage('');
      setIsSubmitted(false);
    }
  }, [selectedRequestForPledge, currentUser]);

  if (!selectedRequestForPledge) return null;
  const req = selectedRequestForPledge;

  const formatWaNumber = (phone) => {
    const clean = phone.replace(/[^0-9]/g, '');
    if (clean.startsWith('880')) return clean;
    if (clean.startsWith('0')) return '88' + clean;
    return '880' + clean;
  };

  const composedMessage =
    lang === 'bn'
      ? `আসসালামু আলাইকুম, রক্তসেতু (RoktoSetu) থেকে জানাচ্ছি—আমি ${donorName.trim()} (রক্তের গ্রুপ: ${donorBloodGroup}), মোবাইল: ${donorPhone.trim()}। রোগী ${req.patientName}-এর জন্য (${req.hospitalName}) রক্ত দিতে প্রস্তুত।${message.trim() ? ` সময়: ${message.trim()}` : ''}`
      : `Hello, via RoktoSetu: I am ${donorName.trim()} (${donorBloodGroup}), Phone: ${donorPhone.trim()}. I am ready to donate blood for patient ${req.patientName} at ${req.hospitalName}.${message.trim() ? ` Note: ${message.trim()}` : ''}`;

  const encodedMessage = encodeURIComponent(composedMessage);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!donorName.trim() || !donorPhone.trim()) {
      showToast(lang === 'bn' ? 'অনুগ্রহ করে আপনার নাম ও ফোন নম্বর দিন।' : 'Please enter your name and phone.', 'error');
      return;
    }

    await pledgeToRequest(req.id, {
      donorName: donorName.trim(),
      donorPhone: donorPhone.trim(),
      donorBloodGroup,
      message: message.trim() || undefined
    });

    showToast(t('pledgeSuccess'));
    setIsSubmitted(true);
  };

  const handleCopyMessage = () => {
    navigator.clipboard.writeText(composedMessage);
    showToast(t('copied'));
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-slate-900/75 backdrop-blur-sm overflow-y-auto">
      <div className="relative w-full max-w-md bg-white dark:bg-slate-900 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-800 my-auto overflow-hidden flex flex-col max-h-[92dvh]">
        {/* Header */}
        <div className="px-5 sm:px-6 py-4 sm:py-5 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between bg-rose-50/80 dark:bg-rose-950/30 flex-shrink-0">
          <div className="min-w-0 pr-2">
            <h2 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
              {isSubmitted ? (
                <CheckCircle2 className="w-5 h-5 text-emerald-600 flex-shrink-0" />
              ) : (
                <Heart className="w-5 h-5 text-rose-600 fill-rose-600 flex-shrink-0" />
              )}
              <span>
                {isSubmitted
                  ? lang === 'bn'
                    ? 'সম্মতি সংরক্ষিত হয়েছে!'
                    : 'Pledge Recorded!'
                  : lang === 'bn'
                  ? 'রক্তদানের সম্মতি প্রদান'
                  : 'Pledge to Donate'}
              </span>
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 truncate">
              {req.patientName} ({req.bloodGroup}) — {req.hospitalName}
            </p>
          </div>
          <button
            onClick={() => setSelectedRequestForPledge(null)}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 flex-shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {!isSubmitted ? (
          /* Step 1: Pledge Form */
          <form onSubmit={handleSubmit} className="p-4 sm:p-6 space-y-4 overflow-y-auto min-h-0 flex-1">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                {lang === 'bn' ? 'আপনার নাম' : 'Your Name'} *
              </label>
              <input
                type="text"
                required
                value={donorName}
                onChange={e => setDonorName(e.target.value)}
                placeholder={lang === 'bn' ? 'যেমন: মোহাম্মদ রিফাত' : 'e.g. Tanvir Ahmed'}
                className="w-full px-3.5 py-2.5 text-base sm:text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-rose-500 focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  {lang === 'bn' ? 'মোবাইল নম্বর' : 'Phone Number'} *
                </label>
                <input
                  type="tel"
                  required
                  value={donorPhone}
                  onChange={e => setDonorPhone(e.target.value)}
                  placeholder="01XXXXXXXXX"
                  className="w-full px-3.5 py-2.5 text-base sm:text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-rose-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  {lang === 'bn' ? 'আপনার রক্তের গ্রুপ' : 'Your Blood Group'}
                </label>
                <select
                  value={donorBloodGroup}
                  onChange={e => setDonorBloodGroup(e.target.value)}
                  className="w-full px-3 py-2.5 text-base sm:text-sm font-bold text-rose-600 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-rose-500 focus:outline-none"
                >
                  {['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'].map(bg => (
                    <option key={bg} value={bg}>
                      {bg}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                {lang === 'bn' ? 'সংক্ষিপ্ত বার্তা (কখন হাসপাতালে পৌঁছাতে পারবেন)' : 'Note / Arrival time'}
              </label>
              <input
                type="text"
                value={message}
                onChange={e => setMessage(e.target.value)}
                placeholder={lang === 'bn' ? 'যেমন: আমি ১ ঘণ্টার মধ্যে হাসপাতালে আসছি' : 'e.g. Reaching in 1 hour'}
                className="w-full px-3.5 py-2 text-base sm:text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-rose-500 focus:outline-none"
              />
            </div>

            {/* Clear explanation about where submission & SMS go */}
            <div className="p-3 rounded-xl bg-blue-50/70 dark:bg-blue-950/30 border border-blue-200/80 dark:border-blue-900/50 flex items-start gap-2 text-[11px] text-blue-900 dark:text-blue-200 leading-relaxed">
              <Info className="w-4 h-4 text-blue-600 dark:text-blue-400 flex-shrink-0 mt-0.5" />
              <span>
                {lang === 'bn'
                  ? `ফর্মটি জমা দিলে ওয়েবসাইটে রক্তের আবেদনের নিচে আপনার নাম যুক্ত হবে এবং পরবর্তী ধাপে আপনি ১-ক্লিকে রোগীর স্বজন (${req.contactPhone1}) ও অ্যাডমিন (${ADMIN_PHONE}) এর কাছে সরাসরি SMS বা WhatsApp পাঠাতে পারবেন।`
                  : `Submitting records your pledge on the request card and lets you immediately send a pre-filled SMS or WhatsApp message to the patient's contact (${req.contactPhone1}) and Admin (${ADMIN_PHONE}).`}
              </span>
            </div>

            <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-end gap-2 flex-shrink-0">
              <button
                type="button"
                onClick={() => setSelectedRequestForPledge(null)}
                className="px-4 py-2.5 text-xs sm:text-sm font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl"
              >
                {t('close')}
              </button>
              <button
                type="submit"
                className="px-5 py-2.5 text-xs sm:text-sm font-semibold bg-rose-600 hover:bg-rose-700 active:bg-rose-800 text-white rounded-xl shadow-md shadow-rose-600/20"
              >
                {lang === 'bn' ? 'সম্মতি নিশ্চিত করুন' : 'Confirm Pledge'}
              </button>
            </div>
          </form>
        ) : (
          /* Step 2: Direct SMS / WhatsApp / Call Dispatch Screen */
          <div className="p-4 sm:p-6 space-y-4 overflow-y-auto min-h-0 flex-1">
            <div className="p-3.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800/60 text-xs text-emerald-900 dark:text-emerald-200 leading-relaxed space-y-2">
              <p className="font-bold">
                {lang === 'bn'
                  ? 'আপনার সম্মতি ওয়েবসাইটে যুক্ত হয়েছে এবং রোগীর স্বজনের ওয়েবসাইট SMS ইনবক্সে বার্তা পৌঁছে গেছে!'
                  : 'Saved! Your website SMS has been delivered directly to the requester’s inbox.'}
              </p>
              <button
                type="button"
                onClick={() => {
                  const target = req;
                  setSelectedRequestForPledge(null);
                  openSmsForRequest(target);
                }}
                className="w-full inline-flex items-center justify-center gap-2 py-2 px-3 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-xl shadow-xs transition-colors"
              >
                <MessageSquareText className="w-4 h-4" />
                <span>
                  {lang === 'bn'
                    ? 'ওয়েবসাইট SMS ইনবক্সে সরাসরি কথা বলুন'
                    : 'Open Website SMS Chat'}
                </span>
              </button>
            </div>

            {/* Ready-made SMS Preview */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs font-semibold text-slate-700 dark:text-slate-300">
                <span>{lang === 'bn' ? 'প্রস্তুতকৃত বার্তা (Message Preview):' : 'Prepared Message:'}</span>
                <button
                  type="button"
                  onClick={handleCopyMessage}
                  className="inline-flex items-center gap-1 text-rose-600 hover:underline font-medium"
                >
                  <Copy className="w-3.5 h-3.5" />
                  <span>{lang === 'bn' ? 'কপি করুন' : 'Copy'}</span>
                </button>
              </div>
              <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-xs text-slate-700 dark:text-slate-200 leading-relaxed select-all">
                {composedMessage}
              </div>
            </div>

            {/* Action Buttons: Send to Patient's Attendant */}
            <div className="space-y-2">
              <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                {lang === 'bn' ? `১. রোগীর স্বজনকে পাঠান (${req.contactPhone1})` : `1. Send to Patient Contact (${req.contactPhone1})`}
              </p>
              <div className="grid grid-cols-2 gap-2">
                <a
                  href={`sms:${req.contactPhone1}?body=${encodedMessage}`}
                  className="inline-flex items-center justify-center gap-1.5 py-2.5 px-3 bg-slate-900 hover:bg-slate-800 dark:bg-white dark:hover:bg-slate-100 text-white dark:text-slate-900 text-xs font-bold rounded-xl shadow-xs transition-colors min-h-[42px]"
                >
                  <MessageSquare className="w-4 h-4 text-rose-400 dark:text-rose-600" />
                  <span>{lang === 'bn' ? 'স্বজনকে SMS দিন' : 'SMS Contact'}</span>
                </a>

                <a
                  href={`https://wa.me/${formatWaNumber(req.contactPhone1)}?text=${encodedMessage}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-1.5 py-2.5 px-3 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl shadow-xs transition-colors min-h-[42px]"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>{lang === 'bn' ? 'WhatsApp বার্তা' : 'WhatsApp'}</span>
                </a>
              </div>
            </div>

            {/* Action Buttons: Send to Main Admin (01836104687) */}
            <div className="space-y-2 pt-1">
              <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                {lang === 'bn' ? `২. মেইন অ্যাডমিন / সমন্বয়ককে জানান (${ADMIN_PHONE})` : `2. Notify Main Admin (${ADMIN_PHONE})`}
              </p>
              <div className="grid grid-cols-2 gap-2">
                <a
                  href={`sms:${ADMIN_PHONE}?body=${encodedMessage}`}
                  className="inline-flex items-center justify-center gap-1.5 py-2.5 px-3 bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold rounded-xl shadow-xs transition-colors min-h-[42px]"
                >
                  <MessageSquare className="w-4 h-4" />
                  <span>{lang === 'bn' ? 'অ্যাডমিনকে SMS' : 'SMS Admin'}</span>
                </a>

                <a
                  href={`tel:${req.contactPhone1}`}
                  className="inline-flex items-center justify-center gap-1.5 py-2.5 px-3 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 text-xs font-bold rounded-xl transition-colors min-h-[42px]"
                >
                  <Phone className="w-4 h-4 text-rose-600" />
                  <span>{lang === 'bn' ? 'সরাসরি কল' : 'Direct Call'}</span>
                </a>
              </div>
            </div>

            <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex justify-end">
              <button
                type="button"
                onClick={() => setSelectedRequestForPledge(null)}
                className="px-5 py-2 text-xs sm:text-sm font-semibold text-slate-700 dark:text-slate-200 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 rounded-xl"
              >
                {t('close')}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
