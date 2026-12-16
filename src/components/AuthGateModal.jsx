import { useState } from 'react';
import { useApp } from '../context/AppContext';
import { BANGLADESH_DISTRICTS } from '../data/bangladeshLocations';
import {
  Heart,
  UserPlus,
  LogIn,
  Phone,
  Lock,
  User,
  MapPin,
  Droplets,
  ShieldCheck,
  Globe,
  Sun,
  Moon,
  Eye,
  EyeOff,
  CheckCircle2
} from 'lucide-react';

const BLOOD_GROUPS = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];

export const AuthGateModal = () => {
  const {
    lang,
    setLang,
    theme,
    toggleTheme,
    currentUser,
    isAuthLoading,
    registerUser,
    loginUser,
    showToast
  } = useApp();

  const [mode, setMode] = useState('register');

  // Register fields
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [bloodGroup, setBloodGroup] = useState('O+');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [district, setDistrict] = useState('Dhaka');
  const [upazila, setUpazila] = useState('Savar Thana Stand');
  const [joinAsDonor, setJoinAsDonor] = useState(true);

  // Login fields
  const [loginPhone, setLoginPhone] = useState('');
  const [loginPassword, setLoginPassword] = useState('');

  const [showPass, setShowPass] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  if (isAuthLoading) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-50 dark:bg-slate-950">
        <div className="flex flex-col items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-rose-600 to-red-500 flex items-center justify-center text-white shadow-lg animate-pulse">
            <Heart className="w-6 h-6 fill-current" />
          </div>
          <p className="text-sm font-semibold text-slate-600 dark:text-slate-300">
            {lang === 'bn' ? 'রক্তসেতু লোড হচ্ছে...' : 'Loading RoktoSetu...'}
          </p>
        </div>
      </div>
    );
  }

  if (currentUser) return null;

  const currentDistrictObj = BANGLADESH_DISTRICTS.find(d => d.nameEn === district);
  const upazilas = currentDistrictObj ? currentDistrictObj.upazilas : [];

  const handleRegister = async (e) => {
    e.preventDefault();
    setErrorMsg('');

    if (!name.trim() || !phone.trim() || !password) {
      setErrorMsg(lang === 'bn' ? 'অনুগ্রহ করে নাম, মোবাইল নম্বর এবং পাসওয়ার্ড দিন।' : 'Please enter name, phone and password.');
      return;
    }
    if (password.length < 4) {
      setErrorMsg(lang === 'bn' ? 'পাসওয়ার্ড কমপক্ষে ৪ অক্ষরের হতে হবে।' : 'Password must be at least 4 characters.');
      return;
    }
    if (password !== confirmPassword) {
      setErrorMsg(lang === 'bn' ? 'পাসওয়ার্ড এবং নিশ্চিত পাসওয়ার্ড মেলেনি!' : 'Passwords do not match!');
      return;
    }

    setSubmitting(true);
    const res = await registerUser({
      name: name.trim(),
      phone: phone.trim(),
      password,
      confirmPassword,
      bloodGroup,
      district,
      upazila,
      joinAsDonor
    });
    setSubmitting(false);

    if (!res.ok) {
      setErrorMsg(res.error || (lang === 'bn' ? 'আইডি তৈরি করা যায়নি।' : 'Registration failed.'));
      return;
    }

    showToast(
      lang === 'bn'
        ? 'স্বাগতম! আপনার ফ্রি সদস্য আইডি তৈরি হয়েছে।'
        : 'Welcome! Your free member ID has been created.'
    );
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    if (!loginPhone.trim() || !loginPassword) {
      setErrorMsg(lang === 'bn' ? 'মোবাইল নম্বর এবং পাসওয়ার্ড দিন।' : 'Enter phone number and password.');
      return;
    }

    setSubmitting(true);
    const res = await loginUser(loginPhone.trim(), loginPassword);
    setSubmitting(false);

    if (!res.ok) {
      setErrorMsg(res.error || (lang === 'bn' ? 'লগইন ব্যর্থ হয়েছে।' : 'Login failed.'));
      return;
    }

    showToast(lang === 'bn' ? 'সফলভাবে লগইন সম্পন্ন হয়েছে!' : 'Logged in successfully!');
  };

  return (
    <div className="fixed inset-0 z-50 bg-gradient-to-br from-rose-50 via-white to-slate-100 dark:from-slate-950 dark:via-slate-900 dark:to-slate-950 overflow-y-auto">
      {/* Top Bar Controls */}
      <div className="max-w-5xl mx-auto px-4 pt-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-rose-600 to-red-500 flex items-center justify-center text-white shadow-md">
            <Heart className="w-5 h-5 fill-current" />
          </div>
          <div>
            <span className="font-extrabold text-lg text-slate-900 dark:text-white tracking-tight">
              {lang === 'bn' ? 'রক্তসেতু (RoktoSetu)' : 'RoktoSetu (রক্তসেতু)'}
            </span>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-none">
              {lang === 'bn' ? 'স্বেচ্ছাসেবী রক্তদান ও জীবনরক্ষা নেটওয়ার্ক' : 'Voluntary Blood Network Bangladesh'}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setLang(lang === 'bn' ? 'en' : 'bn')}
            className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shadow-xs"
          >
            <Globe className="w-3.5 h-3.5 text-slate-500" />
            <span>{lang === 'bn' ? 'EN' : 'বাংলা'}</span>
          </button>
          <button
            type="button"
            onClick={toggleTheme}
            className="p-2 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 shadow-xs"
            aria-label="Toggle Theme"
          >
            {theme === 'dark' ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Main Centered Container */}
      <div className="max-w-5xl mx-auto px-4 py-6 sm:py-10 grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 items-center">
        {/* Left Info Panel */}
        <div className="lg:col-span-5 space-y-5 text-center lg:text-left">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-rose-100 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-300 text-xs font-bold">
            <ShieldCheck className="w-4 h-4" />
            <span>{lang === 'bn' ? '১০০% ফ্রি ও নিরাপদ সদস্য আইডি' : '100% Free Member Access'}</span>
          </div>

          <h1 className="text-2xl sm:text-4xl font-extrabold text-slate-900 dark:text-white leading-tight tracking-tight">
            {lang === 'bn'
              ? 'ফ্রি আইডি তৈরি করে রক্তসেতুতে প্রবেশ করুন'
              : 'Create Your Free Member ID to Enter RoktoSetu'}
          </h1>

          <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
            {lang === 'bn'
              ? 'কোনো জটিলতা ছাড়াই মাত্র ৩০ সেকেন্ডে আপনার নিজস্ব সদস্য আইডি (যেমন: RS-1001) তৈরি করুন। রক্তদাতা খুঁজুন, জরুরি রক্তের আবেদন করুন এবং ওয়েবসাইটের ভেতরেই সরাসরি SMS-এ যোগাযোগ করুন।'
              : 'Create your unique Member ID (e.g., RS-1001) in seconds with zero hassle. Find blood donors, post urgent requests, and send real-time in-website SMS directly to patients or donors.'}
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-1 gap-2.5 pt-2 text-left">
            <div className="p-3 rounded-xl bg-white/80 dark:bg-slate-900/70 border border-slate-200/80 dark:border-slate-800 flex items-center gap-3">
              <CheckCircle2 className="w-5 h-5 text-emerald-600 flex-shrink-0" />
              <span className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                {lang === 'bn' ? 'প্রত্যেক সদস্যের জন্য আলাদা ইউনিক আইডি' : 'Unique Member ID for every user'}
              </span>
            </div>
            <div className="p-3 rounded-xl bg-white/80 dark:bg-slate-900/70 border border-slate-200/80 dark:border-slate-800 flex items-center gap-3">
              <CheckCircle2 className="w-5 h-5 text-rose-600 flex-shrink-0" />
              <span className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                {lang === 'bn' ? 'ওয়েবসাইটেই সরাসরি SMS, WhatsApp ও কল সুবিধা' : 'In-website SMS, WhatsApp & Direct Call'}
              </span>
            </div>
            <div className="p-3 rounded-xl bg-white/80 dark:bg-slate-900/70 border border-slate-200/80 dark:border-slate-800 flex items-center gap-3">
              <CheckCircle2 className="w-5 h-5 text-blue-600 flex-shrink-0" />
              <span className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                {lang === 'bn' ? 'সম্পূর্ণ বিনামূল্যে মানবিক প্ল্যাটফর্ম' : '100% free voluntary platform'}
              </span>
            </div>
          </div>
        </div>

        {/* Right Auth Card */}
        <div className="lg:col-span-7">
          <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-xl border border-slate-200 dark:border-slate-800 overflow-hidden">
            {/* Tabs */}
            <div className="grid grid-cols-2 border-b border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-900/50">
              <button
                type="button"
                onClick={() => {
                  setMode('register');
                  setErrorMsg('');
                }}
                className={`py-3.5 px-4 text-xs sm:text-sm font-bold flex items-center justify-center gap-2 border-b-2 transition-colors ${
                  mode === 'register'
                    ? 'border-rose-600 text-rose-600 dark:text-rose-400 bg-white dark:bg-slate-900'
                    : 'border-transparent text-slate-500 hover:text-slate-800 dark:text-slate-400'
                }`}
              >
                <UserPlus className="w-4 h-4" />
                <span>{lang === 'bn' ? 'নতুন আইডি খুলুন' : 'Create Free ID'}</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setMode('login');
                  setErrorMsg('');
                }}
                className={`py-3.5 px-4 text-xs sm:text-sm font-bold flex items-center justify-center gap-2 border-b-2 transition-colors ${
                  mode === 'login'
                    ? 'border-rose-600 text-rose-600 dark:text-rose-400 bg-white dark:bg-slate-900'
                    : 'border-transparent text-slate-500 hover:text-slate-800 dark:text-slate-400'
                }`}
              >
                <LogIn className="w-4 h-4" />
                <span>{lang === 'bn' ? 'আগের আইডিতে লগইন' : 'Member Login'}</span>
              </button>
            </div>

            {errorMsg && (
              <div className="mx-5 mt-4 p-3 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-xs font-semibold text-rose-700 dark:text-rose-300">
                {errorMsg}
              </div>
            )}

            {mode === 'register' ? (
              <form onSubmit={handleRegister} className="p-5 sm:p-6 space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                      {lang === 'bn' ? 'আপনার নাম' : 'Full Name'} *
                    </label>
                    <div className="relative">
                      <User className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        required
                        value={name}
                        onChange={e => setName(e.target.value)}
                        placeholder={lang === 'bn' ? 'যেমন: মোঃ আরিফ হোসেন' : 'Your full name'}
                        className="w-full pl-9 pr-3 py-2.5 text-base sm:text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-rose-500 focus:outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                      {lang === 'bn' ? 'মোবাইল নম্বর' : 'Mobile Number'} *
                    </label>
                    <div className="relative">
                      <Phone className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        type="tel"
                        required
                        value={phone}
                        onChange={e => setPhone(e.target.value)}
                        placeholder="01XXXXXXXXX"
                        className="w-full pl-9 pr-3 py-2.5 text-base sm:text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-rose-500 focus:outline-none"
                      />
                    </div>
                  </div>
                </div>

                {/* Blood Group quick selector */}
                <div>
                  <label className="flex items-center gap-1.5 text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                    <Droplets className="w-3.5 h-3.5 text-rose-600" />
                    <span>{lang === 'bn' ? 'আপনার রক্তের গ্রুপ নির্বাচন করুন' : 'Select Your Blood Group'} *</span>
                  </label>
                  <div className="grid grid-cols-4 sm:grid-cols-8 gap-1.5">
                    {BLOOD_GROUPS.map(bg => (
                      <button
                        key={bg}
                        type="button"
                        onClick={() => setBloodGroup(bg)}
                        className={`py-2 rounded-lg text-xs sm:text-sm font-extrabold border transition-all ${
                          bloodGroup === bg
                            ? 'bg-rose-600 text-white border-rose-600 shadow-sm'
                            : 'bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-rose-400'
                        }`}
                      >
                        {bg}
                      </button>
                    ))}
                  </div>
                </div>

                {/* District & Area */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                      {lang === 'bn' ? 'জেলা' : 'District'}
                    </label>
                    <div className="relative">
                      <MapPin className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                      <select
                        value={district}
                        onChange={e => {
                          setDistrict(e.target.value);
                          const found = BANGLADESH_DISTRICTS.find(d => d.nameEn === e.target.value);
                          if (found && found.upazilas.length > 0) {
                            setUpazila(found.upazilas[0].nameEn);
                          }
                        }}
                        className="w-full pl-9 pr-3 py-2.5 text-base sm:text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-rose-500 focus:outline-none"
                      >
                        {BANGLADESH_DISTRICTS.map(d => (
                          <option key={d.nameEn} value={d.nameEn}>
                            {lang === 'bn' ? d.nameBn : d.nameEn}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                      {lang === 'bn' ? 'উপজেলা / এলাকা' : 'Area / Upazila'}
                    </label>
                    <select
                      value={upazila}
                      onChange={e => setUpazila(e.target.value)}
                      className="w-full px-3 py-2.5 text-base sm:text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-rose-500 focus:outline-none"
                    >
                      {upazilas.map(u => (
                        <option key={u.nameEn} value={u.nameEn}>
                          {lang === 'bn' ? u.nameBn : u.nameEn}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Password & Confirm Password */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                      {lang === 'bn' ? 'পাসওয়ার্ড (কমপক্ষে ৪ অক্ষর)' : 'Password (min 4 chars)'} *
                    </label>
                    <div className="relative">
                      <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        type={showPass ? 'text' : 'password'}
                        required
                        minLength={4}
                        value={password}
                        onChange={e => setPassword(e.target.value)}
                        placeholder="••••••"
                        className="w-full pl-9 pr-9 py-2.5 text-base sm:text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-rose-500 focus:outline-none"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPass(prev => !prev)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                        tabIndex={-1}
                      >
                        {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                      {lang === 'bn' ? 'পাসওয়ার্ড নিশ্চিত করুন' : 'Confirm Password'} *
                    </label>
                    <div className="relative">
                      <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        type={showPass ? 'text' : 'password'}
                        required
                        minLength={4}
                        value={confirmPassword}
                        onChange={e => setConfirmPassword(e.target.value)}
                        placeholder="••••••"
                        className="w-full pl-9 pr-3 py-2.5 text-base sm:text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-rose-500 focus:outline-none"
                      />
                    </div>
                  </div>
                </div>

                {/* Optional quick donor opt-in */}
                <label className="flex items-start gap-2.5 p-3 rounded-xl bg-emerald-50/70 dark:bg-emerald-950/25 border border-emerald-200/80 dark:border-emerald-900/50 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={joinAsDonor}
                    onChange={e => setJoinAsDonor(e.target.checked)}
                    className="w-4 h-4 mt-0.5 text-rose-600 rounded focus:ring-rose-500"
                  />
                  <span className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                    {lang === 'bn'
                      ? 'আমাকে স্বেচ্ছাসেবী রক্তদাতা তালিকায় যুক্ত রাখুন (ঐচ্ছিক — চাইলে যেকোনো সময় বন্ধ রাখতে পারবেন)'
                      : 'List me in the voluntary blood donor directory (optional — you can opt out anytime)'}
                  </span>
                </label>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full py-3 px-5 bg-rose-600 hover:bg-rose-700 active:bg-rose-800 disabled:opacity-60 text-white text-sm font-bold rounded-xl shadow-md shadow-rose-600/20 transition-colors"
                >
                  {submitting
                    ? lang === 'bn'
                      ? 'আইডি তৈরি হচ্ছে...'
                      : 'Creating ID...'
                    : lang === 'bn'
                    ? 'ফ্রি আইডি তৈরি করে প্রবেশ করুন'
                    : 'Create Free ID & Enter'}
                </button>
              </form>
            ) : (
              <form onSubmit={handleLogin} className="p-5 sm:p-6 space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    {lang === 'bn' ? 'নিবন্ধিত মোবাইল নম্বর' : 'Registered Phone Number'} *
                  </label>
                  <div className="relative">
                    <Phone className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="tel"
                      required
                      value={loginPhone}
                      onChange={e => setLoginPhone(e.target.value)}
                      placeholder="01XXXXXXXXX"
                      className="w-full pl-9 pr-3 py-2.5 text-base sm:text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-rose-500 focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    {lang === 'bn' ? 'পাসওয়ার্ড' : 'Password'} *
                  </label>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type={showPass ? 'text' : 'password'}
                      required
                      value={loginPassword}
                      onChange={e => setLoginPassword(e.target.value)}
                      placeholder="••••••"
                      className="w-full pl-9 pr-9 py-2.5 text-base sm:text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-rose-500 focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPass(prev => !prev)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                      tabIndex={-1}
                    >
                      {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full py-3 px-5 bg-rose-600 hover:bg-rose-700 active:bg-rose-800 disabled:opacity-60 text-white text-sm font-bold rounded-xl shadow-md shadow-rose-600/20 transition-colors"
                >
                  {submitting
                    ? lang === 'bn'
                      ? 'প্রবেশ করা হচ্ছে...'
                      : 'Logging in...'
                    : lang === 'bn'
                    ? 'লগইন করুন'
                    : 'Login'}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
