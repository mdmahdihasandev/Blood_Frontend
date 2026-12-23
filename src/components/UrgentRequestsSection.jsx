import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { maskPhone } from '../utils/localApi';
import {
  Heart,
  Phone,
  Hospital,
  Clock,
  PlusCircle,
  CheckCircle2,
  Share2,
  MessageSquareText,
  Pencil,
  Trash2,
  Timer,
  ShieldAlert,
  Lock
} from 'lucide-react';

export const UrgentRequestsSection = () => {
  const {
    lang,
    t,
    currentUser,
    isAdmin,
    requests,
    messages,
    setIsRequestModalOpen,
    setEditingRequest,
    setSelectedRequestForPledge,
    updateRequestStatus,
    deleteRequest,
    openSmsForRequest,
    openReportDialog,
    showToast
  } = useApp();

  const [confirmDeleteId, setConfirmDeleteId] = useState(null);
  const [nowMs, setNowMs] = useState(() => Date.now());

  useEffect(() => {
    const timer = setInterval(() => setNowMs(Date.now()), 30000);
    return () => clearInterval(timer);
  }, []);

  const activeRequests = requests.filter(r => r.status === 'urgent' || r.status === 'active');

  const getUrgencyText = (urgency) => {
    switch (urgency) {
      case 'immediate':
        return t('urgencyImmediate');
      case 'within_12_hours':
        return t('urgency12h');
      case 'today':
        return t('urgencyToday');
      case 'tomorrow':
        return t('urgencyTomorrow');
      default:
        return urgency;
    }
  };

  const formatRemainingTime = (expiresAt) => {
    if (!expiresAt) return null;
    const remMs = Date.parse(expiresAt) - nowMs;
    if (Number.isNaN(remMs) || remMs <= 0) {
      return lang === 'bn' ? 'মেয়াদ শেষ হচ্ছে...' : 'Expiring...';
    }
    const totalMins = Math.ceil(remMs / 60000);
    const days = Math.floor(totalMins / (60 * 24));
    const hrs = Math.floor((totalMins % (60 * 24)) / 60);
    const mins = totalMins % 60;

    if (lang === 'bn') {
      if (days > 0) return `${days} দিন ${hrs} ঘণ্টা বাকি`;
      if (hrs > 0) return `${hrs} ঘণ্টা ${mins} মি. বাকি`;
      return `${mins} মিনিট বাকি`;
    }
    if (days > 0) return `${days}d ${hrs}h left`;
    if (hrs > 0) return `${hrs}h ${mins}m left`;
    return `${mins}m left`;
  };

  const copyShareDetails = (req) => {
    const text = lang === 'bn'
      ? `জরুরী রক্ত প্রয়োজন! রক্তের গ্রুপ: ${req.bloodGroup} (${req.unitsNeeded} ব্যাগ)\nরোগী: ${req.patientName} (${req.patientAge} বছর)\nহাসপাতাল: ${req.hospitalName}, ${req.hospitalAddress}\nকারণ: ${req.reasonText || req.reason}\nপ্রয়োজনের তারিখ: ${req.dateNeeded} ${req.timeNeeded || ''}\nযোগাযোগ: রক্তসেতু ওয়েবসাইটে গোপন (ভেতরের SMS-এ যোগাযোগ করুন)\nরক্তসেতু (RoktoSetu) রক্তদান প্ল্যাটফর্ম`
      : `Emergency Blood Request! Blood Group: ${req.bloodGroup} (${req.unitsNeeded} Bag(s))\nPatient: ${req.patientName} (${req.patientAge} yrs)\nHospital: ${req.hospitalName}, ${req.hospitalAddress}\nContact: hidden on RoktoSetu — reach out via in-website SMS\nRoktoSetu Blood Donation Platform`;

    navigator.clipboard.writeText(text);
    showToast(t('copied'));
  };

  return (
    <section id="requests-section" className="py-12 sm:py-16 bg-slate-100/70 dark:bg-slate-900/60 border-t border-slate-200/80 dark:border-slate-800 transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-6">
          <div>
            <div className="flex items-center gap-2">
              <span className="flex h-2.5 w-2.5 relative">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-rose-500 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-rose-600"></span>
              </span>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
                {t('urgentRequestsHeading')}
              </h2>
            </div>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
              {t('urgentRequestsSub')}
            </p>
          </div>

          <button
            type="button"
            onClick={() => {
              setEditingRequest(null);
              setIsRequestModalOpen(true);
            }}
            className="inline-flex items-center gap-2 bg-rose-600 hover:bg-rose-700 active:bg-rose-800 text-white text-xs sm:text-sm font-semibold px-4 py-2.5 rounded-xl shadow-sm shadow-rose-600/20 transition-colors self-start sm:self-auto"
          >
            <PlusCircle className="w-4 h-4" />
            <span>{t('postBloodRequestBtn')}</span>
          </button>
        </div>

        {/* Request Grid */}
        {activeRequests.length === 0 ? (
          <div className="bg-white dark:bg-slate-900 rounded-2xl p-10 text-center border border-dashed border-slate-200 dark:border-slate-800 space-y-3">
            <Heart className="w-11 h-11 text-rose-500/70 mx-auto" />
            <h3 className="text-base font-bold text-slate-800 dark:text-slate-200">
              {lang === 'bn' ? 'বর্তমানে কোনো জরুরী রক্তের আবেদন নেই' : 'No active emergency requests right now'}
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 max-w-md mx-auto">
              {lang === 'bn'
                ? 'জরুরী ভিত্তিতে রোগীর জন্য রক্ত প্রয়োজন হলে সময়সীমা (১ ঘণ্টা – ৩ দিন) দিয়ে এখানে আবেদন প্রকাশ করুন।'
                : 'Need blood urgently for a patient? Post a timed emergency request (1h–3d) so all donors get notified.'}
            </p>
            <button
              type="button"
              onClick={() => {
                setEditingRequest(null);
                setIsRequestModalOpen(true);
              }}
              className="inline-flex items-center gap-2 bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold px-4 py-2.5 rounded-xl shadow-xs transition-colors"
            >
              <PlusCircle className="w-4 h-4" />
              <span>{t('postBloodRequestBtn')}</span>
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mt-4">
            {activeRequests.map(req => {
              const isCritical = req.urgency === 'immediate';
              const progressPercent = Math.min(100, Math.round((req.unitsFulfilled / req.unitsNeeded) * 100));
              const isMyReq = Boolean(currentUser && currentUser.id === req.requesterId);
              const canManage = isAdmin || isMyReq;
              const remainingLabel = formatRemainingTime(req.expiresAt);
              const reqSms = messages.filter(m => m.requestId === req.id);
              const reqUnread = reqSms.filter(
                m =>
                  currentUser &&
                  (m.recipientId === currentUser.id || (isAdmin && m.recipientId === 'user-coordinator')) &&
                  m.senderId !== currentUser.id &&
                  !m.readByRecipient
              ).length;

              return (
                <div
                  key={req.id}
                  className={`bg-white dark:bg-slate-900 rounded-2xl border p-5 sm:p-6 shadow-sm hover:shadow-md transition-all flex flex-col justify-between ${
                    isCritical
                      ? 'border-rose-300 dark:border-rose-800/80 ring-1 ring-rose-500/20'
                      : 'border-slate-200 dark:border-slate-800'
                  }`}
                >
                  <div>
                    {/* Top Bar: Urgency & Blood Group */}
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-14 h-14 rounded-2xl bg-rose-600 text-white flex flex-col items-center justify-center font-black shadow-sm flex-shrink-0">
                          <span className="text-xl leading-none">{req.bloodGroup}</span>
                          <span className="text-[10px] font-medium tracking-tight mt-0.5 opacity-90">
                            {req.unitsNeeded} {lang === 'bn' ? 'ব্যাগ' : 'Bag'}
                          </span>
                        </div>

                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <span
                              className={`text-[11px] font-bold uppercase tracking-wider px-2 py-0.5 rounded ${
                                isCritical
                                  ? 'bg-rose-100 text-rose-700 dark:bg-rose-950 dark:text-rose-300 animate-pulse'
                                  : 'bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300'
                              }`}
                            >
                              {getUrgencyText(req.urgency)}
                            </span>
                            {remainingLabel && (
                              <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300 border border-amber-200/80 dark:border-amber-800/60">
                                <Timer className="w-3 h-3" />
                                <span>{remainingLabel}</span>
                              </span>
                            )}
                            {req.reasonText && (
                              <span className="text-xs font-medium text-slate-600 dark:text-slate-300 truncate max-w-[160px]">
                                • {req.reasonText}
                              </span>
                            )}
                          </div>

                          <h3 className="mt-1 text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2 flex-wrap">
                            <span>{req.patientName}</span>
                            <span className="text-xs font-normal text-slate-500">
                              ({req.patientAge} {lang === 'bn' ? 'বছর' : 'yrs'})
                            </span>
                            {req.requesterMemberId && (
                              <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                                ID: {req.requesterMemberId}
                              </span>
                            )}
                          </h3>
                        </div>
                      </div>

                      <div className="flex items-center gap-1 flex-shrink-0">
                        {canManage && (
                          <>
                            <button
                              type="button"
                              onClick={() => {
                                setEditingRequest(req);
                                setIsRequestModalOpen(true);
                              }}
                              className="p-1.5 text-slate-500 hover:text-indigo-600 rounded-lg hover:bg-indigo-50 dark:hover:bg-indigo-950/40"
                              title={lang === 'bn' ? 'আবেদন এডিট করুন' : 'Edit Request'}
                            >
                              <Pencil className="w-4 h-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                updateRequestStatus(req.id, 'fulfilled');
                                showToast(lang === 'bn' ? 'আবেদন সম্পন্ন হিসেবে চিহ্নিত হয়েছে।' : 'Marked fulfilled.');
                              }}
                              className="p-1.5 text-emerald-600 hover:bg-emerald-50 dark:hover:bg-emerald-950/40 rounded-lg"
                              title={lang === 'bn' ? 'ডোনার পেয়েছি / সম্পন্ন' : 'Mark Fulfilled'}
                            >
                              <CheckCircle2 className="w-4 h-4" />
                            </button>
                            {confirmDeleteId === req.id ? (
                              <div className="flex items-center gap-1 bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-800 rounded-lg px-1.5 py-0.5">
                                <button
                                  type="button"
                                  onClick={() => {
                                    deleteRequest(req.id);
                                    setConfirmDeleteId(null);
                                    showToast(lang === 'bn' ? 'আবেদন মুছে ফেলা হয়েছে।' : 'Request deleted.');
                                  }}
                                  className="text-[11px] font-bold text-rose-600 hover:underline px-1"
                                >
                                  {lang === 'bn' ? 'মুছুন?' : 'Delete?'}
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setConfirmDeleteId(null)}
                                  className="text-[11px] text-slate-500 px-1"
                                >
                                  {lang === 'bn' ? 'না' : 'No'}
                                </button>
                              </div>
                            ) : (
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteId(req.id)}
                                className="p-1.5 text-slate-400 hover:text-rose-600 rounded-lg hover:bg-rose-50 dark:hover:bg-rose-950/40"
                                title={lang === 'bn' ? 'আবেদন মুছুন' : 'Delete Request'}
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            )}
                          </>
                        )}
                        <button
                          type="button"
                          onClick={() => copyShareDetails(req)}
                          className="p-1.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800"
                          title={lang === 'bn' ? 'শেয়ার করুন' : 'Share'}
                        >
                          <Share2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>

                    {/* Progress Bar of Bags Needed vs Fulfilled */}
                    <div className="mt-4">
                      <div className="flex items-center justify-between text-xs text-slate-600 dark:text-slate-400 mb-1">
                        <span>
                          {req.unitsFulfilled} {t('bagFulfilled')}
                        </span>
                        <span className="font-semibold text-slate-900 dark:text-white">
                          {req.unitsNeeded} {t('bagNeeded')}
                        </span>
                      </div>
                      <div className="w-full bg-slate-100 dark:bg-slate-800 h-2 rounded-full overflow-hidden">
                        <div
                          className="bg-rose-600 h-full rounded-full transition-all duration-500"
                          style={{ width: `${progressPercent}%` }}
                        />
                      </div>
                    </div>

                    {/* Hospital & Location Details */}
                    <div className="mt-4 space-y-2 text-xs text-slate-600 dark:text-slate-300">
                      <div className="flex items-start gap-2">
                        <Hospital className="w-4 h-4 text-rose-500 flex-shrink-0 mt-0.5" />
                        <div>
                          <span className="font-semibold text-slate-900 dark:text-white">
                            {req.hospitalName}
                          </span>
                          <p className="text-slate-500 dark:text-slate-400 text-[11px]">
                            {req.hospitalAddress} ({req.upazila}, {req.district})
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <Clock className="w-4 h-4 text-slate-400 flex-shrink-0" />
                        <span>
                          {t('neededTime')} <strong className="text-slate-800 dark:text-slate-200">{req.dateNeeded} {req.timeNeeded || ''}</strong>
                        </span>
                      </div>

                      {req.note && (
                        <div className="mt-2 p-2.5 rounded-lg bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800 text-xs italic text-slate-600 dark:text-slate-300">
                          "{req.note}"
                        </div>
                      )}

                      {req.pledges.length > 0 && (
                        <div className="mt-2.5 p-2.5 rounded-xl bg-emerald-50/70 dark:bg-emerald-950/20 border border-emerald-200/70 dark:border-emerald-900/50 space-y-1">
                          <div className="text-[11px] font-bold text-emerald-800 dark:text-emerald-300 flex items-center gap-1.5">
                            <CheckCircle2 className="w-3.5 h-3.5 flex-shrink-0" />
                            <span>
                              {lang === 'bn'
                                ? `রক্তদানের সম্মতি দিয়েছেন (${req.pledges.length} জন):`
                                : `Pledged Donors (${req.pledges.length}):`}
                            </span>
                          </div>
                          <div className="space-y-1">
                            {req.pledges.slice(0, 3).map(p => (
                              <div key={p.id} className="text-[11px] text-emerald-900/90 dark:text-emerald-200/90 flex items-center justify-between gap-2">
                                <span className="truncate font-medium">
                                  • {p.donorName} ({p.donorBloodGroup})
                                  {p.message ? ` — ${p.message}` : ''}
                                </span>
                                {canManage ? (
                                  <a
                                    href={`tel:${p.donorPhone}`}
                                    className="text-emerald-700 dark:text-emerald-300 font-semibold hover:underline flex-shrink-0"
                                  >
                                    {p.donorPhone}
                                  </a>
                                ) : (
                                  <span className="text-emerald-700 dark:text-emerald-300 font-semibold flex-shrink-0 inline-flex items-center gap-1">
                                    <Lock className="w-3 h-3" />
                                    {maskPhone(p.donorPhone)}
                                  </span>
                                )}
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Bottom Action Footer */}
                  <div className="mt-5 pt-4 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center gap-2">
                    {canManage ? (
                      <a
                        href={`tel:${req.contactPhone1}`}
                        className="flex-1 min-w-[120px] inline-flex items-center justify-center gap-1.5 py-2.5 px-3 bg-slate-900 hover:bg-slate-800 dark:bg-white dark:hover:bg-slate-100 text-white dark:text-slate-900 text-xs font-semibold rounded-xl shadow-xs transition-colors min-h-[42px]"
                      >
                        <Phone className="w-3.5 h-3.5 text-rose-500 flex-shrink-0" />
                        <span className="truncate">{req.contactPhone1}</span>
                      </a>
                    ) : (
                      <div
                        className="flex-1 min-w-[120px] inline-flex items-center justify-center gap-1.5 py-2.5 px-3 bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 text-xs font-bold rounded-xl border border-slate-200 dark:border-slate-700 min-h-[42px]"
                        title={
                          lang === 'bn'
                            ? 'গোপনীয়তার জন্য নম্বর লুকানো — ভেতরের SMS ব্যবহার করুন'
                            : 'Number hidden for privacy — use in-website SMS'
                        }
                      >
                        <Lock className="w-3.5 h-3.5 flex-shrink-0" />
                        <span className="truncate">{maskPhone(req.contactPhone1)}</span>
                        <span className="text-[10px] font-semibold text-slate-400">
                          {lang === 'bn' ? 'গোপন' : 'hidden'}
                        </span>
                      </div>
                    )}

                    <button
                      type="button"
                      onClick={() => openSmsForRequest(req)}
                      className={`flex-1 min-w-[130px] inline-flex items-center justify-center gap-1.5 py-2.5 px-3 text-white text-xs font-semibold rounded-xl shadow-xs transition-colors min-h-[42px] ${
                        isMyReq ? 'bg-indigo-600 hover:bg-indigo-700' : 'bg-blue-600 hover:bg-blue-700'
                      }`}
                    >
                      <MessageSquareText className="w-3.5 h-3.5 flex-shrink-0" />
                      <span className="truncate">
                        {isMyReq
                          ? lang === 'bn'
                            ? `আবেদনের SMS (${reqSms.length})`
                            : `Request SMS (${reqSms.length})`
                          : lang === 'bn'
                          ? 'রক্ত দিতে SMS'
                          : 'SMS'}
                      </span>
                      {reqUnread > 0 && (
                        <span className="px-1.5 py-0.5 rounded-full bg-rose-500 text-white text-[10px] font-extrabold leading-none">
                          {reqUnread}
                        </span>
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        openReportDialog({
                          targetType: 'request',
                          targetId: req.id,
                          targetLabel: `${lang === 'bn' ? 'জরুরি আবেদন' : 'Urgent request'} — ${req.patientName} (${req.bloodGroup})`,
                        })
                      }
                      className="inline-flex items-center justify-center p-2.5 bg-rose-50 hover:bg-rose-100 dark:bg-rose-950/40 dark:hover:bg-rose-950/70 text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-900 rounded-xl transition-colors min-w-[42px] min-h-[42px]"
                      title={lang === 'bn' ? 'প্রতারণা বা সমস্যা রিপোর্ট করুন' : 'Report a scam or problem'}
                    >
                      <ShieldAlert className="w-4 h-4" />
                    </button>

                    <button
                      type="button"
                      onClick={() => setSelectedRequestForPledge(req)}
                      className="flex-1 min-w-[120px] inline-flex items-center justify-center gap-1.5 py-2.5 px-3 bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold rounded-xl shadow-sm shadow-rose-600/20 transition-colors min-h-[42px]"
                    >
                      <Heart className="w-3.5 h-3.5 fill-current flex-shrink-0" />
                      <span>{t('pledgeBlood')}</span>
                    </button>
                  </div>

                  {/* Safety note */}
                  {!canManage && (
                    <p className="mt-3 flex items-start gap-1.5 text-[11px] text-amber-700 dark:text-amber-400 bg-amber-50/70 dark:bg-amber-950/20 border border-amber-200/70 dark:border-amber-900/50 rounded-lg px-2.5 py-1.5">
                      <ShieldAlert className="w-3.5 h-3.5 flex-shrink-0 mt-0.5" />
                      <span>
                        {lang === 'bn'
                          ? 'সতর্কতা: কেউ রক্ত দেওয়ার জন্য আগে টাকা চাইলে কখনো টাকা পাঠাবেন না। শুধু ওয়েবসাইটের ভেতরের SMS-এ যোগাযোগ করুন।'
                          : 'Warning: never send money if someone asks for payment before donating. Only contact through in-website SMS.'}
                      </span>
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
};
