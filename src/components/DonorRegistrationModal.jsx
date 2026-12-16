import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { BANGLADESH_DISTRICTS } from '../data/bangladeshLocations';
import { X, Upload, CheckCircle2, ShieldCheck, Camera, User, Pencil } from 'lucide-react';

const BLOOD_GROUPS = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];

export const DonorRegistrationModal = () => {
  const {
    lang,
    t,
    currentUser,
    isRegisterModalOpen,
    setIsRegisterModalOpen,
    editingDonor,
    setEditingDonor,
    addDonor,
    updateDonor,
    showToast
  } = useApp();

  const [name, setName] = useState('');
  const [gender, setGender] = useState('male');
  const [bloodGroup, setBloodGroup] = useState('A+');
  const [weightKg, setWeightKg] = useState('60');
  const [dob, setDob] = useState('2000-01-01');
  const [district, setDistrict] = useState('Dhaka');
  const [upazila, setUpazila] = useState('Savar Thana Stand');
  const [address, setAddress] = useState('');
  const [phone, setPhone] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
  const [whatsappSame, setWhatsappSame] = useState(true);
  const [neverDonated, setNeverDonated] = useState(false);
  const [lastDonationDate, setLastDonationDate] = useState('');
  const [totalDonations, setTotalDonations] = useState('1');
  const [isEmergencyReady, setIsEmergencyReady] = useState(true);
  const [bio, setBio] = useState('');
  const [termsAgreed, setTermsAgreed] = useState(true);

  // Optional profile photo states
  const [photoPreview, setPhotoPreview] = useState('');
  const [photoFileName, setPhotoFileName] = useState('');

  useEffect(() => {
    if (!isRegisterModalOpen) return;
    if (editingDonor) {
      setName(editingDonor.name || '');
      setGender(editingDonor.gender || 'male');
      setBloodGroup(editingDonor.bloodGroup);
      setWeightKg(String(editingDonor.weightKg || 60));
      setDob(editingDonor.dateOfBirth || '2000-01-01');
      setDistrict(editingDonor.district || 'Dhaka');
      setUpazila(editingDonor.upazila || 'Savar Thana Stand');
      setAddress(editingDonor.address || '');
      setPhone(editingDonor.phone || '');
      if (editingDonor.altPhone && editingDonor.altPhone !== editingDonor.phone) {
        setWhatsappSame(false);
        setWhatsapp(editingDonor.altPhone);
      } else {
        setWhatsappSame(true);
        setWhatsapp('');
      }
      setNeverDonated(!editingDonor.lastDonationDate && editingDonor.totalDonations === 0);
      setLastDonationDate(editingDonor.lastDonationDate || '');
      setTotalDonations(String(editingDonor.totalDonations ?? 0));
      setIsEmergencyReady(editingDonor.isEmergencyReady !== false);
      setBio(editingDonor.bio || '');
      setPhotoPreview(editingDonor.photoUrl || '');
      setPhotoFileName(editingDonor.photoUrl ? (lang === 'bn' ? 'সংরক্ষিত ছবি' : 'Saved photo') : '');
      setTermsAgreed(true);
    } else if (currentUser) {
      setName(currentUser.name);
      setPhone(currentUser.phone);
      setBloodGroup(currentUser.bloodGroup);
      if (currentUser.district) setDistrict(currentUser.district);
      if (currentUser.upazila) setUpazila(currentUser.upazila);
      setAddress('');
      setBio('');
      setPhotoPreview('');
      setPhotoFileName('');
    }
  }, [isRegisterModalOpen, editingDonor, currentUser, lang]);

  if (!isRegisterModalOpen) return null;

  const closeModal = () => {
    setEditingDonor(null);
    setIsRegisterModalOpen(false);
  };

  const currentDistrictObj = BANGLADESH_DISTRICTS.find(d => d.nameEn === district);
  const upazilas = currentDistrictObj ? currentDistrictObj.upazilas : [];

  const handlePhotoUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      showToast(lang === 'bn' ? 'অনুগ্রহ করে একটি ছবির ফাইল (JPG/PNG) নির্বাচন করুন।' : 'Please select an image file.', 'error');
      return;
    }

    setPhotoFileName(file.name);
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result !== 'string') return;
      const img = new Image();
      img.onload = () => {
        const maxSize = 400;
        let width = img.width;
        let height = img.height;
        if (width > height && width > maxSize) {
          height = Math.round((height * maxSize) / width);
          width = maxSize;
        } else if (height > maxSize) {
          width = Math.round((width * maxSize) / height);
          height = maxSize;
        }
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.drawImage(img, 0, 0, width, height);
          setPhotoPreview(canvas.toDataURL('image/jpeg', 0.82));
        } else {
          setPhotoPreview(reader.result);
        }
      };
      img.onerror = () => {
        setPhotoPreview(reader.result);
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!name.trim() || !phone.trim() || !district || !upazila) {
      showToast(lang === 'bn' ? 'অনুগ্রহ করে সকল আবশ্যক তথ্য পূরণ করুন।' : 'Please fill all required fields.', 'error');
      return;
    }

    if (!termsAgreed) {
      showToast(lang === 'bn' ? 'শর্তাবলীতে সম্মতি প্রদান করুন।' : 'Please agree to voluntary terms.', 'error');
      return;
    }

    const finalPhone = phone.trim();
    const finalWhatsApp = whatsappSame ? finalPhone : (whatsapp.trim() || finalPhone);

    if (editingDonor) {
      const res = await updateDonor(editingDonor.id, {
        name: name.trim(),
        gender,
        bloodGroup,
        weightKg: weightKg ? parseFloat(weightKg) : 55,
        dateOfBirth: dob,
        district,
        upazila,
        address: address.trim() || `${upazila}, ${district}`,
        phone: finalPhone,
        altPhone: whatsappSame ? undefined : finalWhatsApp,
        lastDonationDate: neverDonated ? undefined : lastDonationDate || undefined,
        totalDonations: neverDonated ? 0 : (parseInt(totalDonations, 10) || 0),
        isEmergencyReady,
        photoUrl: photoPreview || null,
        bio: bio.trim() || undefined
      });
      if (!res.ok) return;
      showToast(lang === 'bn' ? 'ডোনার প্রোফাইল সফলভাবে আপডেট হয়েছে!' : 'Donor profile updated!');
      closeModal();
      return;
    }

    await addDonor({
      name: name.trim(),
      gender,
      bloodGroup,
      weightKg: weightKg ? parseFloat(weightKg) : 55,
      dateOfBirth: dob,
      district,
      upazila,
      address: address.trim() || `${upazila}, ${district}`,
      phone: finalPhone,
      altPhone: whatsappSame ? undefined : finalWhatsApp,
      isAvailable: true,
      lastDonationDate: neverDonated ? undefined : lastDonationDate || undefined,
      totalDonations: neverDonated ? 0 : (parseInt(totalDonations, 10) || 1),
      isEmergencyReady,
      verificationStatus: 'unverified',
      photoUrl: photoPreview || undefined,
      bio: bio.trim() || undefined
    });

    showToast(
      lang === 'bn'
        ? 'ধন্যবাদ! আপনার রক্তদাতা নিবন্ধন সম্পন্ন হয়েছে এবং তালিকায় যুক্ত হয়েছে।'
        : 'Thank you! Donor registration complete.'
    );

    // Reset form fields
    setName('');
    setAddress('');
    setPhone('');
    setWhatsapp('');
    setBio('');
    setPhotoPreview('');
    setPhotoFileName('');
    closeModal();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-slate-900/75 backdrop-blur-sm overflow-y-auto">
      <div className="relative w-full max-w-2xl bg-white dark:bg-slate-900 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-800 my-auto overflow-hidden flex flex-col max-h-[92dvh]">
        {/* Modal Header */}
        <div className="px-5 sm:px-6 py-4 sm:py-5 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between bg-slate-50 dark:bg-slate-850 flex-shrink-0">
          <div>
            <h2 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
              {editingDonor ? (
                <Pencil className="w-5 h-5 text-indigo-600 flex-shrink-0" />
              ) : (
                <ShieldCheck className="w-5 h-5 text-rose-600 flex-shrink-0" />
              )}
              <span>
                {editingDonor
                  ? lang === 'bn'
                    ? 'ডোনার প্রোফাইল এডিট করুন'
                    : 'Edit Donor Profile'
                  : t('registerModalTitle')}
              </span>
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              {t('registerModalSub')}
            </p>
          </div>
          <button
            type="button"
            onClick={closeModal}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Form */}
        <form onSubmit={handleSubmit} className="p-4 sm:p-6 space-y-4 overflow-y-auto min-h-0 flex-1">
          {/* Row 1: Full Name & Blood Group */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                {t('fullName')} *
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={e => setName(e.target.value)}
                placeholder={lang === 'bn' ? 'যেমন: আরিফুল ইসলাম' : 'e.g. John Doe'}
                className="w-full px-3.5 py-2.5 text-base sm:text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-rose-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                {t('selectBloodGroup')} *
              </label>
              <select
                value={bloodGroup}
                onChange={e => setBloodGroup(e.target.value)}
                className="w-full px-3.5 py-2.5 text-base sm:text-sm font-bold text-rose-600 dark:text-rose-400 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-rose-500 focus:outline-none"
              >
                {BLOOD_GROUPS.map(bg => (
                  <option key={bg} value={bg}>
                    {bg}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Row 2: Gender, Weight & DOB */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                {t('gender')}
              </label>
              <select
                value={gender}
                onChange={e => setGender(e.target.value)}
                className="w-full px-3.5 py-2.5 text-base sm:text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-rose-500 focus:outline-none"
              >
                <option value="male">{t('male')}</option>
                <option value="female">{t('female')}</option>
                <option value="other">{t('other')}</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                {t('weightKg')}
              </label>
              <input
                type="number"
                min="40"
                max="150"
                value={weightKg}
                onChange={e => setWeightKg(e.target.value)}
                className="w-full px-3.5 py-2.5 text-base sm:text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-rose-500 focus:outline-none"
              />
              <span className="text-[10px] text-slate-400">{t('weightHint')}</span>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                {t('dob')}
              </label>
              <input
                type="date"
                value={dob}
                onChange={e => setDob(e.target.value)}
                className="w-full px-3.5 py-2.5 text-base sm:text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-rose-500 focus:outline-none"
              />
            </div>
          </div>

          {/* Row 3: District & Upazila */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                {t('selectDistrict')} *
              </label>
              <select
                value={district}
                onChange={e => {
                  setDistrict(e.target.value);
                  const matched = BANGLADESH_DISTRICTS.find(d => d.nameEn === e.target.value);
                  if (matched && matched.upazilas.length > 0) {
                    setUpazila(matched.upazilas[0].nameEn);
                  }
                }}
                className="w-full px-3.5 py-2.5 text-base sm:text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-rose-500 focus:outline-none"
              >
                {BANGLADESH_DISTRICTS.map(d => (
                  <option key={d.nameEn} value={d.nameEn}>
                    {lang === 'bn' ? d.nameBn : d.nameEn}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                {t('selectUpazila')} *
              </label>
              <select
                value={upazila}
                onChange={e => setUpazila(e.target.value)}
                className="w-full px-3.5 py-2.5 text-base sm:text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-rose-500 focus:outline-none"
              >
                {upazilas.map(u => (
                  <option key={u.nameEn} value={u.nameEn}>
                    {lang === 'bn' ? u.nameBn : u.nameEn}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Full Address */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
              {t('fullAddress')}
            </label>
            <input
              type="text"
              value={address}
              onChange={e => setAddress(e.target.value)}
              placeholder={lang === 'bn' ? 'যেমন: সাভার থানা স্ট্যান্ড, ব্যাংক টাউন, সাভার, ঢাকা' : 'e.g. Savar Thana Stand, Savar, Dhaka'}
              className="w-full px-3.5 py-2.5 text-base sm:text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-rose-500 focus:outline-none"
            />
          </div>

          {/* Phone Numbers */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                {t('primaryPhone')} *
              </label>
              <input
                type="tel"
                required
                value={phone}
                onChange={e => setPhone(e.target.value)}
                placeholder="017XXXXXXXX"
                className="w-full px-3.5 py-2.5 text-base sm:text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-rose-500 focus:outline-none"
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  {t('whatsappNumber')}
                </label>
                <label className="flex items-center gap-1.5 text-xs text-slate-500 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={whatsappSame}
                    onChange={e => setWhatsappSame(e.target.checked)}
                    className="rounded text-rose-600 focus:ring-rose-500"
                  />
                  <span>{t('whatsappSameAsPhone')}</span>
                </label>
              </div>
              <input
                type="tel"
                disabled={whatsappSame}
                value={whatsappSame ? phone : whatsapp}
                onChange={e => setWhatsapp(e.target.value)}
                placeholder="018XXXXXXXX"
                className="w-full px-3.5 py-2.5 text-base sm:text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-rose-500 focus:outline-none disabled:opacity-50"
              />
            </div>
          </div>

          {/* Donation History */}
          <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/80 space-y-3">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={neverDonated}
                onChange={e => setNeverDonated(e.target.checked)}
                className="w-4 h-4 rounded text-rose-600 focus:ring-rose-500"
              />
              <span className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                {t('neverDonatedYetCheckbox')}
              </span>
            </label>

            {!neverDonated && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                <div>
                  <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                    {t('lastDonationDate')}
                  </label>
                  <input
                    type="date"
                    value={lastDonationDate}
                    onChange={e => setLastDonationDate(e.target.value)}
                    className="w-full px-3 py-2 text-base sm:text-xs bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg focus:ring-2 focus:ring-rose-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                    {lang === 'bn' ? 'মোট কতবার রক্ত দিয়েছেন?' : 'Total Times Donated'}
                  </label>
                  <input
                    type="number"
                    min="1"
                    value={totalDonations}
                    onChange={e => setTotalDonations(e.target.value)}
                    className="w-full px-3 py-2 text-base sm:text-xs bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg focus:ring-2 focus:ring-rose-500 focus:outline-none"
                  />
                </div>
              </div>
            )}
          </div>

          {/* Optional Profile Photo Upload (No NID required) */}
          <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/80 space-y-3">
            <div className="flex items-start gap-2.5">
              <Camera className="w-5 h-5 text-rose-600 dark:text-rose-400 flex-shrink-0 mt-0.5" />
              <div>
                <h4 className="text-xs font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <span>{t('docVerificationTitle')}</span>
                  <span className="text-[10px] font-medium px-2 py-0.5 rounded bg-slate-200/80 dark:bg-slate-700 text-slate-600 dark:text-slate-300">
                    {lang === 'bn' ? 'বাধ্যতামূলক নয়' : 'Not Mandatory'}
                  </span>
                </h4>
                <p className="text-[11px] text-slate-600 dark:text-slate-400 mt-0.5 leading-relaxed">
                  {t('docVerificationDesc')}
                </p>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row items-center gap-3 pt-1">
              {/* Avatar Preview */}
              <div className="w-16 h-16 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 flex items-center justify-center overflow-hidden flex-shrink-0 shadow-xs">
                {photoPreview ? (
                  <img
                    src={photoPreview}
                    alt="Profile preview"
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <User className="w-7 h-7 text-slate-400" />
                )}
              </div>

              <div className="flex-1 w-full">
                <label className="flex items-center justify-center gap-2 px-3.5 py-2.5 text-xs font-medium border border-dashed border-rose-300 dark:border-rose-700 rounded-xl cursor-pointer hover:bg-rose-50/70 dark:hover:bg-rose-950/30 transition-colors bg-white dark:bg-slate-900 min-h-[42px]">
                  <Upload className="w-4 h-4 text-rose-600 flex-shrink-0" />
                  <span className="truncate text-slate-700 dark:text-slate-300">
                    {photoFileName ? photoFileName : t('uploadDocPrompt')}
                  </span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handlePhotoUpload}
                    className="hidden"
                  />
                </label>

                {photoPreview && (
                  <div className="mt-1.5 flex items-center justify-between text-[11px]">
                    <span className="text-emerald-600 dark:text-emerald-400 flex items-center gap-1 font-medium">
                      <CheckCircle2 className="w-3.5 h-3.5 flex-shrink-0" />
                      {t('uploadSuccess')}
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setPhotoPreview('');
                        setPhotoFileName('');
                      }}
                      className="text-rose-600 hover:underline font-medium"
                    >
                      {lang === 'bn' ? 'ছবি সরান' : 'Remove'}
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Bio / Motivation */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
              {lang === 'bn' ? 'সংক্ষিপ্ত বার্তা বা পরিচিতি (ঐচ্ছিক)' : 'Short Bio or Note (Optional)'}
            </label>
            <textarea
              rows={2}
              value={bio}
              onChange={e => setBio(e.target.value)}
              placeholder={lang === 'bn' ? 'যেমন: জরুরী প্রয়োজনে যেকোনো সময় কল দিতে পারেন।' : 'e.g. Always ready to donate in emergency.'}
              className="w-full px-3.5 py-2 text-base sm:text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-rose-500 focus:outline-none"
            />
          </div>

          {/* Checkboxes: Emergency ready & Terms agreement */}
          <div className="space-y-2 pt-2">
            <label className="flex items-center gap-2 cursor-pointer text-xs text-slate-700 dark:text-slate-300">
              <input
                type="checkbox"
                checked={isEmergencyReady}
                onChange={e => setIsEmergencyReady(e.target.checked)}
                className="rounded text-rose-600 focus:ring-rose-500"
              />
              <span>{t('willingEmergency')}</span>
            </label>

            <label className="flex items-center gap-2 cursor-pointer text-xs text-slate-600 dark:text-slate-400">
              <input
                type="checkbox"
                checked={termsAgreed}
                onChange={e => setTermsAgreed(e.target.checked)}
                className="rounded text-rose-600 focus:ring-rose-500"
              />
              <span>{t('termsAgree')}</span>
            </label>
          </div>

          {/* Submit Button */}
          <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-end gap-3 flex-shrink-0">
            <button
              type="button"
              onClick={closeModal}
              className="px-4 py-2.5 text-xs sm:text-sm font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition-colors"
            >
              {t('close')}
            </button>
            <button
              type="submit"
              className="px-6 py-2.5 text-xs sm:text-sm font-semibold bg-rose-600 hover:bg-rose-700 active:bg-rose-800 text-white rounded-xl shadow-md shadow-rose-600/20 transition-colors"
            >
              {editingDonor
                ? lang === 'bn'
                  ? 'পরিবর্তন সেভ করুন'
                  : 'Save Changes'
                : t('submitRegistration')}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
