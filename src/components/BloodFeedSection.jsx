import React, { useState, useMemo, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { maskPhone } from '../utils/localApi';
import { BANGLADESH_DISTRICTS } from '../data/bangladeshLocations';
import {
  Send,
  Heart,
  HeartHandshake,
  Phone,
  MessageSquareText,
  MapPin,
  Clock,
  CheckCircle2,
  Trash2,
  Droplets,
  MessageSquarePlus,
  MessageCircle,
  Sparkles,
  Check,
  Pencil,
  Timer,
  Search,
  X,
  ShieldAlert,
  Lock,
  Infinity as InfinityIcon
} from 'lucide-react';

const BLOOD_GROUPS = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];

const DURATION_PRESETS = [
  { hours: 1, labelBn: '১ ঘণ্টা', labelEn: '1h' },
  { hours: 3, labelBn: '৩ ঘণ্টা', labelEn: '3h' },
  { hours: 6, labelBn: '৬ ঘণ্টা', labelEn: '6h' },
  { hours: 12, labelBn: '১২ ঘণ্টা', labelEn: '12h' },
  { hours: 24, labelBn: '১ দিন (২৪ঘ)', labelEn: '1 Day' },
  { hours: 48, labelBn: '২ দিন (৪৮ঘ)', labelEn: '2 Days' },
  { hours: 72, labelBn: '৩ দিন (৭২ঘ)', labelEn: '3 Days' }
];

export const BloodFeedSection = () => {
  const {
    lang,
    t,
    currentUser,
    isAdmin,
    feedPosts,
    messages,
    createFeedPost,
    editFeedPost,
    addFeedComment,
    toggleFeedPostStatus,
    deleteFeedPost,
    openSmsForFeedPost,
    openReportDialog,
    showToast
  } = useApp();

  // Composer State
  const [postType, setPostType] = useState('need_blood');
  const [bloodGroup, setBloodGroup] = useState('O+');
  const [unitsNeeded, setUnitsNeeded] = useState('1');
  const [durationHours, setDurationHours] = useState(24);
  const [district, setDistrict] = useState('Dhaka');
  const [upazila, setUpazila] = useState('Savar Thana Stand');
  const [hospitalOrLocation, setHospitalOrLocation] = useState('');
  const [authorPhone, setAuthorPhone] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Feed Filter State
  const [filterType, setFilterType] = useState('all');
  const [filterGroup, setFilterGroup] = useState('all');
  const [filterDistrict, setFilterDistrict] = useState('all');
  const [feedSearch, setFeedSearch] = useState('');

  // Per-post Comment Drafts & Delete Confirmations
  const [commentDrafts, setCommentDrafts] = useState({});
  const [commentingId, setCommentingId] = useState(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);

  // Edit Post Modal State
  const [editingPost, setEditingPost] = useState(null);
  const [editBloodGroup, setEditBloodGroup] = useState('O+');
  const [editUnitsNeeded, setEditUnitsNeeded] = useState('1');
  const [editDistrict, setEditDistrict] = useState('Dhaka');
  const [editUpazila, setEditUpazila] = useState('Savar Thana Stand');
  const [editLocation, setEditLocation] = useState('');
  const [editPhone, setEditPhone] = useState('');
  const [editMessage, setEditMessage] = useState('');
  const [editDurationHours, setEditDurationHours] = useState(24);
  const [editSaving, setEditSaving] = useState(false);

  // Live clock tick for countdown labels
  const [nowMs, setNowMs] = useState(() => Date.now());
  useEffect(() => {
    const timer = setInterval(() => setNowMs(Date.now()), 30000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    if (currentUser) {
      setAuthorPhone(prev => prev || currentUser.phone);
      if (currentUser.district) setDistrict(currentUser.district);
      if (currentUser.upazila) setUpazila(currentUser.upazila);
      if (postType === 'donate_offer') {
        setBloodGroup(currentUser.bloodGroup);
      }
    }
  }, [currentUser, postType]);

  // Relative "time ago" label for feed comments
  const timeAgo = (iso) => {
    if (!iso) return '';
    const diffMin = Math.floor((Date.now() - new Date(iso).getTime()) / 60000);
    if (diffMin < 1) return lang === 'bn' ? 'এইমাত্র' : 'just now';
    if (diffMin < 60) return lang === 'bn' ? `${diffMin} মিনিট আগে` : `${diffMin}m ago`;
    const diffHr = Math.floor(diffMin / 60);
    if (diffHr < 24) return lang === 'bn' ? `${diffHr} ঘণ্টা আগে` : `${diffHr}h ago`;
    const diffDay = Math.floor(diffHr / 24);
    return lang === 'bn' ? `${diffDay} দিন আগে` : `${diffDay}d ago`;
  };

  const currentDistrictObj = BANGLADESH_DISTRICTS.find(d => d.nameEn === district);
  const upazilas = currentDistrictObj ? currentDistrictObj.upazilas : [];

  const editDistrictObj = BANGLADESH_DISTRICTS.find(d => d.nameEn === editDistrict);
  const editUpazilas = editDistrictObj ? editDistrictObj.upazilas : [];

  const myPostsCount = useMemo(
    () => (currentUser ? feedPosts.filter(p => p.authorId === currentUser.id).length : 0),
    [feedPosts, currentUser]
  );

  const filteredPosts = useMemo(() => {
    const q = feedSearch.trim().toLowerCase();
    return feedPosts.filter(p => {
      if (filterType === 'mine') {
        if (!currentUser || p.authorId !== currentUser.id) return false;
      } else if (filterType !== 'all' && p.type !== filterType) {
        return false;
      }
      if (filterGroup !== 'all' && p.bloodGroup !== filterGroup) return false;
      if (filterDistrict !== 'all' && p.district !== filterDistrict) return false;
      if (q) {
        const hay = `${p.authorName} ${p.authorMemberId} ${p.bloodGroup} ${p.hospitalOrLocation} ${p.upazila} ${p.district} ${p.message}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [feedPosts, filterType, filterGroup, filterDistrict, feedSearch, currentUser]);

  const quickMessageChips =
    postType === 'need_blood'
      ? lang === 'bn'
        ? [
            `আমার ${bloodGroup} রক্ত লাগবে, কেউ কি দিতে পারবেন? জরুরি প্রয়োজন।`,
            `অপারেশনের জন্য ${unitsNeeded || 1} ব্যাগ ${bloodGroup} রক্ত প্রয়োজন। দয়া করে দ্রুত যোগাযোগ করুন।`,
            `রোগী হাসপাতালে ভর্তি আছেন, ${bloodGroup} রক্তদাতা প্রয়োজন।`
          ]
        : [
            `Urgently need ${bloodGroup} blood. Can anyone please donate?`,
            `Need ${unitsNeeded || 1} bag(s) of ${bloodGroup} blood for an operation. Please contact ASAP.`
          ]
      : lang === 'bn'
      ? [
          `আমি ${bloodGroup} রক্ত দিতে চাই। সম্পূর্ণ সুস্থ আছি, কারো জরুরি লাগলে কল বা SMS করুন।`,
          `আমি এখন এই এলাকায় আছি, যেকোনো জরুরি রোগীর জন্য ${bloodGroup} রক্তদানে প্রস্তুত।`
        ]
      : [
          `I want to donate ${bloodGroup} blood. Healthy and available right now—call or message me if needed.`,
          `Available nearby to donate ${bloodGroup} blood for any urgent patient.`
        ];

  const handleDurationInput = (raw, setter) => {
    const parsed = parseInt(raw, 10);
    if (Number.isNaN(parsed)) {
      setter(1);
      return;
    }
    setter(Math.max(1, Math.min(72, parsed)));
  };

  const handlePublish = async (e) => {
    e.preventDefault();
    if (!message.trim()) {
      showToast(lang === 'bn' ? 'অনুগ্রহ করে আপনার পোস্টের বার্তা লিখুন।' : 'Please write your post message.', 'error');
      return;
    }

    const safeDuration = Math.max(1, Math.min(72, Math.round(Number(durationHours) || 24)));

    setSubmitting(true);
    const res = await createFeedPost({
      type: postType,
      bloodGroup,
      unitsNeeded: postType === 'need_blood' ? parseInt(unitsNeeded, 10) || 1 : undefined,
      district,
      upazila,
      hospitalOrLocation: hospitalOrLocation.trim() || `${upazila}, ${district}`,
      authorPhone: authorPhone.trim() || currentUser?.phone || '',
      message: message.trim(),
      durationHours: postType === 'need_blood' ? safeDuration : undefined
    });
    setSubmitting(false);

    if (!res.ok) {
      showToast(res.error || (lang === 'bn' ? 'পোস্ট প্রকাশ করা যায়নি।' : 'Failed to publish post.'), 'error');
      return;
    }

    setMessage('');
    setHospitalOrLocation('');
    showToast(
      lang === 'bn'
        ? 'আপনার পোস্ট সবার কাছে প্রকাশিত হয়েছে এবং সকলকে নোটিফিকেশন পাঠানো হয়েছে!'
        : 'Your post is now live for everyone!'
    );
  };

  const openEditModal = (post) => {
    setEditingPost(post);
    setEditBloodGroup(post.bloodGroup);
    setEditUnitsNeeded(String(post.unitsNeeded || 1));
    setEditDistrict(post.district || 'Dhaka');
    setEditUpazila(post.upazila || 'Savar Thana Stand');
    setEditLocation(post.hospitalOrLocation || '');
    setEditPhone(post.authorPhone || '');
    setEditMessage(post.message || '');
    setEditDurationHours(post.durationHours || 24);
  };

  const handleEditSave = async (e) => {
    e.preventDefault();
    if (!editingPost) return;
    if (editMessage.trim().length < 3) {
      showToast(lang === 'bn' ? 'অনুগ্রহ করে পোস্টের বিবরণ লিখুন।' : 'Please write post details.', 'error');
      return;
    }

    setEditSaving(true);
    const res = await editFeedPost(editingPost.id, {
      bloodGroup: editBloodGroup,
      unitsNeeded: editingPost.type === 'need_blood' ? Math.max(1, parseInt(editUnitsNeeded, 10) || 1) : undefined,
      district: editDistrict,
      upazila: editUpazila,
      hospitalOrLocation: editLocation.trim() || `${editUpazila}, ${editDistrict}`,
      authorPhone: editPhone.trim(),
      message: editMessage.trim(),
      durationHours:
        editingPost.type === 'need_blood'
          ? Math.max(1, Math.min(72, Math.round(Number(editDurationHours) || 24)))
          : undefined
    });
    setEditSaving(false);

    if (!res.ok) {
      showToast(res.error || (lang === 'bn' ? 'পোস্ট আপডেট করা যায়নি।' : 'Could not update post.'), 'error');
      return;
    }

    setEditingPost(null);
    showToast(lang === 'bn' ? 'আপনার পোস্ট সফলভাবে আপডেট করা হয়েছে!' : 'Post updated successfully!');
  };

  const handleCommentSubmit = async (postId, overrideText) => {
    const text = (overrideText ?? commentDrafts[postId] ?? '').trim();
    if (!text) return;

    setCommentingId(postId);
    const res = await addFeedComment(postId, text);
    setCommentingId(null);

    if (res.ok) {
      setCommentDrafts(prev => ({ ...prev, [postId]: '' }));
    } else {
      showToast(res.error || 'Error', 'error');
    }
  };

  const formatPostTime = (iso) => {
    try {
      const diffMs = nowMs - new Date(iso).getTime();
      const mins = Math.floor(diffMs / 60000);
      if (mins < 1) return lang === 'bn' ? 'এইমাত্র' : 'Just now';
      if (mins < 60) return lang === 'bn' ? `${mins} মিনিট আগে` : `${mins}m ago`;
      const hrs = Math.floor(mins / 60);
      if (hrs < 24) return lang === 'bn' ? `${hrs} ঘণ্টা আগে` : `${hrs}h ago`;
      return new Date(iso).toLocaleDateString();
    } catch {
      return '';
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

  return (
    <section id="feed-section" className="py-10 sm:py-14 bg-white dark:bg-slate-950 border-b border-slate-200/80 dark:border-slate-800 transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        {/* Section Title */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-bold text-rose-600 dark:text-rose-400 mb-1">
              <Sparkles className="w-3.5 h-3.5" />
              <span>
                {lang === 'bn'
                  ? 'সবার জন্য উন্মুক্ত • কারো অনুমতির প্রয়োজন নেই'
                  : 'Open Community Board • Instant Publishing'}
              </span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
              {lang === 'bn' ? 'লাইভ রক্তদান ও আবেদন পোস্ট বোর্ড' : 'Live Blood Need & Donate Feed'}
            </h2>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
              {lang === 'bn'
                ? 'রক্ত লাগলে সময় নির্ধারণ করে (১ ঘণ্টা – ৩ দিন) পোস্ট করুন; সময় শেষ হলে বা ডোনার পেলে ডিলিট হয়ে যাবে। রক্ত দিতে চাইলে সময়সীমা ছাড়াই পোস্ট করুন।'
                : 'Post blood needs with a 1h–3d auto-expiry timer, or post unlimited donor offers with full edit and delete control.'}
            </p>
          </div>
        </div>

        {/* Layout: Left/Top Instant Composer + Right/Main Live Feed */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Composer Card */}
          <div className="lg:col-span-5 bg-slate-50/80 dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
            {/* Post Type Switch Tabs */}
            <div className="grid grid-cols-2 border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
              <button
                type="button"
                onClick={() => setPostType('need_blood')}
                className={`py-3.5 px-3 text-xs sm:text-sm font-bold flex items-center justify-center gap-1.5 border-b-2 transition-colors ${
                  postType === 'need_blood'
                    ? 'border-rose-600 text-rose-600 dark:text-rose-400 bg-rose-50/50 dark:bg-rose-950/20'
                    : 'border-transparent text-slate-500 hover:text-slate-800 dark:text-slate-400'
                }`}
              >
                <Heart className="w-4 h-4 fill-current" />
                <span>{lang === 'bn' ? 'রক্ত লাগবে পোস্ট' : 'I Need Blood'}</span>
              </button>

              <button
                type="button"
                onClick={() => setPostType('donate_offer')}
                className={`py-3.5 px-3 text-xs sm:text-sm font-bold flex items-center justify-center gap-1.5 border-b-2 transition-colors ${
                  postType === 'donate_offer'
                    ? 'border-emerald-600 text-emerald-600 dark:text-emerald-400 bg-emerald-50/50 dark:bg-emerald-950/20'
                    : 'border-transparent text-slate-500 hover:text-slate-800 dark:text-slate-400'
                }`}
              >
                <HeartHandshake className="w-4 h-4" />
                <span>{lang === 'bn' ? 'রক্ত দিতে চাই পোস্ট' : 'I Want to Donate'}</span>
              </button>
            </div>

            <form onSubmit={handlePublish} className="p-4 sm:p-5 space-y-4">
              {/* Blood Group & Units */}
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center gap-1">
                    <Droplets className="w-3.5 h-3.5 text-rose-600" />
                    <span>
                      {postType === 'need_blood'
                        ? lang === 'bn'
                          ? 'কোন গ্রুপের রক্ত লাগবে?'
                          : 'Required Blood Group'
                        : lang === 'bn'
                        ? 'আপনি কোন গ্রুপের রক্ত দেবেন?'
                        : 'Your Blood Group'}
                    </span>
                  </label>
                  {postType === 'need_blood' && (
                    <div className="flex items-center gap-1.5 text-xs">
                      <span className="text-slate-500 dark:text-slate-400">
                        {lang === 'bn' ? 'ব্যাগ:' : 'Bags:'}
                      </span>
                      <input
                        type="number"
                        min="1"
                        max="20"
                        value={unitsNeeded}
                        onChange={e => setUnitsNeeded(e.target.value)}
                        className="w-12 px-1.5 py-0.5 text-center font-bold bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-md"
                      />
                    </div>
                  )}
                </div>

                <div className="grid grid-cols-4 gap-1.5">
                  {BLOOD_GROUPS.map(bg => (
                    <button
                      key={bg}
                      type="button"
                      onClick={() => setBloodGroup(bg)}
                      className={`py-2 rounded-lg text-xs font-extrabold border transition-all ${
                        bloodGroup === bg
                          ? postType === 'need_blood'
                            ? 'bg-rose-600 text-white border-rose-600 shadow-xs'
                            : 'bg-emerald-600 text-white border-emerald-600 shadow-xs'
                          : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-rose-400'
                      }`}
                    >
                      {bg}
                    </button>
                  ))}
                </div>
              </div>

              {/* Expiry Timer (ONLY for "রক্ত লাগবে" posts: Min 1h, Max 3 days / 72h) */}
              {postType === 'need_blood' ? (
                <div className="p-3 rounded-xl bg-rose-50/70 dark:bg-rose-950/20 border border-rose-200/80 dark:border-rose-900/50 space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <label className="text-xs font-bold text-rose-900 dark:text-rose-200 flex items-center gap-1.5">
                      <Timer className="w-3.5 h-3.5 text-rose-600" />
                      <span>
                        {lang === 'bn' ? 'পোস্টের সময়সীমা (অটো-ডিলিট)' : 'Auto-Delete Timer (1h – 3d)'}
                      </span>
                    </label>
                    <div className="flex items-center gap-1 text-xs">
                      <input
                        type="number"
                        min={1}
                        max={72}
                        value={durationHours}
                        onChange={e => handleDurationInput(e.target.value, setDurationHours)}
                        className="w-14 px-1.5 py-0.5 text-center font-bold bg-white dark:bg-slate-800 border border-rose-300 dark:border-rose-700 rounded-md text-rose-700 dark:text-rose-300"
                      />
                      <span className="text-[11px] font-semibold text-rose-700 dark:text-rose-300">
                        {lang === 'bn' ? 'ঘণ্টা' : 'hrs'}
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-1.5">
                    {DURATION_PRESETS.map(p => (
                      <button
                        key={p.hours}
                        type="button"
                        onClick={() => setDurationHours(p.hours)}
                        className={`px-2 py-1 rounded-lg text-[11px] font-bold border transition-colors ${
                          durationHours === p.hours
                            ? 'bg-rose-600 text-white border-rose-600'
                            : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-rose-400'
                        }`}
                      >
                        {lang === 'bn' ? p.labelBn : p.labelEn}
                      </button>
                    ))}
                  </div>

                  <p className="text-[11px] text-rose-700/90 dark:text-rose-300/90 leading-snug">
                    {lang === 'bn'
                      ? 'সর্বনিম্ন ১ ঘণ্টা থেকে সর্বোচ্চ ৩ দিন (৭২ ঘণ্টা)। সময় শেষ হলে পোস্ট অটোমেটিক ডিলিট হবে, অথবা ডোনার পেলে আপনি নিজেও মুছতে পারবেন।'
                      : 'Min 1 hour to Max 3 days (72h). Automatically deleted once expired, or delete/edit anytime.'}
                  </p>
                </div>
              ) : (
                <div className="p-3 rounded-xl bg-emerald-50/70 dark:bg-emerald-950/20 border border-emerald-200/80 dark:border-emerald-900/50 flex items-start gap-2">
                  <InfinityIcon className="w-4 h-4 text-emerald-600 dark:text-emerald-400 flex-shrink-0 mt-0.5" />
                  <p className="text-[11px] font-medium text-emerald-800 dark:text-emerald-200 leading-snug">
                    {lang === 'bn'
                      ? 'রক্তদানের পোস্টে কোনো অটো-ডিলিট সময় নেই। আপনি চাইলে পরে যেকোনো সময় নিজের পোস্ট এডিট বা ডিলিট করতে পারবেন।'
                      : 'Donor offers have no expiration timer—they stay active until you edit or delete them.'}
                  </p>
                </div>
              )}

              {/* District & Upazila */}
              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">
                    {t('selectDistrict')}
                  </label>
                  <select
                    value={district}
                    onChange={e => {
                      setDistrict(e.target.value);
                      const found = BANGLADESH_DISTRICTS.find(d => d.nameEn === e.target.value);
                      if (found && found.upazilas.length > 0) setUpazila(found.upazilas[0].nameEn);
                    }}
                    className="w-full px-2.5 py-2 text-xs bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-rose-500 focus:outline-none"
                  >
                    {BANGLADESH_DISTRICTS.map(d => (
                      <option key={d.nameEn} value={d.nameEn}>
                        {lang === 'bn' ? d.nameBn : d.nameEn}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">
                    {t('selectUpazila')}
                  </label>
                  <select
                    value={upazila}
                    onChange={e => setUpazila(e.target.value)}
                    className="w-full px-2.5 py-2 text-xs bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-rose-500 focus:outline-none"
                  >
                    {upazilas.map(u => (
                      <option key={u.nameEn} value={u.nameEn}>
                        {lang === 'bn' ? u.nameBn : u.nameEn}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Hospital/Place & Phone */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">
                    {postType === 'need_blood'
                      ? lang === 'bn'
                        ? 'হাসপাতাল / স্থান'
                        : 'Hospital / Location'
                      : lang === 'bn'
                      ? 'আপনার বর্তমান এলাকা'
                      : 'Your Current Area'}
                  </label>
                  <input
                    type="text"
                    value={hospitalOrLocation}
                    onChange={e => setHospitalOrLocation(e.target.value)}
                    placeholder={
                      postType === 'need_blood'
                        ? lang === 'bn'
                          ? 'যেমন: এনাম মেডিকেল, সাভার'
                          : 'e.g. Enam Medical'
                        : lang === 'bn'
                        ? 'যেমন: সাভার থানা স্ট্যান্ড'
                        : 'e.g. Savar Thana Stand'
                    }
                    className="w-full px-3 py-2 text-xs bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-rose-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">
                    {lang === 'bn' ? 'যোগাযোগ নম্বর' : 'Contact Phone'}
                  </label>
                  <input
                    type="tel"
                    value={authorPhone}
                    onChange={e => setAuthorPhone(e.target.value)}
                    placeholder="01XXXXXXXXX"
                    className="w-full px-3 py-2 text-xs bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-rose-500 focus:outline-none"
                  />
                  <p className="flex items-center gap-1 mt-1 text-[10px] text-slate-500 dark:text-slate-400">
                    <Lock className="w-3 h-3" />
                    <span>
                      {lang === 'bn'
                        ? 'এই নম্বর পোস্টে গোপন থাকবে — অন্যেরা শুধু ভেতরের SMS দিয়ে যোগাযোগ করবে'
                        : 'This number stays hidden on the post — others contact via in-website SMS only'}
                    </span>
                  </p>
                </div>
              </div>

              {/* Message + Quick Fill Chips */}
              <div className="space-y-2">
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300">
                  {postType === 'need_blood'
                    ? lang === 'bn'
                      ? 'আবেদনের বিস্তারিত লিখুন *'
                      : 'Request Details *'
                    : lang === 'bn'
                    ? 'রক্তদানের বার্তা লিখুন *'
                    : 'Donor Offer Message *'}
                </label>

                <div className="flex flex-wrap gap-1.5">
                  {quickMessageChips.map((chip, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setMessage(chip)}
                      className="text-[11px] px-2.5 py-1 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:border-rose-400 hover:text-rose-600 transition-colors text-left"
                    >
                      + {chip.slice(0, 42)}...
                    </button>
                  ))}
                </div>

                <textarea
                  rows={3}
                  required
                  value={message}
                  onChange={e => setMessage(e.target.value)}
                  placeholder={
                    postType === 'need_blood'
                      ? lang === 'bn'
                        ? 'যেমন: আমার O+ রক্ত লাগবে, কেউ দিতে পারবেন কিনা জানাবেন...'
                        : 'Write your blood request message...'
                      : lang === 'bn'
                      ? 'যেমন: আমি রক্ত দিতে চাই, সাভার এলাকায় আছি, কারো লাগলে জানান...'
                      : 'Write your blood donation availability...'
                  }
                  className="w-full px-3.5 py-2.5 text-sm bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-rose-500 focus:outline-none"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className={`w-full py-3 px-4 rounded-xl text-white text-sm font-bold shadow-md flex items-center justify-center gap-2 transition-colors disabled:opacity-60 ${
                  postType === 'need_blood'
                    ? 'bg-rose-600 hover:bg-rose-700 shadow-rose-600/20'
                    : 'bg-emerald-600 hover:bg-emerald-700 shadow-emerald-600/20'
                }`}
              >
                <Send className="w-4 h-4" />
                <span>
                  {submitting
                    ? lang === 'bn'
                      ? 'প্রকাশ হচ্ছে...'
                      : 'Publishing...'
                    : lang === 'bn'
                    ? 'সবার জন্য পোস্ট প্রকাশ করুন'
                    : 'Publish Post to Everyone'}
                </span>
              </button>
            </form>
          </div>

          {/* Live Feed Column */}
          <div className="lg:col-span-7 space-y-4">
            {/* Feed Filters */}
            <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-2.5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                <div className="flex items-center gap-1.5 flex-wrap">
                  <button
                    type="button"
                    onClick={() => setFilterType('all')}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors ${
                      filterType === 'all'
                        ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-900'
                        : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700'
                    }`}
                  >
                    {lang === 'bn' ? `সকল (${feedPosts.length})` : `All (${feedPosts.length})`}
                  </button>
                  <button
                    type="button"
                    onClick={() => setFilterType('need_blood')}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors ${
                      filterType === 'need_blood'
                        ? 'bg-rose-600 text-white'
                        : 'bg-white dark:bg-slate-800 text-rose-600 dark:text-rose-400 border border-slate-200 dark:border-slate-700'
                    }`}
                  >
                    {lang === 'bn' ? 'রক্ত লাগবে' : 'Need Blood'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setFilterType('donate_offer')}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors ${
                      filterType === 'donate_offer'
                        ? 'bg-emerald-600 text-white'
                        : 'bg-white dark:bg-slate-800 text-emerald-600 dark:text-emerald-400 border border-slate-200 dark:border-slate-700'
                    }`}
                  >
                    {lang === 'bn' ? 'রক্ত দিতে চান' : 'Donate Offers'}
                  </button>
                  {currentUser && (
                    <button
                      type="button"
                      onClick={() => setFilterType('mine')}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors ${
                        filterType === 'mine'
                          ? 'bg-indigo-600 text-white'
                          : 'bg-white dark:bg-slate-800 text-indigo-600 dark:text-indigo-400 border border-slate-200 dark:border-slate-700'
                      }`}
                    >
                      {lang === 'bn' ? `আমার পোস্ট (${myPostsCount})` : `My Posts (${myPostsCount})`}
                    </button>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                <div className="relative">
                  <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    value={feedSearch}
                    onChange={e => setFeedSearch(e.target.value)}
                    placeholder={lang === 'bn' ? 'হাসপাতাল, এলাকা বা নাম খুঁজুন...' : 'Search hospital, area, name...'}
                    className="w-full pl-8 pr-3 py-1.5 text-xs bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-rose-500"
                  />
                </div>

                <select
                  value={filterDistrict}
                  onChange={e => setFilterDistrict(e.target.value)}
                  className="px-2.5 py-1.5 text-xs font-semibold bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-rose-500"
                >
                  <option value="all">{lang === 'bn' ? 'সকল জেলা (৬৪টি)' : 'All Districts (64)'}</option>
                  {BANGLADESH_DISTRICTS.map(d => (
                    <option key={d.nameEn} value={d.nameEn}>
                      {lang === 'bn' ? d.nameBn : d.nameEn}
                    </option>
                  ))}
                </select>

                <select
                  value={filterGroup}
                  onChange={e => setFilterGroup(e.target.value)}
                  className="px-2.5 py-1.5 text-xs font-bold bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-rose-500"
                >
                  <option value="all">{lang === 'bn' ? 'সকল রক্তের গ্রুপ' : 'All Blood Groups'}</option>
                  {BLOOD_GROUPS.map(bg => (
                    <option key={bg} value={bg}>
                      {bg}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Posts List */}
            {filteredPosts.length === 0 ? (
              <div className="p-10 rounded-2xl border border-dashed border-slate-200 dark:border-slate-800 text-center space-y-2">
                <p className="text-sm font-semibold text-slate-700 dark:text-slate-300">
                  {feedPosts.length === 0
                    ? lang === 'bn'
                      ? 'এখনো কোনো পোস্ট নেই — আপনিই প্রথম পোস্ট করুন!'
                      : 'No posts yet — publish the first post right now!'
                    : lang === 'bn'
                    ? 'এই ফিল্টারে কোনো পোস্ট পাওয়া যায়নি।'
                    : 'No posts match the current filter.'}
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {feedPosts.length === 0
                    ? lang === 'bn'
                      ? 'বাম পাশের ফরম থেকে "রক্ত লাগবে" অথবা "রক্ত দিতে চাই" পোস্ট করলে সবাই তাৎক্ষণিক দেখতে পাবে।'
                      : 'Use the form to publish a blood request or donor offer visible to all members.'
                    : lang === 'bn'
                    ? 'ফিল্টার পরিবর্তন করে আবার দেখুন।'
                    : 'Try resetting your filters.'}
                </p>
                {feedPosts.length > 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      setFilterType('all');
                      setFilterGroup('all');
                      setFilterDistrict('all');
                      setFeedSearch('');
                    }}
                    className="mt-2 inline-flex items-center px-3 py-1.5 rounded-lg text-xs font-bold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-200"
                  >
                    {lang === 'bn' ? 'সব ফিল্টার রিসেট করুন' : 'Reset Filters'}
                  </button>
                )}
              </div>
            ) : (
              <div className="space-y-4">
                {filteredPosts.map(post => {
                  const isNeed = post.type === 'need_blood';
                  const isFulfilled = post.status === 'fulfilled';
                  const isMyPost = Boolean(currentUser && currentUser.id === post.authorId);
                  const canManage = isAdmin || isMyPost;
                  const postSms = messages.filter(m => m.requestId === post.id);
                  const postUnreadCount = postSms.filter(
                    m =>
                      currentUser &&
                      (m.recipientId === currentUser.id || (isAdmin && m.recipientId === 'user-coordinator')) &&
                      m.senderId !== currentUser.id &&
                      !m.readByRecipient
                  ).length;
                  const remainingLabel = isNeed ? formatRemainingTime(post.expiresAt) : null;

                  return (
                    <article
                      key={post.id}
                      className={`rounded-2xl border bg-white dark:bg-slate-900 shadow-xs overflow-hidden transition-all ${
                        isFulfilled
                          ? 'border-slate-200 dark:border-slate-800 opacity-80'
                          : isNeed
                          ? 'border-rose-200 dark:border-rose-900/60'
                          : 'border-emerald-200 dark:border-emerald-900/60'
                      }`}
                    >
                      {/* Top Color Indicator Strip */}
                      <div className={`h-1 w-full ${isFulfilled ? 'bg-slate-300 dark:bg-slate-700' : isNeed ? 'bg-rose-600' : 'bg-emerald-600'}`} />

                      <div className="p-4 sm:p-5 space-y-3.5">
                        {/* Post Header */}
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex items-center gap-3 min-w-0">
                            <div
                              className={`w-12 h-12 rounded-xl flex flex-col items-center justify-center font-black text-white shadow-xs flex-shrink-0 ${
                                isNeed ? 'bg-rose-600' : 'bg-emerald-600'
                              }`}
                            >
                              <span className="text-base leading-none">{post.bloodGroup}</span>
                              {post.unitsNeeded && (
                                <span className="text-[9px] font-semibold mt-0.5 opacity-90">
                                  {post.unitsNeeded} {lang === 'bn' ? 'ব্যাগ' : 'Bag'}
                                </span>
                              )}
                            </div>

                            <div className="min-w-0">
                              <div className="flex items-center gap-1.5 flex-wrap">
                                <span className="font-bold text-sm text-slate-900 dark:text-white truncate">
                                  {post.authorName}
                                </span>
                                <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                                  ID: {post.authorMemberId}
                                </span>
                                <span
                                  className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                                    isFulfilled
                                      ? 'bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                                      : isNeed
                                      ? 'bg-rose-100 dark:bg-rose-950 text-rose-700 dark:text-rose-300'
                                      : 'bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300'
                                  }`}
                                >
                                  {isFulfilled
                                    ? lang === 'bn'
                                      ? 'সম্পন্ন হয়েছে'
                                      : 'Fulfilled'
                                    : isNeed
                                    ? lang === 'bn'
                                      ? 'রক্ত লাগবে'
                                      : 'Need Blood'
                                    : lang === 'bn'
                                    ? 'রক্ত দিতে চান'
                                    : 'Donate Offer'}
                                </span>
                                {remainingLabel && (
                                  <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300 border border-amber-200/80 dark:border-amber-800/60">
                                    <Timer className="w-3 h-3" />
                                    <span>{remainingLabel}</span>
                                  </span>
                                )}
                                {post.updatedAt && (
                                  <span className="text-[10px] text-slate-400">
                                    ({lang === 'bn' ? 'সম্পাদিত' : 'Edited'})
                                  </span>
                                )}
                              </div>

                              <div className="mt-1 flex items-center gap-3 text-[11px] text-slate-500 dark:text-slate-400 flex-wrap">
                                <span className="inline-flex items-center gap-1">
                                  <MapPin className="w-3 h-3 text-rose-500" />
                                  {post.hospitalOrLocation} ({post.upazila}, {post.district})
                                </span>
                                <span className="inline-flex items-center gap-1">
                                  <Clock className="w-3 h-3" />
                                  {formatPostTime(post.createdAt)}
                                </span>
                              </div>
                            </div>
                          </div>

                          {/* Owner / Admin quick actions */}
                          {canManage && (
                            <div className="flex items-center gap-1 flex-shrink-0">
                              <button
                                type="button"
                                onClick={() => openEditModal(post)}
                                className="p-1.5 rounded-lg text-slate-500 hover:text-indigo-600 hover:bg-indigo-50 dark:hover:bg-indigo-950/40"
                                title={lang === 'bn' ? 'পোস্ট এডিট করুন' : 'Edit Post'}
                              >
                                <Pencil className="w-4 h-4" />
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  toggleFeedPostStatus(post.id, isFulfilled ? 'open' : 'fulfilled')
                                }
                                className="p-1.5 rounded-lg text-emerald-600 hover:bg-emerald-50 dark:hover:bg-emerald-950/40"
                                title={
                                  isFulfilled
                                    ? lang === 'bn'
                                      ? 'আবার সক্রিয় করুন'
                                      : 'Reopen'
                                    : lang === 'bn'
                                    ? 'ডোনার পেয়েছি / সম্পন্ন'
                                    : 'Mark Fulfilled'
                                }
                              >
                                <CheckCircle2 className="w-4 h-4" />
                              </button>
                              {confirmDeleteId === post.id ? (
                                <div className="flex items-center gap-1 bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-800 rounded-lg px-1.5 py-0.5">
                                  <button
                                    type="button"
                                    onClick={() => {
                                      deleteFeedPost(post.id);
                                      setConfirmDeleteId(null);
                                      showToast(lang === 'bn' ? 'পোস্ট মুছে ফেলা হয়েছে।' : 'Post deleted.');
                                    }}
                                    className="text-[11px] font-bold text-rose-600 hover:underline px-1"
                                  >
                                    {lang === 'bn' ? 'মুছুন?' : 'Delete?'}
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => setConfirmDeleteId(null)}
                                    className="text-[11px] text-slate-500 hover:text-slate-700 px-1"
                                  >
                                    {lang === 'bn' ? 'না' : 'No'}
                                  </button>
                                </div>
                              ) : (
                                <button
                                  type="button"
                                  onClick={() => setConfirmDeleteId(post.id)}
                                  className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40"
                                  title={lang === 'bn' ? 'পোস্ট মুছুন' : 'Delete Post'}
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              )}
                            </div>
                          )}
                        </div>

                        {/* Post Message Body */}
                        <p className="text-sm text-slate-800 dark:text-slate-200 leading-relaxed whitespace-pre-wrap">
                          {post.message}
                        </p>

                        {/* Action Buttons */}
                        <div className="flex flex-wrap items-center gap-2 pt-1">
                          <button
                            type="button"
                            onClick={() => openSmsForFeedPost(post)}
                            className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-white text-xs font-bold shadow-xs transition-colors ${
                              isMyPost
                                ? 'bg-indigo-600 hover:bg-indigo-700'
                                : 'bg-blue-600 hover:bg-blue-700'
                            }`}
                          >
                            <MessageSquareText className="w-3.5 h-3.5" />
                            <span>
                              {isMyPost
                                ? lang === 'bn'
                                  ? `এই পোস্টের SMS দেখুন${postSms.length > 0 ? ` (${postSms.length})` : ''}`
                                  : `View Post SMS${postSms.length > 0 ? ` (${postSms.length})` : ''}`
                                : isNeed
                                ? lang === 'bn'
                                  ? 'রক্ত দিতে SMS করুন'
                                  : 'SMS to Donate'
                                : lang === 'bn'
                                ? 'রক্ত নিতে SMS করুন'
                                : 'SMS to Request'}
                            </span>
                            {postUnreadCount > 0 && (
                              <span className="ml-0.5 px-1.5 py-0.5 rounded-full bg-rose-500 text-white text-[10px] font-extrabold leading-none">
                                {postUnreadCount}
                              </span>
                            )}
                          </button>

                          {isMyPost ? (
                            <a
                              href={`tel:${post.authorPhone}`}
                              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 dark:bg-white dark:hover:bg-slate-100 text-white dark:text-slate-900 text-xs font-bold shadow-xs transition-colors"
                            >
                              <Phone className="w-3.5 h-3.5 text-rose-500" />
                              <span>{post.authorPhone}</span>
                            </a>
                          ) : (
                            <div
                              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 text-xs font-bold border border-slate-200 dark:border-slate-700"
                              title={
                                lang === 'bn'
                                  ? 'গোপনীয়তার জন্য নম্বর লুকানো আছে — ভেতরের SMS ব্যবহার করুন'
                                  : 'Number hidden for privacy — use in-website SMS'
                              }
                            >
                              <Lock className="w-3.5 h-3.5" />
                              <span>{maskPhone(post.authorPhone)}</span>
                              <span className="text-[10px] font-semibold text-slate-400">
                                {lang === 'bn' ? 'গোপন' : 'hidden'}
                              </span>
                            </div>
                          )}

                          {/* Report / safety */}
                          <button
                            type="button"
                            onClick={() =>
                              openReportDialog({
                                targetType: 'feed',
                                targetId: post.id,
                                targetLabel: `${isNeed ? (lang === 'bn' ? 'রক্ত লাগবে' : 'Need blood') : lang === 'bn' ? 'রক্ত দিতে চাই' : 'Donate offer'} — ${post.authorName} (${post.bloodGroup})`,
                              })
                            }
                            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-rose-50 hover:bg-rose-100 dark:bg-rose-950/40 dark:hover:bg-rose-950/70 text-rose-700 dark:text-rose-300 text-xs font-bold border border-rose-200 dark:border-rose-900 transition-colors"
                            title={lang === 'bn' ? 'প্রতারণা বা সমস্যা রিপোর্ট করুন' : 'Report a scam or problem'}
                          >
                            <ShieldAlert className="w-3.5 h-3.5" />
                            <span>{lang === 'bn' ? 'রিপোর্ট' : 'Report'}</span>
                          </button>
                        </div>

                        {/* Safety note */}
                        {!isMyPost && (
                          <p className="flex items-start gap-1.5 text-[11px] text-amber-700 dark:text-amber-400 bg-amber-50/70 dark:bg-amber-950/20 border border-amber-200/70 dark:border-amber-900/50 rounded-lg px-2.5 py-1.5">
                            <ShieldAlert className="w-3.5 h-3.5 flex-shrink-0 mt-0.5" />
                            <span>
                              {lang === 'bn'
                                ? 'সতর্কতা: কেউ রক্ত দেওয়ার জন্য আগে টাকা চাইলে কখনো টাকা পাঠাবেন না। শুধু ওয়েবসাইটের ভেতরের SMS-এ যোগাযোগ করুন।'
                                : 'Warning: never send money if someone asks for payment before donating. Only contact through in-website SMS.'}
                            </span>
                          </p>
                        )}

                        {/* Public Comments / Replies Section */}
                        <div className="pt-3 border-t border-slate-100 dark:border-slate-800 space-y-2.5">
                          {/* Header with live count */}
                          <div className="flex items-center gap-1.5">
                            <MessageCircle className="w-3.5 h-3.5 text-slate-400" />
                            <span className="text-[11px] font-bold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                              {lang === 'bn' ? 'মন্তব্য ও সাড়া' : 'Comments & Replies'}
                            </span>
                            {post.comments.length > 0 && (
                              <span className="px-1.5 py-0.5 rounded-full bg-rose-50 dark:bg-rose-950/50 text-[10px] font-bold text-rose-600 dark:text-rose-400">
                                {post.comments.length}
                              </span>
                            )}
                          </div>

                          {post.comments.length === 0 ? (
                            <p className="text-[11px] italic text-slate-400 dark:text-slate-500">
                              {lang === 'bn'
                                ? 'এখনো কোনো মন্তব্য নেই — আপনিই প্রথম সাড়া দিন।'
                                : 'No comments yet — be the first to reply.'}
                            </p>
                          ) : (
                            <div className="max-h-52 overflow-y-auto pr-1.5 space-y-2.5">
                              {[...post.comments].reverse().map(c => (
                                <div key={c.id} className="flex items-start gap-2.5">
                                  <div className="w-7 h-7 rounded-full bg-gradient-to-br from-rose-500 to-rose-600 text-white text-[11px] font-bold flex items-center justify-center flex-shrink-0 shadow-sm">
                                    {(c.authorName || '?').trim().charAt(0).toUpperCase()}
                                  </div>
                                  <div className="flex-1 min-w-0">
                                    <div className="flex items-center flex-wrap gap-x-1.5 gap-y-0.5">
                                      <span className="text-[12px] font-bold text-slate-900 dark:text-white">
                                        {c.authorName}
                                      </span>
                                      {c.authorMemberId && (
                                        <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400">
                                          {c.authorMemberId}
                                        </span>
                                      )}
                                      {c.authorBloodGroup && (
                                        <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-full bg-rose-50 dark:bg-rose-950/50 text-rose-600 dark:text-rose-400 border border-rose-100 dark:border-rose-900">
                                          {c.authorBloodGroup}
                                        </span>
                                      )}
                                      {c.createdAt && (
                                        <span className="text-[10px] text-slate-400 dark:text-slate-500 ml-auto whitespace-nowrap">
                                          {timeAgo(c.createdAt)}
                                        </span>
                                      )}
                                    </div>
                                    <p className="text-[12px] text-slate-700 dark:text-slate-300 leading-relaxed mt-0.5 break-words">
                                      {c.text}
                                    </p>
                                  </div>
                                </div>
                              ))}
                            </div>
                          )}

                          {/* Quick Response + Inline Comment Form */}
                          <div className="flex flex-col sm:flex-row gap-2">
                            <div className="flex items-center gap-1.5 flex-1">
                              <input
                                type="text"
                                value={commentDrafts[post.id] || ''}
                                onChange={e =>
                                  setCommentDrafts(prev => ({ ...prev, [post.id]: e.target.value }))
                                }
                                onKeyDown={e => {
                                  if (e.key === 'Enter') {
                                    e.preventDefault();
                                    handleCommentSubmit(post.id);
                                  }
                                }}
                                placeholder={
                                  lang === 'bn'
                                    ? 'মন্তব্য বা সাড়া লিখুন (সবার জন্য দৃশ্যমান)...'
                                    : 'Write a public reply...'
                                }
                                className="flex-1 px-3 py-2 text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-rose-500 focus:outline-none"
                              />
                              <button
                                type="button"
                                disabled={commentingId === post.id || !(commentDrafts[post.id] || '').trim()}
                                onClick={() => handleCommentSubmit(post.id)}
                                className="px-3 py-2 rounded-xl bg-slate-900 dark:bg-slate-700 hover:bg-slate-800 disabled:opacity-40 text-white text-xs font-bold flex items-center gap-1 flex-shrink-0"
                              >
                                <MessageSquarePlus className="w-3.5 h-3.5" />
                                <span>{lang === 'bn' ? 'মন্তব্য' : 'Reply'}</span>
                              </button>
                            </div>

                            {!isFulfilled && (
                              <button
                                type="button"
                                disabled={commentingId === post.id}
                                onClick={() =>
                                  handleCommentSubmit(
                                    post.id,
                                    isNeed
                                      ? lang === 'bn'
                                        ? `আমি রক্ত দিতে পারব (${currentUser?.bloodGroup || ''})! অনুগ্রহ করে কল বা ওয়েবসাইটে SMS করুন।`
                                        : `I can donate (${currentUser?.bloodGroup || ''})! Please call or website SMS me.`
                                      : lang === 'bn'
                                      ? `আমার রোগীর ${post.bloodGroup} রক্ত প্রয়োজন! অনুগ্রহ করে কল বা ওয়েবসাইটে SMS করুন।`
                                      : `My patient needs ${post.bloodGroup} blood! Please call or website SMS me.`
                                  )
                                }
                                className={`px-3 py-2 rounded-xl border text-xs font-bold inline-flex items-center justify-center gap-1 flex-shrink-0 transition-colors ${
                                  isNeed
                                    ? 'bg-rose-50 hover:bg-rose-100 dark:bg-rose-950/50 dark:hover:bg-rose-900/60 text-rose-700 dark:text-rose-300 border-rose-200 dark:border-rose-800'
                                    : 'bg-emerald-50 hover:bg-emerald-100 dark:bg-emerald-950/50 dark:hover:bg-emerald-900/60 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800'
                                }`}
                              >
                                <Check className="w-3.5 h-3.5" />
                                <span>
                                  {isNeed
                                    ? lang === 'bn'
                                      ? 'আমি রক্ত দিতে পারব'
                                      : 'I Can Donate'
                                    : lang === 'bn'
                                    ? 'আমার রক্ত লাগবে'
                                    : 'I Need Blood'}
                                </span>
                              </button>
                            )}
                          </div>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Edit Post Modal */}
      {editingPost && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/75 backdrop-blur-sm overflow-y-auto">
          <div className="relative w-full max-w-lg bg-white dark:bg-slate-900 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden my-auto flex flex-col max-h-[90dvh]">
            <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between bg-slate-50 dark:bg-slate-850">
              <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <Pencil className="w-4 h-4 text-indigo-600" />
                <span>
                  {editingPost.type === 'need_blood'
                    ? lang === 'bn'
                      ? 'রক্ত লাগবে পোস্ট এডিট করুন'
                      : 'Edit Blood Need Post'
                    : lang === 'bn'
                    ? 'রক্তদানের পোস্ট এডিট করুন'
                    : 'Edit Donate Offer Post'}
                </span>
              </h3>
              <button
                type="button"
                onClick={() => setEditingPost(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleEditSave} className="p-5 space-y-4 overflow-y-auto">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">
                    {t('selectBloodGroup')}
                  </label>
                  <select
                    value={editBloodGroup}
                    onChange={e => setEditBloodGroup(e.target.value)}
                    className="w-full px-3 py-2 text-sm font-bold text-rose-600 dark:text-rose-400 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl"
                  >
                    {BLOOD_GROUPS.map(bg => (
                      <option key={bg} value={bg}>
                        {bg}
                      </option>
                    ))}
                  </select>
                </div>

                {editingPost.type === 'need_blood' ? (
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">
                      {t('unitsCount')}
                    </label>
                    <input
                      type="number"
                      min="1"
                      max="20"
                      value={editUnitsNeeded}
                      onChange={e => setEditUnitsNeeded(e.target.value)}
                      className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl"
                    />
                  </div>
                ) : (
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">
                      {lang === 'bn' ? 'যোগাযোগ নম্বর' : 'Phone'}
                    </label>
                    <input
                      type="tel"
                      value={editPhone}
                      onChange={e => setEditPhone(e.target.value)}
                      className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl"
                    />
                  </div>
                )}
              </div>

              {editingPost.type === 'need_blood' && (
                <div className="p-3 rounded-xl bg-rose-50/70 dark:bg-rose-950/20 border border-rose-200/80 dark:border-rose-900/50 space-y-2">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-bold text-rose-900 dark:text-rose-200 flex items-center gap-1.5">
                      <Timer className="w-3.5 h-3.5 text-rose-600" />
                      <span>
                        {lang === 'bn' ? 'নতুন সময়সীমা সেট করুন (১–৭২ ঘণ্টা)' : 'Reset Timer (1–72h)'}
                      </span>
                    </label>
                    <input
                      type="number"
                      min={1}
                      max={72}
                      value={editDurationHours}
                      onChange={e => handleDurationInput(e.target.value, setEditDurationHours)}
                      className="w-16 px-2 py-0.5 text-xs text-center font-bold bg-white dark:bg-slate-800 border border-rose-300 dark:border-rose-700 rounded-md"
                    />
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {DURATION_PRESETS.map(p => (
                      <button
                        key={p.hours}
                        type="button"
                        onClick={() => setEditDurationHours(p.hours)}
                        className={`px-2 py-1 rounded-lg text-[11px] font-bold border ${
                          editDurationHours === p.hours
                            ? 'bg-rose-600 text-white border-rose-600'
                            : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700'
                        }`}
                      >
                        {lang === 'bn' ? p.labelBn : p.labelEn}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">
                    {t('selectDistrict')}
                  </label>
                  <select
                    value={editDistrict}
                    onChange={e => {
                      setEditDistrict(e.target.value);
                      const found = BANGLADESH_DISTRICTS.find(d => d.nameEn === e.target.value);
                      if (found && found.upazilas.length > 0) setEditUpazila(found.upazilas[0].nameEn);
                    }}
                    className="w-full px-3 py-2 text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl"
                  >
                    {BANGLADESH_DISTRICTS.map(d => (
                      <option key={d.nameEn} value={d.nameEn}>
                        {lang === 'bn' ? d.nameBn : d.nameEn}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">
                    {t('selectUpazila')}
                  </label>
                  <select
                    value={editUpazila}
                    onChange={e => setEditUpazila(e.target.value)}
                    className="w-full px-3 py-2 text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl"
                  >
                    {editUpazilas.map(u => (
                      <option key={u.nameEn} value={u.nameEn}>
                        {lang === 'bn' ? u.nameBn : u.nameEn}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">
                    {lang === 'bn' ? 'হাসপাতাল / এলাকা' : 'Hospital / Location'}
                  </label>
                  <input
                    type="text"
                    value={editLocation}
                    onChange={e => setEditLocation(e.target.value)}
                    className="w-full px-3 py-2 text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl"
                  />
                </div>
                {editingPost.type === 'need_blood' && (
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">
                      {lang === 'bn' ? 'যোগাযোগ নম্বর' : 'Contact Phone'}
                    </label>
                    <input
                      type="tel"
                      value={editPhone}
                      onChange={e => setEditPhone(e.target.value)}
                      className="w-full px-3 py-2 text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl"
                    />
                  </div>
                )}
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">
                  {lang === 'bn' ? 'বিস্তারিত বার্তা *' : 'Message *'}
                </label>
                <textarea
                  rows={3}
                  required
                  value={editMessage}
                  onChange={e => setEditMessage(e.target.value)}
                  className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl"
                />
              </div>

              <div className="pt-2 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setEditingPost(null)}
                  className="px-4 py-2 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl"
                >
                  {t('close')}
                </button>
                <button
                  type="submit"
                  disabled={editSaving}
                  className="px-5 py-2 text-xs font-bold bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl shadow-sm disabled:opacity-60"
                >
                  {editSaving
                    ? lang === 'bn'
                      ? 'সংরক্ষণ হচ্ছে...'
                      : 'Saving...'
                    : lang === 'bn'
                    ? 'পরিবর্তন সেভ করুন'
                    : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </section>
  );
};
