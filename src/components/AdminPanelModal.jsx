import { useState } from 'react';
import { useApp } from '../context/AppContext';
import {
  X,
  ShieldAlert,
  ShieldCheck,
  CheckCircle2,
  XCircle,
  Trash2,
  Bell,
  Eye,
  Send,
  Users,
  Heart,
  FileText,
  Lock,
  AlertTriangle,
  Flag,
  Phone,
  MessageSquareText
} from 'lucide-react';

export const AdminPanelModal = () => {
  const {
    lang,
    t,
    isAdminModalOpen,
    setIsAdminModalOpen,
    isAdmin,
    adminClaimed,
    adminLogin,
    adminClaim,
    adminLogout,
    donors,
    requests,
    verifyDonor,
    deleteDonor,
    updateRequestStatus,
    deleteRequest,
    sendAdminBroadcast,
    reports,
    updateReportStatus,
    deleteReport,
    openSmsForUser,
    setPreviewDoc,
    showToast
  } = useApp();

  const [passcode, setPasscode] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [claimMode, setClaimMode] = useState(false);
  const [activeTab, setActiveTab] = useState('queue');

  // Broadcast state
  const [broadcastTitle, setBroadcastTitle] = useState('');
  const [broadcastMessage, setBroadcastMessage] = useState('');

  if (!isAdminModalOpen) return null;

  const showClaimUi = !adminClaimed || claimMode;

  const handleLogin = async (e) => {
    e.preventDefault();
    setErrorMsg('');

    if (showClaimUi) {
      const res = await adminClaim(passcode);
      if (!res.ok) {
        setErrorMsg(res.error || (lang === 'bn' ? 'পাসকোড সেট করা যায়নি।' : 'Failed to set passcode.'));
      } else {
        setPasscode('');
        setClaimMode(false);
      }
      return;
    }

    const res = await adminLogin(passcode);
    if (!res.ok) {
      if (res.needsClaim) {
        setClaimMode(true);
      }
      setErrorMsg(res.error || (lang === 'bn' ? 'ভুল পাসকোড! অনুগ্রহ করে পুনরায় চেষ্টা করুন।' : 'Invalid passcode. Try again.'));
    } else {
      setErrorMsg('');
      setPasscode('');
    }
  };

  const handleSendBroadcast = async (e) => {
    e.preventDefault();
    if (!broadcastMessage.trim()) return;

    const res = await sendAdminBroadcast(
      broadcastTitle.trim() || (lang === 'bn' ? 'জরুরী প্রশাসনিক বার্তা' : 'Admin Emergency Notice'),
      broadcastMessage.trim()
    );

    if (res.ok) {
      showToast(lang === 'bn' ? 'সতর্কবার্তা সকল ব্যবহারকারীর কাছে পাঠানো হয়েছে!' : 'Broadcast notification sent!');
      setBroadcastTitle('');
      setBroadcastMessage('');
    } else {
      showToast(res.error || 'Error', 'error');
    }
  };

  const pendingDonors = donors.filter(d => d.verificationStatus === 'pending' || (d.documentUrl && d.verificationStatus !== 'verified'));
  const openReports = (reports || []).filter(r => r.status === 'open');

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-slate-900/80 backdrop-blur-sm overflow-y-auto">
      <div className="relative w-full max-w-4xl bg-white dark:bg-slate-900 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-800 my-auto overflow-hidden flex flex-col max-h-[92dvh]">
        {/* Header */}
        <div className="px-5 sm:px-6 py-4 sm:py-5 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between bg-slate-850 text-white flex-shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-lg bg-amber-500/20 text-amber-400 border border-amber-500/30 flex items-center justify-center flex-shrink-0">
              <ShieldAlert className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-bold leading-tight">
                {t('adminTitle')}
              </h2>
              <span className="text-xs text-slate-400">
                {isAdmin
                  ? lang === 'bn' ? 'এডমিন হিসেবে লগইন আছেন' : 'Logged in as System Admin'
                  : lang === 'bn' ? 'নিরাপদ প্রবেশদ্বার' : 'Secure Access'}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {isAdmin && (
              <button
                onClick={adminLogout}
                className="text-xs font-semibold px-3 py-1.5 rounded-lg bg-slate-700 hover:bg-slate-600 text-slate-200 transition-colors"
              >
                {t('adminLogout')}
              </button>
            )}
            <button
              onClick={() => setIsAdminModalOpen(false)}
              className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-700/60"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* If Not Authenticated -> Login View */}
        {!isAdmin ? (
          <div className="p-6 sm:p-8 max-w-md mx-auto text-center space-y-6 overflow-y-auto flex-1 my-auto">
            <div className="w-14 h-14 rounded-2xl bg-amber-100 dark:bg-amber-950/60 text-amber-600 dark:text-amber-400 flex items-center justify-center mx-auto">
              <Lock className="w-7 h-7" />
            </div>

            <div>
              <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white">
                {showClaimUi
                  ? lang === 'bn'
                    ? 'প্রথমবার অ্যাডমিন পাসকোড নির্ধারণ করুন'
                    : 'Set Initial Admin Passcode'
                  : t('adminPasscodePrompt')}
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                {showClaimUi
                  ? lang === 'bn'
                    ? 'সিস্টেমের নিরাপত্তা নিশ্চিত করতে কমপক্ষে ৬ অক্ষরের একটি গোপন অ্যাডমিন পাসকোড সেট করুন।'
                    : 'Create a secure admin passcode (min 6 chars) for your instance.'
                  : lang === 'bn'
                  ? 'রক্তদাতা ভেরিফিকেশন ও প্রশাসনিক নিয়ন্ত্রণের জন্য পাসকোড দিন।'
                  : 'Enter security passcode to manage donor verifications and requests.'}
              </p>
            </div>

            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <input
                  type="password"
                  value={passcode}
                  onChange={e => setPasscode(e.target.value)}
                  placeholder={showClaimUi ? (lang === 'bn' ? 'নতুন পাসকোড (কমপক্ষে ৬ অক্ষর)' : 'New passcode (min 6 chars)') : t('enterCode')}
                  className="w-full px-4 py-2.5 text-center text-base sm:text-sm font-mono tracking-wider bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-amber-500 focus:outline-none"
                />
                {errorMsg && (
                  <p className="text-xs text-rose-500 font-medium mt-1.5">
                    {errorMsg}
                  </p>
                )}
              </div>

              <div className="flex items-center justify-center gap-3">
                <button
                  type="submit"
                  className="w-full py-2.5 sm:py-3 text-xs sm:text-sm font-semibold bg-slate-900 dark:bg-white text-white dark:text-slate-900 rounded-xl hover:bg-slate-800 transition-colors"
                >
                  {showClaimUi ? (lang === 'bn' ? 'পাসকোড সেট করে প্রবেশ করুন' : 'Claim & Enter') : t('login')}
                </button>
              </div>
            </form>

          </div>
        ) : (
          /* Authenticated Admin Dashboard Tabs */
          <div className="flex flex-col flex-1 min-h-0">
            {/* Tabs Navigation */}
            <div className="flex items-center border-b border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/50 px-4 sm:px-6 overflow-x-auto flex-shrink-0 scrollbar-none">
              <button
                onClick={() => setActiveTab('queue')}
                className={`py-3.5 px-3 sm:px-4 text-xs font-bold border-b-2 flex items-center gap-1.5 sm:gap-2 whitespace-nowrap transition-colors ${
                  activeTab === 'queue'
                    ? 'border-blue-600 text-blue-600 dark:text-blue-400'
                    : 'border-transparent text-slate-600 dark:text-slate-400 hover:text-slate-900'
                }`}
              >
                <ShieldCheck className="w-4 h-4 flex-shrink-0" />
                <span>{t('tabPendingDocs')}</span>
                {pendingDonors.length > 0 && (
                  <span className="bg-blue-100 dark:bg-blue-950 text-blue-700 dark:text-blue-300 px-1.5 py-0.5 rounded-full text-[10px]">
                    {pendingDonors.length}
                  </span>
                )}
              </button>

              <button
                onClick={() => setActiveTab('donors')}
                className={`py-3.5 px-3 sm:px-4 text-xs font-bold border-b-2 flex items-center gap-1.5 sm:gap-2 whitespace-nowrap transition-colors ${
                  activeTab === 'donors'
                    ? 'border-rose-600 text-rose-600 dark:text-rose-400'
                    : 'border-transparent text-slate-600 dark:text-slate-400 hover:text-slate-900'
                }`}
              >
                <Users className="w-4 h-4 flex-shrink-0" />
                <span>{t('tabDonors')}</span>
                <span className="text-[10px] text-slate-400">({donors.length})</span>
              </button>

              <button
                onClick={() => setActiveTab('requests')}
                className={`py-3.5 px-3 sm:px-4 text-xs font-bold border-b-2 flex items-center gap-1.5 sm:gap-2 whitespace-nowrap transition-colors ${
                  activeTab === 'requests'
                    ? 'border-rose-600 text-rose-600 dark:text-rose-400'
                    : 'border-transparent text-slate-600 dark:text-slate-400 hover:text-slate-900'
                }`}
              >
                <Heart className="w-4 h-4 flex-shrink-0" />
                <span>{t('tabRequests')}</span>
                <span className="text-[10px] text-slate-400">({requests.length})</span>
              </button>

              <button
                onClick={() => setActiveTab('broadcast')}
                className={`py-3.5 px-3 sm:px-4 text-xs font-bold border-b-2 flex items-center gap-1.5 sm:gap-2 whitespace-nowrap transition-colors ${
                  activeTab === 'broadcast'
                    ? 'border-amber-600 text-amber-600 dark:text-amber-400'
                    : 'border-transparent text-slate-600 dark:text-slate-400 hover:text-slate-900'
                }`}
              >
                <Bell className="w-4 h-4 flex-shrink-0" />
                <span>{t('tabBroadcast')}</span>
              </button>

              <button
                onClick={() => setActiveTab('reports')}
                className={`py-3.5 px-3 sm:px-4 text-xs font-bold border-b-2 flex items-center gap-1.5 sm:gap-2 whitespace-nowrap transition-colors ${
                  activeTab === 'reports'
                    ? 'border-rose-600 text-rose-600 dark:text-rose-400'
                    : 'border-transparent text-slate-600 dark:text-slate-400 hover:text-slate-900'
                }`}
              >
                <Flag className="w-4 h-4 flex-shrink-0" />
                <span>{lang === 'bn' ? 'রিপোর্ট / অভিযোগ' : 'Reports'}</span>
                {openReports.length > 0 && (
                  <span className="bg-rose-100 dark:bg-rose-950 text-rose-700 dark:text-rose-300 px-1.5 py-0.5 rounded-full text-[10px]">
                    {openReports.length}
                  </span>
                )}
              </button>
            </div>

            {/* Tab Contents */}
            <div className="p-4 sm:p-6 overflow-y-auto min-h-0 flex-1">
              {/* TAB 1: Document Verification Queue */}
              {activeTab === 'queue' && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                      {lang === 'bn' ? 'যাচাইয়ের অপেক্ষমান রক্তদাতা তালিকা' : 'Pending Document Verifications'}
                    </h3>
                    <span className="text-xs text-slate-500">
                      {pendingDonors.length} {t('pendingVerificationCount')}
                    </span>
                  </div>

                  {pendingDonors.length === 0 ? (
                    <div className="py-12 text-center bg-slate-50 dark:bg-slate-800/40 rounded-xl border border-dashed border-slate-200 dark:border-slate-800">
                      <CheckCircle2 className="w-10 h-10 text-emerald-500 mx-auto mb-2" />
                      <p className="text-xs text-slate-600 dark:text-slate-400 font-medium">
                        {t('noPendingDocs')}
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {pendingDonors.map(donor => (
                        <div
                          key={donor.id}
                          className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-850 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                        >
                          <div className="flex items-start gap-3">
                            <div className="w-11 h-11 rounded-xl bg-rose-600 text-white font-black text-sm flex items-center justify-center flex-shrink-0">
                              {donor.bloodGroup}
                            </div>
                            <div>
                              <div className="flex items-center gap-2">
                                <span className="font-bold text-sm text-slate-900 dark:text-white">
                                  {donor.name}
                                </span>
                                <span className="text-xs text-slate-500">
                                  • {donor.upazila}, {donor.district}
                                </span>
                              </div>
                              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                                মোবাইল: {donor.phone} | ডকুমেন্ট: {donor.documentType?.toUpperCase() || 'NID'}
                              </p>
                              {donor.nidNumber && (
                                <p className="text-xs font-semibold text-slate-700 dark:text-slate-200 mt-0.5">
                                  NID নম্বর: <span className="font-mono">{donor.nidNumber}</span>
                                </p>
                              )}
                              {donor.documentNote && (
                                <p className="text-[11px] text-blue-600 dark:text-blue-400 mt-1">
                                  নোট: {donor.documentNote}
                                </p>
                              )}
                              <p className="text-[10px] text-amber-600 dark:text-amber-400 mt-1">
                                NID ছবির সাথে উপরের নম্বরটি মিলিয়ে দেখুন; ছবি NID কার্ড না হলে অনুমোদন দেবেন না।
                              </p>
                            </div>
                          </div>

                          <div className="flex items-center gap-2 self-end sm:self-center">
                            {donor.documentUrl && (
                              <button
                                type="button"
                                onClick={() => setPreviewDoc({
                                  url: donor.documentUrl,
                                  donorName: donor.name,
                                  docType: donor.documentType,
                                  note: donor.documentNote
                                })}
                                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200"
                              >
                                <Eye className="w-3.5 h-3.5" />
                                <span>{lang === 'bn' ? 'ডকুমেন্ট দেখুন' : 'View Doc'}</span>
                              </button>
                            )}

                            {donor.verificationStatus !== 'verified' ? (
                              <button
                                onClick={() => verifyDonor(donor.id, 'verified')}
                                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white"
                              >
                                <CheckCircle2 className="w-3.5 h-3.5" />
                                <span>{t('approveVerification')}</span>
                              </button>
                            ) : (
                              <button
                                onClick={() => verifyDonor(donor.id, 'unverified')}
                                className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium rounded-lg bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300"
                              >
                                <XCircle className="w-3.5 h-3.5 text-rose-500" />
                                <span>{lang === 'bn' ? 'ভেরিফিকেশন প্রত্যাহার' : 'Revoke'}</span>
                              </button>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* TAB 2: Donor Management */}
              {activeTab === 'donors' && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                      {lang === 'bn' ? 'নিবন্ধিত সকল রক্তদাতা' : 'All Registered Donors'}
                    </h3>
                  </div>

                  <div className="overflow-x-auto -mx-4 sm:mx-0 px-4 sm:px-0">
                    <table className="w-full text-left text-xs text-slate-600 dark:text-slate-300 min-w-[560px]">
                      <thead className="bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-200 uppercase font-semibold">
                        <tr>
                          <th className="py-2.5 px-3">গ্রুপ</th>
                          <th className="py-2.5 px-3">নাম</th>
                          <th className="py-2.5 px-3">এলাকা</th>
                          <th className="py-2.5 px-3">ফোন</th>
                          <th className="py-2.5 px-3">স্ট্যাটাস</th>
                          <th className="py-2.5 px-3 text-right">অ্যাকশন</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                        {donors.map(d => (
                          <tr key={d.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/40">
                            <td className="py-2.5 px-3 font-bold text-rose-600 dark:text-rose-400">
                              {d.bloodGroup}
                            </td>
                            <td className="py-2.5 px-3 font-medium text-slate-900 dark:text-white">
                              {d.name}
                            </td>
                            <td className="py-2.5 px-3">
                              {d.upazila}, {d.district}
                            </td>
                            <td className="py-2.5 px-3">
                              {d.phone}
                            </td>
                            <td className="py-2.5 px-3">
                              {d.verificationStatus === 'verified' ? (
                                <span className="text-emerald-600 font-semibold flex items-center gap-1">
                                  <ShieldCheck className="w-3.5 h-3.5" /> ভেরিফাইড
                                </span>
                              ) : (
                                <span className="text-slate-400">সাধারণ</span>
                              )}
                            </td>
                            <td className="py-2.5 px-3 text-right space-x-2">
                              <button
                                onClick={() => verifyDonor(d.id, d.verificationStatus === 'verified' ? 'unverified' : 'verified')}
                                className="text-blue-600 hover:underline"
                              >
                                {d.verificationStatus === 'verified' ? 'আনভেরিফাই' : 'ভেরিফাই'}
                              </button>
                              <button
                                onClick={() => deleteDonor(d.id)}
                                className="text-rose-600 hover:text-rose-700"
                                title={lang === 'bn' ? 'মুছে ফেলুন' : 'Delete'}
                              >
                                <Trash2 className="w-3.5 h-3.5 inline" />
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* TAB 3: Request Management */}
              {activeTab === 'requests' && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                      {lang === 'bn' ? 'রক্তের আবেদন নিয়ন্ত্রণ' : 'Manage Blood Requests'}
                    </h3>
                  </div>

                  <div className="space-y-3">
                    {requests.map(r => (
                      <div
                        key={r.id}
                        className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-850 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                      >
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-extrabold text-sm text-rose-600">
                              [{r.bloodGroup}]
                            </span>
                            <span className="font-bold text-sm text-slate-900 dark:text-white">
                              {r.patientName}
                            </span>
                            <span className="text-xs text-slate-500">
                              • {r.hospitalName} ({r.district})
                            </span>
                          </div>
                          <p className="text-xs text-slate-500 mt-0.5">
                            প্রয়োজন: {r.unitsNeeded} ব্যাগ | সংগ্রহ: {r.unitsFulfilled} ব্যাগ | অবস্থা: <strong className="uppercase">{r.status}</strong>
                          </p>
                        </div>

                        <div className="flex items-center gap-2 self-end sm:self-center">
                          {r.status !== 'fulfilled' && (
                            <button
                              onClick={() => updateRequestStatus(r.id, 'fulfilled')}
                              className="px-3 py-1.5 text-xs font-semibold rounded-lg bg-emerald-600 text-white hover:bg-emerald-700"
                            >
                              {t('markRequestFulfilled')}
                            </button>
                          )}
                          <button
                            onClick={() => deleteRequest(r.id)}
                            className="p-2 text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950 rounded-lg"
                            title={t('deleteRequest')}
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* TAB 4: Instant Emergency Alert Broadcast */}
              {activeTab === 'broadcast' && (
                <div className="max-w-xl mx-auto space-y-4">
                  <div>
                    <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                      {t('broadcastTitle')}
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                      {lang === 'bn'
                        ? 'এই সতর্কবার্তা সকল সক্রিয় ব্যবহারকারীর ডিভাইসে রিয়েল-টাইম বেল নোটিফিকেশন হিসেবে পৌঁছে যাবে।'
                        : 'This alert will instantly chime and appear in notifications for all visitors.'}
                    </p>
                  </div>

                  <form onSubmit={handleSendBroadcast} className="space-y-3">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                        {lang === 'bn' ? 'সতর্কবার্তার শিরোনাম' : 'Alert Title'}
                      </label>
                      <input
                        type="text"
                        value={broadcastTitle}
                        onChange={e => setBroadcastTitle(e.target.value)}
                        placeholder={lang === 'bn' ? 'যেমন: জরুরী রক্তসেতু রেড এলার্ট: AB- রক্ত আবশ্যক' : 'e.g. Critical Urgent Alert'}
                        className="w-full px-3.5 py-2.5 text-base sm:text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-rose-500 focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                        {t('broadcastMessageLabel')} *
                      </label>
                      <textarea
                        required
                        rows={3}
                        value={broadcastMessage}
                        onChange={e => setBroadcastMessage(e.target.value)}
                        placeholder={lang === 'bn' ? 'বার্তা লিখুন...' : 'Write message content...'}
                        className="w-full px-3.5 py-2.5 text-base sm:text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-rose-500 focus:outline-none"
                      />
                    </div>

                    <button
                      type="submit"
                      className="w-full py-2.5 text-xs sm:text-sm font-semibold bg-rose-600 hover:bg-rose-700 active:bg-rose-800 text-white rounded-xl shadow-md shadow-rose-600/20 flex items-center justify-center gap-2"
                    >
                      <Send className="w-4 h-4" />
                      <span>{t('sendBroadcast')}</span>
                    </button>
                  </form>
                </div>
              )}

              {/* TAB 5: Abuse / Scam Reports */}
              {activeTab === 'reports' && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                      {lang === 'bn' ? 'ব্যবহারকারীদের রিপোর্ট ও অভিযোগ' : 'Member Reports & Complaints'}
                    </h3>
                    <span className="text-xs text-slate-500">
                      {openReports.length} {lang === 'bn' ? 'টি অপেক্ষমান' : 'open'}
                    </span>
                  </div>

                  <div className="flex items-start gap-2 p-3 rounded-xl bg-amber-50 dark:bg-amber-950/25 border border-amber-200 dark:border-amber-900/60">
                    <AlertTriangle className="w-4 h-4 text-amber-600 flex-shrink-0 mt-0.5" />
                    <p className="text-[11px] text-slate-700 dark:text-slate-300 leading-relaxed">
                      {lang === 'bn'
                        ? 'প্রতারক বা খারাপ ব্যবহারকারীর বিরুদ্ধে সদস্যদের পাঠানো অভিযোগ এখানে দেখা যাবে। প্রমাণ ছবি দেখে যাচাই করুন এবং প্রয়োজনে রিপোর্টকারীর সাথে যোগাযোগ করুন।'
                        : 'Review complaints sent by members about scammers or abusive users. Check the proof photo and contact the reporter if needed.'}
                    </p>
                  </div>

                  {(reports || []).length === 0 ? (
                    <div className="py-12 text-center bg-slate-50 dark:bg-slate-800/40 rounded-xl border border-dashed border-slate-200 dark:border-slate-800">
                      <CheckCircle2 className="w-10 h-10 text-emerald-500 mx-auto mb-2" />
                      <p className="text-xs text-slate-600 dark:text-slate-400 font-medium">
                        {lang === 'bn' ? 'এখন পর্যন্ত কোনো রিপোর্ট নেই।' : 'No reports yet.'}
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {[...(reports || [])]
                        .sort((a, b) => (a.status === 'open' ? -1 : 1) - (b.status === 'open' ? -1 : 1))
                        .map(report => (
                          <div
                            key={report.id}
                            className={`p-4 rounded-xl border bg-white dark:bg-slate-850 flex flex-col gap-3 ${
                              report.status === 'open'
                                ? 'border-rose-200 dark:border-rose-900/60'
                                : 'border-slate-200 dark:border-slate-800 opacity-90'
                            }`}
                          >
                            <div className="flex items-start justify-between gap-3 flex-wrap">
                              <div className="min-w-0">
                                <div className="flex items-center gap-2 flex-wrap">
                                  <span className="text-[11px] font-bold uppercase tracking-wide px-2 py-0.5 rounded bg-rose-100 dark:bg-rose-950 text-rose-700 dark:text-rose-300">
                                    {report.category}
                                  </span>
                                  <span
                                    className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                                      report.status === 'open'
                                        ? 'bg-amber-100 dark:bg-amber-950 text-amber-700 dark:text-amber-300'
                                        : report.status === 'resolved'
                                        ? 'bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300'
                                        : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                                    }`}
                                  >
                                    {report.status}
                                  </span>
                                  {report.targetLabel && (
                                    <span className="text-[11px] text-slate-500 truncate max-w-[220px]">
                                      • {report.targetLabel}
                                    </span>
                                  )}
                                </div>
                                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1.5">
                                  {lang === 'bn' ? 'রিপোর্টকারী:' : 'Reporter:'}{' '}
                                  <span className="font-semibold text-slate-700 dark:text-slate-200">
                                    {report.reporterName} ({report.reporterMemberId})
                                  </span>{' '}
                                  • <span className="font-mono">{report.reporterPhone}</span>
                                </p>
                                {report.details && (
                                  <p className="text-xs text-slate-700 dark:text-slate-300 mt-1.5 whitespace-pre-wrap">
                                    {report.details}
                                  </p>
                                )}
                                {report.adminNote && (
                                  <p className="text-[11px] text-blue-600 dark:text-blue-400 mt-1.5">
                                    {lang === 'bn' ? 'অ্যাডমিন নোট:' : 'Admin note:'} {report.adminNote}
                                  </p>
                                )}
                              </div>

                              {report.proofUrl && (
                                <button
                                  type="button"
                                  onClick={() =>
                                    setPreviewDoc({
                                      url: report.proofUrl,
                                      donorName: report.reporterName,
                                      docType: report.category,
                                      note: lang === 'bn' ? 'রিপোর্টের প্রমাণ' : 'Report proof',
                                    })
                                  }
                                  className="flex-shrink-0"
                                  title={lang === 'bn' ? 'প্রমাণ দেখুন' : 'View proof'}
                                >
                                  <img
                                    src={report.proofUrl}
                                    alt="proof"
                                    className="w-20 h-20 rounded-xl object-cover border border-slate-200 dark:border-slate-700"
                                  />
                                </button>
                              )}
                            </div>

                            {/* Actions */}
                            <div className="flex flex-wrap items-center gap-2 pt-1">
                              <a
                                href={`tel:${report.reporterPhone}`}
                                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200"
                              >
                                <Phone className="w-3.5 h-3.5" />
                                <span>{report.reporterPhone}</span>
                              </a>
                              <button
                                onClick={() => {
                                  openSmsForUser({
                                    id: report.reporterId,
                                    memberId: report.reporterMemberId,
                                    name: report.reporterName,
                                    phone: report.reporterPhone,
                                    summary:
                                      lang === 'bn' ? 'রিপোর্ট বিষয়ে যোগাযোগ' : 'About your report',
                                  });
                                }}
                                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg bg-blue-50 hover:bg-blue-100 dark:bg-blue-950/40 dark:text-blue-300 text-blue-700"
                                title={lang === 'bn' ? 'রিপোর্টকারীকে ওয়েবসাইট SMS পাঠান' : 'SMS the reporter'}
                              >
                                <MessageSquareText className="w-3.5 h-3.5" />
                                <span>SMS</span>
                              </button>

                              {report.status !== 'resolved' && (
                                <button
                                  onClick={() => {
                                    updateReportStatus(report.id, 'resolved');
                                    showToast(lang === 'bn' ? 'রিপোর্ট সমাধান হিসেবে চিহ্নিত হয়েছে।' : 'Report marked resolved.');
                                  }}
                                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white"
                                >
                                  <CheckCircle2 className="w-3.5 h-3.5" />
                                  <span>{lang === 'bn' ? 'সমাধান' : 'Resolve'}</span>
                                </button>
                              )}
                              {report.status !== 'dismissed' && (
                                <button
                                  onClick={() => updateReportStatus(report.id, 'dismissed')}
                                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300"
                                >
                                  <XCircle className="w-3.5 h-3.5 text-rose-500" />
                                  <span>{lang === 'bn' ? 'বাতিল' : 'Dismiss'}</span>
                                </button>
                              )}
                              <button
                                onClick={() => deleteReport(report.id)}
                                className="p-2 text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950 rounded-lg"
                                title={lang === 'bn' ? 'রিপোর্ট মুছুন' : 'Delete report'}
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </div>
                        ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
