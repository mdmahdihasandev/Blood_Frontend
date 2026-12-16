import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { BANGLADESH_DISTRICTS } from '../data/bangladeshLocations';
import { X, Heart, Timer, Pencil } from 'lucide-react';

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

export const BloodRequestModal = () => {
  const {
    lang,
    t,
    currentUser,
    isRequestModalOpen,
    setIsRequestModalOpen,
    editingRequest,
    setEditingRequest,
    addRequest,
    editRequest,
    showToast
  } = useApp();

  const [patientName, setPatientName] = useState('');
  const [patientAge, setPatientAge] = useState('30');
  const [bloodGroup, setBloodGroup] = useState('O+');
  const [unitsNeeded, setUnitsNeeded] = useState('1');
  const [durationHours, setDurationHours] = useState(24);
  const [hospitalName, setHospitalName] = useState('');
  const [hospitalAddress, setHospitalAddress] = useState('');
  const [district, setDistrict] = useState('Dhaka');
  const [upazila, setUpazila] = useState('Savar Thana Stand');
  const [urgency, setUrgency] = useState('immediate');
  const [reason, setReason] = useState('operation');
  const [reasonText, setReasonText] = useState('');
  const [contactName, setContactName] = useState('');
  const [contactPhone1, setContactPhone1] = useState('');
  const [contactPhone2, setContactPhone2] = useState('');
  const [dateNeeded, setDateNeeded] = useState(() => new Date().toISOString().split('T')[0]);
  const [timeNeeded, setTimeNeeded] = useState('জরুরী ভিত্তিতে (যত দ্রুত সম্ভব)');
  const [hemoglobin, setHemoglobin] = useState('');
  const [note, setNote] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!isRequestModalOpen) return;
    if (editingRequest) {
      setPatientName(editingRequest.patientName || '');
      setPatientAge(String(editingRequest.patientAge || 30));
      setBloodGroup(editingRequest.bloodGroup);
      setUnitsNeeded(String(editingRequest.unitsNeeded || 1));
      setDurationHours(editingRequest.durationHours || 24);
      setHospitalName(editingRequest.hospitalName || '');
      setHospitalAddress(editingRequest.hospitalAddress || '');
      setDistrict(editingRequest.district || 'Dhaka');
      setUpazila(editingRequest.upazila || 'Savar Thana Stand');
      setUrgency(editingRequest.urgency || 'immediate');
      setReason(editingRequest.reason || 'operation');
      setReasonText(editingRequest.reasonText || '');
      setContactName(editingRequest.contactName || '');
      setContactPhone1(editingRequest.contactPhone1 || '');
      setContactPhone2(editingRequest.contactPhone2 || '');
      setDateNeeded(editingRequest.dateNeeded || new Date().toISOString().split('T')[0]);
      setTimeNeeded(editingRequest.timeNeeded || '');
      setHemoglobin(editingRequest.hemoglobin || '');
      setNote(editingRequest.note || '');
    } else {
      setPatientName('');
      setPatientAge('30');
      setBloodGroup('O+');
      setUnitsNeeded('1');
      setDurationHours(24);
      setHospitalName('');
      setHospitalAddress('');
      setUrgency('immediate');
      setReason('operation');
      setReasonText('');
      setContactPhone2('');
      setDateNeeded(new Date().toISOString().split('T')[0]);
      setTimeNeeded('জরুরী ভিত্তিতে (যত দ্রুত সম্ভব)');
      setHemoglobin('');
      setNote('');
      if (currentUser) {
        setContactName(currentUser.name);
        setContactPhone1(currentUser.phone);
        if (currentUser.district) setDistrict(currentUser.district);
        if (currentUser.upazila) setUpazila(currentUser.upazila);
      }
    }
  }, [isRequestModalOpen, editingRequest, currentUser]);

  if (!isRequestModalOpen) return null;

  const closeModal = () => {
    setEditingRequest(null);
    setIsRequestModalOpen(false);
  };

  const currentDistrictObj = BANGLADESH_DISTRICTS.find(d => d.nameEn === district);
  const upazilas = currentDistrictObj ? currentDistrictObj.upazilas : [];

  const handleDurationInput = (raw) => {
    const parsed = parseInt(raw, 10);
    if (Number.isNaN(parsed)) {
      setDurationHours(1);
      return;
    }
    setDurationHours(Math.max(1, Math.min(72, parsed)));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!patientName.trim() || !contactPhone1.trim() || !hospitalName.trim()) {
      showToast(lang === 'bn' ? 'অনুগ্রহ করে রোগীর নাম, হাসপাতাল ও ফোন নম্বর দিন।' : 'Please provide patient name, hospital, and phone.', 'error');
      return;
    }

    const safeDuration = Math.max(1, Math.min(72, Math.round(Number(durationHours) || 24)));
    const payload = {
      patientName: patientName.trim(),
      patientAge: parseInt(patientAge, 10) || 30,
      bloodGroup,
      unitsNeeded: parseInt(unitsNeeded, 10) || 1,
      hospitalName: hospitalName.trim(),
      hospitalAddress: hospitalAddress.trim() || `${upazila}, ${district}`,
      district,
      upazila,
      urgency,
      reason,
      reasonText: reasonText.trim() || undefined,
      contactName: contactName.trim() || (lang === 'bn' ? 'স্বজন' : 'Attendant'),
      contactPhone1: contactPhone1.trim(),
      contactPhone2: contactPhone2.trim() || undefined,
      dateNeeded,
      timeNeeded: timeNeeded.trim() || undefined,
      hemoglobin: hemoglobin.trim() || undefined,
      note: note.trim() || undefined,
      durationHours: safeDuration,
      status: (urgency === 'immediate' ? 'urgent' : 'active')
    };

    setSubmitting(true);
    const res = editingRequest
      ? await editRequest(editingRequest.id, payload)
      : await addRequest(payload);
    setSubmitting(false);

    if (!res.ok) return;

    showToast(
      editingRequest
        ? lang === 'bn'
          ? 'আপনার রক্তের আবেদন সফলভাবে হালনাগাদ হয়েছে!'
          : 'Blood request updated successfully!'
        : lang === 'bn'
        ? 'আপনার রক্তের আবেদন সফলভাবে প্রকাশিত হয়েছে এবং রক্তদাতাদের জন্য নোটিফিকেশন পাঠানো হয়েছে!'
        : 'Emergency blood request published and alert broadcasted!'
    );

    closeModal();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-slate-900/75 backdrop-blur-sm overflow-y-auto">
      <div className="relative w-full max-w-2xl bg-white dark:bg-slate-900 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-800 my-auto overflow-hidden flex flex-col max-h-[92dvh]">
        {/* Header */}
        <div className="px-5 sm:px-6 py-4 sm:py-5 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between bg-rose-50/70 dark:bg-rose-950/20 flex-shrink-0">
          <div>
            <h2 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
              {editingRequest ? (
                <Pencil className="w-5 h-5 text-indigo-600 flex-shrink-0" />
              ) : (
                <Heart className="w-5 h-5 text-rose-600 fill-rose-600 flex-shrink-0" />
              )}
              <span>
                {editingRequest
                  ? lang === 'bn'
                    ? 'রক্তের আবেদন এডিট করুন'
                    : 'Edit Blood Request'
                  : t('requestModalTitle')}
              </span>
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              {t('requestModalSub')}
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

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-4 sm:p-6 space-y-4 overflow-y-auto min-h-0 flex-1">
          {/* Blood group & Urgency level */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/80 dark:border-slate-700">
            <div>
              <label className="block text-xs font-bold text-slate-800 dark:text-slate-200 mb-1">
                {t('requiredBloodGroup')} *
              </label>
              <select
                value={bloodGroup}
                onChange={e => setBloodGroup(e.target.value)}
                className="w-full px-3 py-2 text-base sm:text-sm font-extrabold text-rose-600 dark:text-rose-400 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg focus:ring-2 focus:ring-rose-500"
              >
                {BLOOD_GROUPS.map(bg => (
                  <option key={bg} value={bg}>
                    {bg}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-800 dark:text-slate-200 mb-1">
                {t('unitsCount')} *
              </label>
              <input
                type="number"
                min="1"
                max="20"
                value={unitsNeeded}
                onChange={e => setUnitsNeeded(e.target.value)}
                className="w-full px-3 py-2 text-base sm:text-sm bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg focus:ring-2 focus:ring-rose-500"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-800 dark:text-slate-200 mb-1">
                {t('urgencyLevel')} *
              </label>
              <select
                value={urgency}
                onChange={e => setUrgency(e.target.value)}
                className="w-full px-3 py-2 text-base sm:text-xs font-semibold bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg focus:ring-2 focus:ring-rose-500"
              >
                <option value="immediate">{t('urgencyImmediate')}</option>
                <option value="within_12_hours">{t('urgency12h')}</option>
                <option value="today">{t('urgencyToday')}</option>
                <option value="tomorrow">{t('urgencyTomorrow')}</option>
              </select>
            </div>
          </div>

          {/* Auto-Expiry Timer (1 hour min to 3 days max) */}
          <div className="p-3.5 rounded-xl bg-rose-50/70 dark:bg-rose-950/20 border border-rose-200/80 dark:border-rose-900/50 space-y-2">
            <div className="flex items-center justify-between gap-2">
              <label className="text-xs font-bold text-rose-900 dark:text-rose-200 flex items-center gap-1.5">
                <Timer className="w-4 h-4 text-rose-600" />
                <span>
                  {lang === 'bn'
                    ? 'আবেদনের সময়সীমা (সর্বনিম্ন ১ ঘণ্টা – সর্বোচ্চ ৩ দিন)'
                    : 'Auto-Delete Timer (Min 1h – Max 3 Days)'}
                </span>
              </label>
              <div className="flex items-center gap-1 text-xs">
                <input
                  type="number"
                  min={1}
                  max={72}
                  value={durationHours}
                  onChange={e => handleDurationInput(e.target.value)}
                  className="w-16 px-2 py-1 text-center font-bold bg-white dark:bg-slate-800 border border-rose-300 dark:border-rose-700 rounded-md text-rose-700 dark:text-rose-300"
                />
                <span className="text-xs font-semibold text-rose-700 dark:text-rose-300">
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
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border transition-colors ${
                    durationHours === p.hours
                      ? 'bg-rose-600 text-white border-rose-600'
                      : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-rose-400'
                  }`}
                >
                  {lang === 'bn' ? p.labelBn : p.labelEn}
                </button>
              ))}
            </div>
            <p className="text-[11px] text-rose-700/90 dark:text-rose-300/90">
              {lang === 'bn'
                ? 'নির্ধারিত সময় শেষ হলে আবেদনটি স্বয়ংক্রিয়ভাবে মুছে যাবে। আগে ডোনার পেলে আপনি নিজেও এডিট বা ডিলিট করতে পারবেন।'
                : 'Automatically deleted when this timer expires, or edit/delete manually anytime.'}
            </p>
          </div>

          {/* Patient Info */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                {t('patientName')} *
              </label>
              <input
                type="text"
                required
                value={patientName}
                onChange={e => setPatientName(e.target.value)}
                placeholder={lang === 'bn' ? 'রোগীর নাম' : 'Patient Name'}
                className="w-full px-3.5 py-2 text-base sm:text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-rose-500 focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  {t('patientAge')}
                </label>
                <input
                  type="number"
                  min="0"
                  max="120"
                  value={patientAge}
                  onChange={e => setPatientAge(e.target.value)}
                  className="w-full px-3 py-2 text-base sm:text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-rose-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  {t('hemoglobinLabel')}
                </label>
                <input
                  type="text"
                  value={hemoglobin}
                  onChange={e => setHemoglobin(e.target.value)}
                  placeholder="e.g. 7.5"
                  className="w-full px-3 py-2 text-base sm:text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-rose-500 focus:outline-none"
                />
              </div>
            </div>
          </div>

          {/* Reason */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                {t('reasonSelect')}
              </label>
              <select
                value={reason}
                onChange={e => setReason(e.target.value)}
                className="w-full px-3.5 py-2 text-base sm:text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-rose-500 focus:outline-none"
              >
                <option value="operation">{t('reasonOperation')}</option>
                <option value="accident">{t('reasonAccident')}</option>
                <option value="thalassemia">{t('reasonThalassemia')}</option>
                <option value="delivery">{t('reasonDelivery')}</option>
                <option value="dialysis">{t('reasonDialysis')}</option>
                <option value="dengue">{t('reasonDengue')}</option>
                <option value="other">{t('reasonOther')}</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                {lang === 'bn' ? 'অপারেশন বা রোগের সংক্ষিপ্ত বিবরণ' : 'Condition details'}
              </label>
              <input
                type="text"
                value={reasonText}
                onChange={e => setReasonText(e.target.value)}
                placeholder={lang === 'bn' ? 'যেমন: ওপেন হার্ট সার্জারি / সিজার' : 'e.g. Cesarean Delivery'}
                className="w-full px-3.5 py-2 text-base sm:text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-rose-500 focus:outline-none"
              />
            </div>
          </div>

          {/* Hospital Details */}
          <div className="space-y-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                {t('hospitalNameInput')} *
              </label>
              <input
                type="text"
                required
                value={hospitalName}
                onChange={e => setHospitalName(e.target.value)}
                placeholder={lang === 'bn' ? 'যেমন: এনাম মেডিকেল কলেজ হাসপাতাল, সাভার / ঢামেক' : 'e.g. Enam Medical College Hospital, Savar / DMCH'}
                className="w-full px-3.5 py-2 text-base sm:text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-rose-500 focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  {t('selectDistrict')}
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
                  className="w-full px-3 py-2 text-base sm:text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg focus:ring-2 focus:ring-rose-500"
                >
                  {BANGLADESH_DISTRICTS.map(d => (
                    <option key={d.nameEn} value={d.nameEn}>
                      {lang === 'bn' ? d.nameBn : d.nameEn}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  {t('selectUpazila')}
                </label>
                <select
                  value={upazila}
                  onChange={e => setUpazila(e.target.value)}
                  className="w-full px-3 py-2 text-base sm:text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg focus:ring-2 focus:ring-rose-500"
                >
                  {upazilas.map(u => (
                    <option key={u.nameEn} value={u.nameEn}>
                      {lang === 'bn' ? u.nameBn : u.nameEn}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  {lang === 'bn' ? 'ওয়ার্ড / কেবিন নং' : 'Ward / Cabin'}
                </label>
                <input
                  type="text"
                  value={hospitalAddress}
                  onChange={e => setHospitalAddress(e.target.value)}
                  placeholder={lang === 'bn' ? 'যেমন: ওয়ার্ড ৪, কেবিন ১২' : 'e.g. Ward 4'}
                  className="w-full px-3 py-2 text-base sm:text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg focus:ring-2 focus:ring-rose-500"
                />
              </div>
            </div>
          </div>

          {/* Contact Details */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                {t('contactPerson')} *
              </label>
              <input
                type="text"
                required
                value={contactName}
                onChange={e => setContactName(e.target.value)}
                placeholder={lang === 'bn' ? 'স্বজনের নাম' : 'Contact Person'}
                className="w-full px-3 py-2 text-base sm:text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-rose-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                {t('primaryPhone')} *
              </label>
              <input
                type="tel"
                required
                value={contactPhone1}
                onChange={e => setContactPhone1(e.target.value)}
                placeholder="017XXXXXXXX"
                className="w-full px-3 py-2 text-base sm:text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-rose-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                {t('secondaryPhone')}
              </label>
              <input
                type="tel"
                value={contactPhone2}
                onChange={e => setContactPhone2(e.target.value)}
                placeholder="018XXXXXXXX"
                className="w-full px-3 py-2 text-base sm:text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-rose-500"
              />
            </div>
          </div>

          {/* Date & Time Needed */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                {t('dateNeededLabel')} *
              </label>
              <input
                type="date"
                required
                value={dateNeeded}
                onChange={e => setDateNeeded(e.target.value)}
                className="w-full px-3 py-2 text-base sm:text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-rose-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                {lang === 'bn' ? 'প্রয়োজনের আনুমানিক সময়' : 'Time Needed'}
              </label>
              <input
                type="text"
                value={timeNeeded}
                onChange={e => setTimeNeeded(e.target.value)}
                placeholder={lang === 'bn' ? 'যেমন: সকাল ১০:০০ টা' : 'e.g. 10:00 AM'}
                className="w-full px-3 py-2 text-base sm:text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-rose-500"
              />
            </div>
          </div>

          {/* Notes */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              {t('extraNote')}
            </label>
            <textarea
              rows={2}
              value={note}
              onChange={e => setNote(e.target.value)}
              placeholder={lang === 'bn' ? 'যেমন: ক্রসম্যাচিং স্যাম্পল রেডি আছে, দ্রুত ডোনার প্রয়োজন।' : 'e.g. Crossmatch sample ready.'}
              className="w-full px-3.5 py-2 text-base sm:text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-rose-500"
            />
          </div>

          {/* Footer Submit */}
          <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-end gap-3 flex-shrink-0">
            <button
              type="button"
              onClick={closeModal}
              className="px-4 py-2.5 text-xs sm:text-sm font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl"
            >
              {t('close')}
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="px-6 py-2.5 text-xs sm:text-sm font-semibold bg-rose-600 hover:bg-rose-700 active:bg-rose-800 text-white rounded-xl shadow-md shadow-rose-600/20 disabled:opacity-60"
            >
              {submitting
                ? lang === 'bn'
                  ? 'সংরক্ষণ হচ্ছে...'
                  : 'Saving...'
                : editingRequest
                ? lang === 'bn'
                  ? 'আবেদন আপডেট করুন'
                  : 'Save Changes'
                : t('submitRequest')}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
