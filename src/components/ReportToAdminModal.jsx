import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import {
  X,
  ShieldAlert,
  Camera,
  Send,
  MessageSquareText,
  PhoneCall,
  Info,
} from 'lucide-react';

const CATEGORIES = [
  { value: 'money_scam', bn: 'টাকা চাওয়া / প্রতারণা', en: 'Asking for money / scam' },
  { value: 'fake_request', bn: 'ভুয়া রক্তের আবেদন', en: 'Fake blood request' },
  { value: 'abusive', bn: 'খারাপ ব্যবহার / হুমকি', en: 'Abusive behaviour / threat' },
  { value: 'spam', bn: 'স্প্যাম বা বিজ্ঞাপন', en: 'Spam or advertisement' },
  { value: 'other', bn: 'অন্য কোনো সমস্যা', en: 'Other problem' },
];

export const ReportToAdminModal = () => {
  const {
    lang,
    reportTarget,
    setReportTarget,
    submitReport,
    showToast,
    openContactAdmin,
  } = useApp();

  const [category, setCategory] = useState('money_scam');
  const [details, setDetails] = useState('');
  const [proofUrl, setProofUrl] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  // Reset the form each time the dialog is opened for a new target.
  useEffect(() => {
    if (reportTarget) {
      setCategory('money_scam');
      setDetails('');
      setProofUrl('');
      setErrorMsg('');
    }
  }, [reportTarget]);

  if (!reportTarget) return null;

  const close = () => setReportTarget(null);

  const handlePhoto = (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setErrorMsg(lang === 'bn' ? 'শুধু ছবি ফাইল আপলোড করা যাবে (JPG/PNG)।' : 'Only image files can be uploaded.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const maxDim = 900;
        let { width, height } = img;
        if (width > height && width > maxDim) {
          height = Math.round((height * maxDim) / width);
          width = maxDim;
        } else if (height >= width && height > maxDim) {
          width = Math.round((width * maxDim) / height);
          height = maxDim;
        }
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        canvas.getContext('2d').drawImage(img, 0, 0, width, height);
        setProofUrl(canvas.toDataURL('image/jpeg', 0.82));
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    if (!details.trim() && !proofUrl) {
      setErrorMsg(
        lang === 'bn'
          ? 'অনুগ্রহ করে সমস্যার বিবরণ লিখুন অথবা একটি প্রমাণের ছবি যুক্ত করুন।'
          : 'Please describe the problem or attach a proof photo.'
      );
      return;
    }
    setSubmitting(true);
    const res = await submitReport({ category: labelFor(category), details: details.trim(), proofUrl: proofUrl || undefined });
    setSubmitting(false);
    if (!res.ok) {
      setErrorMsg(res.error || (lang === 'bn' ? 'রিপোর্ট পাঠানো যায়নি।' : 'Could not send the report.'));
      return;
    }
    showToast(
      lang === 'bn'
        ? 'আপনার রিপোর্ট অ্যাডমিনের কাছে পাঠানো হয়েছে। ধন্যবাদ!'
        : 'Your report has been sent to the admin. Thank you!'
    );
    close();
  };

  function labelFor(value) {
    const found = CATEGORIES.find(c => c.value === value);
    if (!found) return value;
    return lang === 'bn' ? found.bn : found.en;
  }

  const targetLabelText =
    reportTarget.targetLabel ||
    (reportTarget.targetType === 'general'
      ? lang === 'bn'
        ? 'সাধারণ সমস্যা'
        : 'General issue'
      : reportTarget.targetType);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/80 backdrop-blur-sm overflow-y-auto">
      <div className="relative w-full max-w-lg bg-white dark:bg-slate-900 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-800 my-8 overflow-hidden">
        {/* Header */}
        <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between bg-rose-50 dark:bg-rose-950/30">
          <div className="flex items-center gap-2">
            <ShieldAlert className="w-5 h-5 text-rose-600" />
            <div>
              <h3 className="font-bold text-sm text-slate-900 dark:text-white">
                {lang === 'bn' ? 'অ্যাডমিনকে রিপোর্ট করুন' : 'Report to Admin'}
              </h3>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 capitalize">{targetLabelText}</p>
            </div>
          </div>
          <button
            onClick={close}
            className="p-1 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          {/* Safety notice */}
          <div className="flex items-start gap-2 p-3 rounded-xl bg-amber-50 dark:bg-amber-950/25 border border-amber-200 dark:border-amber-900/60">
            <Info className="w-4 h-4 text-amber-600 flex-shrink-0 mt-0.5" />
            <p className="text-[11px] text-slate-700 dark:text-slate-300 leading-relaxed">
              {lang === 'bn'
                ? 'কারো কাছ থেকে টাকা পাঠানোর দাবি, ভুয়া আবেদন বা খারাপ ব্যবহারের শিকার হলে এখানে রিপোর্ট করুন। প্রমাণের ছবি দিলে অ্যাডমিন দ্রুত ব্যবস্থা নিতে পারবেন।'
                : 'If someone demands money, posts fake requests, or misbehaves, report it here. Add a proof photo so the admin can act quickly.'}
            </p>
          </div>

          {errorMsg && (
            <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-xs font-semibold text-rose-700 dark:text-rose-300">
              {errorMsg}
            </div>
          )}

          {/* Category */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
              {lang === 'bn' ? 'সমস্যার ধরন' : 'Type of problem'} *
            </label>
            <select
              value={category}
              onChange={e => setCategory(e.target.value)}
              className="w-full px-3 py-2.5 text-base sm:text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-rose-500 focus:outline-none"
            >
              {CATEGORIES.map(c => (
                <option key={c.value} value={c.value}>
                  {lang === 'bn' ? c.bn : c.en}
                </option>
              ))}
            </select>
          </div>

          {/* Details */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
              {lang === 'bn' ? 'বিস্তারিত লিখুন' : 'Describe in detail'}
            </label>
            <textarea
              rows={4}
              value={details}
              onChange={e => setDetails(e.target.value.slice(0, 1000))}
              placeholder={
                lang === 'bn'
                  ? 'কী হয়েছে, কে করেছে এবং কখন — বিস্তারিত লিখুন...'
                  : 'What happened, who did it, and when — describe in detail...'
              }
              className="w-full px-3 py-2.5 text-base sm:text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-rose-500 focus:outline-none resize-none"
            />
          </div>

          {/* Proof photo */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
              {lang === 'bn' ? 'প্রমাণের ছবি (স্ক্রিনশট/চ্যাট/ছবি)' : 'Proof photo (screenshot / chat / photo)'}
            </label>
            {proofUrl ? (
              <div className="flex items-center gap-3">
                <img
                  src={proofUrl}
                  alt="proof"
                  className="w-16 h-16 rounded-xl object-cover border border-slate-200 dark:border-slate-700"
                />
                <button
                  type="button"
                  onClick={() => setProofUrl('')}
                  className="text-xs font-semibold text-rose-600 hover:underline"
                >
                  {lang === 'bn' ? 'ছবি মুছুন' : 'Remove photo'}
                </button>
              </div>
            ) : (
              <label className="flex items-center justify-center gap-2 px-3 py-3 rounded-xl border border-dashed border-slate-300 dark:border-slate-600 bg-slate-50 dark:bg-slate-800 cursor-pointer text-xs font-semibold text-slate-600 dark:text-slate-300 hover:border-rose-400">
                <Camera className="w-4 h-4 text-rose-600" />
                <span>{lang === 'bn' ? 'প্রমাণের ছবি আপলোড করুন' : 'Upload a proof photo'}</span>
                <input type="file" accept="image/*" className="hidden" onChange={handlePhoto} />
              </label>
            )}
          </div>

          {/* Submit */}
          <button
            type="submit"
            disabled={submitting}
            className="w-full flex items-center justify-center gap-2 py-3 px-5 bg-rose-600 hover:bg-rose-700 active:bg-rose-800 disabled:opacity-60 text-white text-sm font-bold rounded-xl shadow-md shadow-rose-600/20 transition-colors"
          >
            <Send className="w-4 h-4" />
            {submitting
              ? lang === 'bn'
                ? 'পাঠানো হচ্ছে...'
                : 'Sending...'
              : lang === 'bn'
              ? 'অ্যাডমিনকে রিপোর্ট পাঠান'
              : 'Send Report to Admin'}
          </button>

          {/* Direct contact admin */}
          <div className="pt-3 border-t border-slate-100 dark:border-slate-800">
            <p className="text-[11px] text-slate-500 dark:text-slate-400 mb-2">
              {lang === 'bn'
                ? 'দ্রুত সাহায্যের জন্য সরাসরি অ্যাডমিনের সাথে ওয়েবসাইট SMS-এ কথা বলতে পারেন।'
                : 'For faster help, you can also message the admin directly via in-website SMS.'}
            </p>
            <button
              type="button"
              onClick={() => {
                close();
                openContactAdmin();
              }}
              className="w-full flex items-center justify-center gap-2 py-2.5 px-4 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 text-xs font-bold rounded-xl hover:border-rose-400"
            >
              <MessageSquareText className="w-4 h-4 text-rose-600" />
              {lang === 'bn' ? 'অ্যাডমিনকে সরাসরি SMS পাঠান' : 'Message admin directly'}
            </button>
            <div className="flex items-center justify-center gap-1.5 mt-2 text-[11px] text-slate-500 dark:text-slate-400">
              <PhoneCall className="w-3.5 h-3.5 text-emerald-600" />
              <span>{lang === 'bn' ? 'হেল্পলাইন: 01836104687' : 'Helpline: 01836104687'}</span>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};
