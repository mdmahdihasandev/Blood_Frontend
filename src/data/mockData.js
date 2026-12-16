export const INITIAL_DONORS = [
  {
    id: 'donor-1',
    name: 'তানভীর আহমেদ রিফাত',
    bloodGroup: 'O+',
    phone: '01711223344',
    altPhone: '01811223344',
    district: 'Dhaka',
    upazila: 'Savar Thana Stand',
    address: 'সাভার থানা স্ট্যান্ড, সাভার, ঢাকা',
    gender: 'male',
    dateOfBirth: '1998-05-14',
    weightKg: 68,
    isAvailable: true,
    lastDonationDate: '2026-06-15',
    totalDonations: 8,
    isEmergencyReady: true,
    verificationStatus: 'verified',
    documentType: 'nid',
    documentUrl: 'https://images.unsplash.com/photo-1633265486064-086b219458ec?auto=format&fit=crop&w=400&q=80',
    documentNote: 'জাতীয় পরিচয়পত্র ও ব্লাড টেস্ট কার্ড যাচাইকৃত',
    bio: 'যেকোনো জরুরী প্রয়োজনে সাভার থানা স্ট্যান্ড ও ঢাকায় সরাসরি কল করুন।',
    createdAt: '2026-01-10T10:00:00Z'
  },
  {
    id: 'donor-2',
    name: 'ফারহানা ইয়াসমিন',
    bloodGroup: 'A+',
    phone: '01822334455',
    district: 'Dhaka',
    upazila: 'Savar',
    address: 'ব্যাংক টাউন, সাভার, ঢাকা',
    gender: 'female',
    dateOfBirth: '2001-09-20',
    weightKg: 54,
    isAvailable: true,
    lastDonationDate: '2026-05-10',
    totalDonations: 4,
    isEmergencyReady: true,
    verificationStatus: 'verified',
    documentType: 'student_id',
    documentUrl: 'https://images.unsplash.com/photo-1544717305-2782549b5136?auto=format&fit=crop&w=400&q=80',
    documentNote: 'স্টুডেন্ট আইডি ও রেড ক্রিসেন্ট ডোনার কার্ড',
    bio: 'সাভার ও এনাম মেডিকেল এলাকায় নিয়মিত স্বেচ্ছায় রক্তদান করি।',
    createdAt: '2026-02-14T11:30:00Z'
  },
  {
    id: 'donor-3',
    name: 'মাহমুদুল হাসান সজিব',
    bloodGroup: 'B+',
    phone: '01933445566',
    altPhone: '01633445566',
    district: 'Dhaka',
    upazila: 'Mirpur',
    address: 'মিরপুর ১০, ঢাকা',
    gender: 'male',
    dateOfBirth: '1996-03-12',
    weightKg: 74,
    isAvailable: true,
    lastDonationDate: '2026-07-02',
    totalDonations: 12,
    isEmergencyReady: true,
    verificationStatus: 'verified',
    documentType: 'nid',
    documentUrl: 'https://images.unsplash.com/photo-1589829545856-d10d557cf95f?auto=format&fit=crop&w=400&q=80',
    documentNote: 'ভেরিফাইড রেগুলার ডোনার',
    bio: 'থ্যালাসেমিয়া রোগীদের জন্য অগ্রাধিকার দিয়ে রক্তদান করি।',
    createdAt: '2025-11-20T08:00:00Z'
  },
  {
    id: 'donor-4',
    name: 'কাজী আরিফুল ইসলাম',
    bloodGroup: 'AB+',
    phone: '01644556677',
    district: 'Dhaka',
    upazila: 'Uttara',
    address: 'উত্তরা সেক্টর ৭, ঢাকা',
    gender: 'male',
    dateOfBirth: '1995-11-05',
    weightKg: 70,
    isAvailable: false,
    lastDonationDate: '2026-09-25', // recently donated
    totalDonations: 6,
    isEmergencyReady: false,
    verificationStatus: 'verified',
    documentType: 'blood_report',
    bio: 'সম্প্রতি রক্ত দিয়েছি, পরবর্তী রক্তদান নির্ধারিত সময় শেষে সম্ভব।',
    createdAt: '2026-03-01T09:15:00Z'
  },
  {
    id: 'donor-5',
    name: 'সাদিয়া আক্তার মীম',
    bloodGroup: 'O-',
    phone: '01755667788',
    district: 'Dhaka',
    upazila: 'Dhanmondi',
    address: 'ধানমন্ডি ২৭, ঢাকা',
    gender: 'female',
    dateOfBirth: '1999-07-18',
    weightKg: 58,
    isAvailable: true,
    lastDonationDate: '2026-04-12',
    totalDonations: 5,
    isEmergencyReady: true,
    verificationStatus: 'verified',
    documentType: 'nid',
    documentUrl: 'https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?auto=format&fit=crop&w=400&q=80',
    bio: 'বিরল ও নেগেটিভ (O-) রক্তের গ্রুপ। ইমার্জেন্সিতে কল করুন।',
    createdAt: '2026-04-05T14:20:00Z'
  },
  {
    id: 'donor-6',
    name: 'সাইফুল ইসলাম শাকিল',
    bloodGroup: 'A-',
    phone: '01866778899',
    district: 'Cumilla',
    upazila: 'Cumilla Adarsha Sadar',
    address: 'কান্দিরপাড়, কুমিল্লা সদর',
    gender: 'male',
    dateOfBirth: '1997-12-01',
    weightKg: 66,
    isAvailable: true,
    lastDonationDate: '2026-05-30',
    totalDonations: 7,
    isEmergencyReady: true,
    verificationStatus: 'verified',
    documentType: 'blood_report',
    bio: 'কুমিল্লা সদর ও মেডিকেল কলেজ এলাকায় জরুরী প্রয়োজনে যোগাযোগ করুন।',
    createdAt: '2026-02-18T16:00:00Z'
  },
  {
    id: 'donor-7',
    name: 'মোঃ জাহিদ হাসান',
    bloodGroup: 'B-',
    phone: '01977889900',
    district: 'Dhaka',
    upazila: 'Ashulia',
    address: 'জামগড়া, আশুলিয়া, সাভার, ঢাকা',
    gender: 'male',
    dateOfBirth: '2000-02-22',
    weightKg: 64,
    isAvailable: true,
    lastDonationDate: '2026-04-01',
    totalDonations: 2,
    isEmergencyReady: true,
    verificationStatus: 'pending',
    documentType: 'nid',
    documentUrl: 'https://images.unsplash.com/photo-1584438784894-089d6a62b8fa?auto=format&fit=crop&w=400&q=80',
    documentNote: 'এনআইডি কার্ড আপলোড করা হয়েছে, অ্যাডমিন অনুমোদনের অপেক্ষায়',
    bio: 'সাভার ও আশুলিয়া এলাকায় যেকোনো সময় রক্তদানে প্রস্তুত।',
    createdAt: '2026-10-08T18:45:00Z'
  },
  {
    id: 'donor-8',
    name: 'নাসরিন জাহান নোভা',
    bloodGroup: 'AB-',
    phone: '01688990011',
    district: 'Chattogram',
    upazila: 'Kotwali',
    address: 'আন্দরকিল্লা, কোতোয়ালী, চট্টগ্রাম',
    gender: 'female',
    dateOfBirth: '1998-08-14',
    weightKg: 55,
    isAvailable: true,
    lastDonationDate: '2026-03-20',
    totalDonations: 5,
    isEmergencyReady: true,
    verificationStatus: 'verified',
    documentType: 'nid',
    bio: 'রেয়ার এবি নেগেটিভ রক্তদাতা। সময়মতো রক্তের প্রয়োজনে পাশে পাবেন।',
    createdAt: '2026-01-28T12:00:00Z'
  },
  {
    id: 'donor-9',
    name: 'কামরুল হাসান রনি',
    bloodGroup: 'O+',
    phone: '01799001122',
    district: 'Gazipur',
    upazila: 'Tongi',
    address: 'টঙ্গী স্টেশন রোড, গাজীপুর',
    gender: 'male',
    dateOfBirth: '2002-04-10',
    weightKg: 71,
    isAvailable: true,
    lastDonationDate: '2026-06-28',
    totalDonations: 4,
    isEmergencyReady: true,
    verificationStatus: 'verified',
    documentType: 'student_id',
    bio: 'যুব রক্তদাতা ফোরাম সদস্য। যেকোনো জরুরী প্রয়োজনে রক্ত দিতে প্রস্তুত।',
    createdAt: '2026-05-12T07:30:00Z'
  },
  {
    id: 'donor-10',
    name: 'ফারদিন মাহমুদ সানি',
    bloodGroup: 'B+',
    phone: '01899112233',
    district: 'Dhaka',
    upazila: 'Savar Thana Stand',
    address: 'থানা স্ট্যান্ড, সাভার বাজার, ঢাকা',
    gender: 'male',
    dateOfBirth: '2000-10-15',
    weightKg: 67,
    isAvailable: true,
    lastDonationDate: '2026-07-15',
    totalDonations: 9,
    isEmergencyReady: true,
    verificationStatus: 'verified',
    documentType: 'nid',
    bio: 'সাভার স্বেচ্ছাসেবী রক্তদান সংগঠনের সক্রিয় সদস্য। ২৪/৭ জরুরী প্রয়োজনে ডাকুন।',
    createdAt: '2026-03-15T15:20:00Z'
  }
];

export const INITIAL_REQUESTS = [
  {
    id: 'req-1',
    patientName: 'সালমা বেগম',
    patientAge: 42,
    bloodGroup: 'O+',
    unitsNeeded: 2,
    unitsFulfilled: 1,
    hospitalName: 'এনাম মেডিকেল কলেজ ও হাসপাতাল',
    hospitalAddress: 'থানা স্ট্যান্ড সংলগ্ন, সাভার, ঢাকা',
    district: 'Dhaka',
    upazila: 'Savar Thana Stand',
    urgency: 'immediate',
    reason: 'operation',
    reasonText: 'জরুরী সিজারিয়ান অপারেশন',
    contactName: 'মোঃ কবির হোসেন (স্বামী)',
    contactPhone1: '01860722833',
    contactPhone2: '01836104687',
    dateNeeded: '2026-11-23',
    timeNeeded: 'সকাল ১০:০০ টা',
    hemoglobin: '৭.৫ গ্রাম/ডিএল',
    note: 'রোগীর অবস্থা সংকটাপন্ন। দ্রুত ১ ব্যাগ ও পজিটিভ রক্তের প্রয়োজন। ক্রসম্যাচিং রেডি আছে।',
    status: 'urgent',
    pledges: [
      {
        id: 'p-1',
        donorName: 'তানভীর আহমেদ',
        donorPhone: '01711223344',
        donorBloodGroup: 'O+',
        timestamp: '2026-11-22T09:30:00Z',
        message: 'আমি সাভার থানা স্ট্যান্ড থেকে হাসপাতালে রওনা দিয়েছি।'
      }
    ],
    createdAt: '2026-11-22T09:00:00Z'
  },
  {
    id: 'req-2',
    patientName: 'আরিয়ান রহমান',
    patientAge: 8,
    bloodGroup: 'B+',
    unitsNeeded: 1,
    unitsFulfilled: 0,
    hospitalName: 'সুপার মেডিকেল হাসপাতাল ও ট্রমা সেন্টার',
    hospitalAddress: 'সাভার থানা স্ট্যান্ড, সাভার, ঢাকা',
    district: 'Dhaka',
    upazila: 'Savar',
    urgency: 'within_12_hours',
    reason: 'thalassemia',
    reasonText: 'থ্যালাসেমিয়া নিয়মিত রক্ত পরিসঞ্চালন',
    contactName: 'শফিকুল ইসলাম (বাবা)',
    contactPhone1: '01934567890',
    dateNeeded: '2026-11-23',
    timeNeeded: 'দুপুর ১২:০০ টা',
    hemoglobin: '৬.২ গ্রাম/ডিএল',
    note: 'মাসিক রক্ত পরিসঞ্চালন। বিশুদ্ধ বি পজিটিভ ফ্রেশ ব্লাড প্রয়োজন।',
    status: 'active',
    pledges: [],
    createdAt: '2026-11-22T08:15:00Z'
  },
  {
    id: 'req-3',
    patientName: 'মোশাররফ হোসেন',
    patientAge: 55,
    bloodGroup: 'A+',
    unitsNeeded: 3,
    unitsFulfilled: 2,
    hospitalName: 'ঢাকা মেডিকেল কলেজ হাসপাতাল (ঢামেক)',
    hospitalAddress: 'নতুন ভবন, ৪ তলা, ওয়ার্ড ৩',
    district: 'Dhaka',
    upazila: 'Dhanmondi',
    urgency: 'immediate',
    reason: 'accident',
    reasonText: 'রোড এক্সিডেন্ট ও ওপেন হার্ট সার্জারি',
    contactName: 'নাজমুল হাসান (ছেলে)',
    contactPhone1: '01845678901',
    contactPhone2: '01745678901',
    dateNeeded: '2026-10-12',
    timeNeeded: 'জরুরী ভিত্তি',
    hemoglobin: '৮.১ গ্রাম/ডিএল',
    note: 'সার্জারির সময় রক্ত লাগবে। অতিদ্রুত রক্তদাতার উপস্থিতি কামনা করছি।',
    status: 'urgent',
    pledges: [
      {
        id: 'p-2',
        donorName: 'হাসিবুল ইসলাম',
        donorPhone: '01789000111',
        donorBloodGroup: 'A+',
        timestamp: '2026-10-11T17:00:00Z'
      },
      {
        id: 'p-3',
        donorName: 'রফিকুল আলম',
        donorPhone: '01655443322',
        donorBloodGroup: 'A+',
        timestamp: '2026-10-11T17:40:00Z'
      }
    ],
    createdAt: '2026-10-11T16:30:00Z'
  },
  {
    id: 'req-4',
    patientName: 'খাদিজা আক্তার',
    patientAge: 29,
    bloodGroup: 'AB-',
    unitsNeeded: 1,
    unitsFulfilled: 0,
    hospitalName: 'কুমিল্লা মেডিকেল কলেজ হাসপাতাল',
    hospitalAddress: 'কুচাইতলী, কুমিল্লা',
    district: 'Cumilla',
    upazila: 'Cumilla Adarsha Sadar',
    urgency: 'today',
    reason: 'delivery',
    reasonText: 'প্রসবকালীন জটিলতা',
    contactName: 'মোতাহের হোসেন',
    contactPhone1: '01656789012',
    dateNeeded: '2026-10-13',
    timeNeeded: 'বিকেল ৪:০০ টা',
    hemoglobin: '৭.৮ গ্রাম/ডিএল',
    note: 'এবি নেগেটিভ রক্তদাতা খুঁজে পাওয়া কঠিন হচ্ছে, মানবিক কারণে কেউ এগিয়ে আসুন।',
    status: 'active',
    pledges: [],
    createdAt: '2026-10-11T14:10:00Z'
  }
];

export const INITIAL_NOTIFICATIONS = [
  {
    id: 'notif-1',
    title: 'জরুরী রক্তের ডাক: ও পজিটিভ (O+)',
    message: 'সাভার এনাম মেডিকেল কলেজ হাসপাতালে সিজারিয়ান রোগীর জন্য জরুরী ১ ব্যাগ O+ রক্তের প্রয়োজন।',
    type: 'emergency_request',
    timestamp: '১০ মিনিট আগে',
    read: false,
    linkId: 'req-1'
  },
  {
    id: 'notif-2',
    title: 'নতুন ডোনার ভেরিফিকেশন জমা পড়েছে',
    message: 'মোঃ জাহিদ হাসান (আশুলিয়া, সাভার, B-) এর জাতীয় পরিচয়পত্র যাচাইয়ের জন্য জমা রয়েছে।',
    type: 'system_alert',
    timestamp: '১ ঘণ্টা আগে',
    read: false,
    linkId: 'donor-7'
  },
  {
    id: 'notif-3',
    title: 'ধন্যবাদ! ১টি রক্তের আবেদন সফল হয়েছে',
    message: 'ঢামেক হাসপাতালে চিকিৎসাধীন রোগীর জন্য ২ ব্যাগ রক্ত সংগ্রহ সম্পন্ন হয়েছে।',
    type: 'verification_approved',
    timestamp: '৩ ঘণ্টা আগে',
    read: true,
    linkId: 'req-3'
  }
];

export const BLOOD_COMPATIBILITY = [
  {
    group: 'O-',
    giveTo: ['O-', 'O+', 'A-', 'A+', 'B-', 'B+', 'AB-', 'AB+'], // Universal donor
    receiveFrom: ['O-']
  },
  {
    group: 'O+',
    giveTo: ['O+', 'A+', 'B+', 'AB+'],
    receiveFrom: ['O+', 'O-']
  },
  {
    group: 'A-',
    giveTo: ['A-', 'A+', 'AB-', 'AB+'],
    receiveFrom: ['A-', 'O-']
  },
  {
    group: 'A+',
    giveTo: ['A+', 'AB+'],
    receiveFrom: ['A+', 'A-', 'O+', 'O-']
  },
  {
    group: 'B-',
    giveTo: ['B-', 'B+', 'AB-', 'AB+'],
    receiveFrom: ['B-', 'O-']
  },
  {
    group: 'B+',
    giveTo: ['B+', 'AB+'],
    receiveFrom: ['B+', 'B-', 'O+', 'O-']
  },
  {
    group: 'AB-',
    giveTo: ['AB-', 'AB+'],
    receiveFrom: ['AB-', 'A-', 'B-', 'O-']
  },
  {
    group: 'AB+',
    giveTo: ['AB+'],
    receiveFrom: ['O-', 'O+', 'A-', 'A+', 'B-', 'B+', 'AB-', 'AB+'] // Universal recipient
  }
];

export const EMERGENCY_CONTACTS = [
  // National Hotlines
  {
    id: 'emer-999',
    nameBn: 'জাতীয় জরুরী সেবা (৯৯৯)',
    nameEn: 'National Emergency Service (999)',
    number: '999',
    type: 'hotline',
    district: 'National',
    noteBn: 'অ্যাম্বুলেন্স, পুলিশ ও ফায়ার সার্ভিস (টোল ফ্রি, ২৪ ঘণ্টা)',
    noteEn: 'Ambulance, Police & Fire Service (Toll-Free 24/7)',
    availableHours: '২৪ ঘণ্টা'
  },
  {
    id: 'emer-16263',
    nameBn: 'স্বাস্থ্য বাতায়ন (১৬২৬৩)',
    nameEn: 'Shastho Batayon (16263)',
    number: '16263',
    type: 'hotline',
    district: 'National',
    noteBn: 'সরকারি সার্বক্ষণিক অ্যাম্বুলেন্স তথ্য ও জরুরি চিকিৎসা পরামর্শ',
    noteEn: 'Govt 24/7 Ambulance directory & medical emergency advice',
    availableHours: '২৪ ঘণ্টা'
  },
  {
    id: 'emer-333',
    nameBn: 'জাতীয় তথ্য ও দুর্যোগ সেবা (৩৩৩)',
    nameEn: 'National Public Hotline (333)',
    number: '333',
    type: 'hotline',
    district: 'National',
    noteBn: 'সরকারি জরুরি তথ্য, স্বাস্থ্য ও রক্তদান সহায়তা তথ্য কেন্দ্র',
    noteEn: 'Govt emergency info, health and blood helpline',
    availableHours: '২৪ ঘণ্টা'
  },
  {
    id: 'emer-fire',
    nameBn: 'ফায়ার সার্ভিস ও সিভিল ডিফেন্স অ্যাম্বুলেন্স সদর দপ্তর',
    nameEn: 'Fire Service Headquarters Ambulance',
    number: '02223355555',
    type: 'ambulance',
    district: 'Dhaka',
    upazila: 'Gulshan',
    noteBn: 'ঢাকা ও দেশব্যাপী যেকোনো উদ্ধার ও জরুরি অ্যাম্বুলেন্স পরিবহন',
    noteEn: 'Emergency rescue & ambulance transport nationwide',
    availableHours: '২৪ ঘণ্টা'
  },

  // Savar & Savar Thana Stand (Dhaka Primary Hub)
  {
    id: 'emer-roktosetu-savar',
    nameBn: 'রক্তসেতু প্রধান সমন্বয় কেন্দ্র (সাভার থানা স্ট্যান্ড)',
    nameEn: 'RoktoSetu Main Coordination Desk (Savar Thana Stand)',
    number: '01836104687',
    type: 'hotline',
    district: 'Dhaka',
    upazila: 'Savar Thana Stand',
    noteBn: 'সাভার থানা স্ট্যান্ড, সাভার, ঢাকা। জরুরি রক্ত ও ডোনার সমন্বয় সহায়তা',
    noteEn: 'Savar Thana Stand, Savar, Dhaka. Emergency blood & donor coordination',
    availableHours: '২৪ ঘণ্টা'
  },
  {
    id: 'emer-enam-savar',
    nameBn: 'এনাম মেডিকেল কলেজ হাসপাতাল অ্যাম্বুলেন্স ও ব্লাড ব্যাংক (সাভার)',
    nameEn: 'Enam Medical College Hospital Ambulance & Blood Bank (Savar)',
    number: '01716358146',
    type: 'hospital',
    district: 'Dhaka',
    upazila: 'Savar Thana Stand',
    noteBn: 'সাভার থানা স্ট্যান্ড সংলগ্ন। ২৪/৭ জরুরি আইসিইউ, অ্যাম্বুলেন্স ও ব্লাড ব্যাংক সেবা',
    noteEn: 'Near Savar Thana Stand. 24/7 ICU ambulance, trauma & blood bank',
    availableHours: '২৪ ঘণ্টা'
  },
  {
    id: 'emer-savar-uhc',
    nameBn: 'সাভার উপজেলা স্বাস্থ্য কমপ্লেক্স জরুরী অ্যাম্বুলেন্স',
    nameEn: 'Savar Upazila Health Complex Ambulance',
    number: '01730324405',
    type: 'ambulance',
    district: 'Dhaka',
    upazila: 'Savar',
    noteBn: 'সাভার থানা স্ট্যান্ড ও সাভার উপজেলা সরকারি জরুরি রোগী পরিবহন সেবা',
    noteEn: 'Savar Upazila government emergency ambulance service',
    availableHours: '২৪ ঘণ্টা'
  },
  {
    id: 'emer-super-savar',
    nameBn: 'সুপার মেডিকেল হাসপাতাল ও অ্যাম্বুলেন্স (সাভার থানা স্ট্যান্ড)',
    nameEn: 'Super Medical Hospital & Ambulance (Savar Thana Stand)',
    number: '01711000999',
    type: 'ambulance',
    district: 'Dhaka',
    upazila: 'Savar Thana Stand',
    noteBn: 'সাভার থানা স্ট্যান্ড, ঢাকা-আরিচা মহাসড়ক। সার্বক্ষণিক জরুরি অ্যাম্বুলেন্স',
    noteEn: 'Savar Thana Stand, Dhaka-Aricha Highway 24/7 emergency ambulance',
    availableHours: '২৪ ঘণ্টা'
  },
  {
    id: 'emer-savar-fire',
    nameBn: 'সাভার ফায়ার সার্ভিস ও সিভিল ডিফেন্স স্টেশন অ্যাম্বুলেন্স',
    nameEn: 'Savar Fire Service & Civil Defence Ambulance',
    number: '027741222',
    type: 'ambulance',
    district: 'Dhaka',
    upazila: 'Savar',
    noteBn: 'সাভার ও আশুলিয়া মহাসড়ক এলাকায় দুর্ঘটনা ও জরুরি উদ্ধার অ্যাম্বুলেন্স',
    noteEn: 'Savar & Ashulia emergency rescue and ambulance dispatch',
    availableHours: '২৪ ঘণ্টা'
  },
  {
    id: 'emer-crp-savar',
    nameBn: 'সিআরপি (CRP) হাসপাতাল সাভার',
    nameEn: 'CRP Hospital Savar',
    number: '027745464',
    type: 'hospital',
    district: 'Dhaka',
    upazila: 'Savar',
    noteBn: 'চাপাইন, সাভার। স্পাইনাল ইনজুরি ও ট্রমা জরুরি চিকিৎসা',
    noteEn: 'Chapain, Savar. Spinal injury & rehabilitation emergency care',
    availableHours: '২৪ ঘণ্টা'
  },
  {
    id: 'emer-chandpur-sadar',
    nameBn: 'চাঁদপুর ২৫০ শয্যা জেনারেল হাসপাতাল অ্যাম্বুলেন্স',
    nameEn: 'Chandpur 250 Bed Sadar Hospital Ambulance',
    number: '01712211990',
    type: 'ambulance',
    district: 'Chandpur',
    upazila: 'Chandpur Sadar',
    noteBn: 'চাঁদপুর সদর হাসপাতাল রক্ত পরিসঞ্চালন ও জরুরি অ্যাম্বুলেন্স',
    noteEn: 'Chandpur Sadar Hospital Blood Transfusion & Ambulance',
    availableHours: '২৪ ঘণ্টা'
  },

  // Major Central Blood Banks (Nationwide Delivery / Support)
  {
    id: 'emer-redcrescent-hq',
    nameBn: 'বাংলাদেশ রেড ক্রিসেন্ট সোসাইটি জাতীয় রক্ত কেন্দ্র',
    nameEn: 'BDRCS National Blood Center (Moghbazar)',
    number: '01811458524',
    type: 'blood_bank',
    district: 'Dhaka',
    upazila: 'Motijheel',
    noteBn: 'মগবাজার, ঢাকা। সকল গ্রুপের বিশুদ্ধ রক্ত, প্লাজমা ও প্লাটিলেট সরবরাহ',
    noteEn: 'Moghbazar, Dhaka. Screened safe blood & platelets 24/7',
    availableHours: '২৪ ঘণ্টা'
  },
  {
    id: 'emer-quantum-shantinagar',
    nameBn: 'কোয়ান্টাম ব্লাড ব্যাংক ও ল্যাব (শান্তিনগর)',
    nameEn: 'Quantum Blood Bank (Shantinagar)',
    number: '01714010869',
    type: 'blood_bank',
    district: 'Dhaka',
    upazila: 'Motijheel',
    noteBn: 'শান্তিনগর, ঢাকা। আধুনিক রক্ত প্রক্রিয়াজাতকরণ ও স্ক্রিনিং কেন্দ্র',
    noteEn: 'Shantinagar, Dhaka. Modern tested blood component bank',
    availableHours: '২৪ ঘণ্টা'
  },
  {
    id: 'emer-quantum-dhanmondi',
    nameBn: 'কোয়ান্টাম ব্লাড ব্যাংক (ধানমন্ডি)',
    nameEn: 'Quantum Blood Bank (Dhanmondi)',
    number: '01711100000',
    type: 'blood_bank',
    district: 'Dhaka',
    upazila: 'Dhanmondi',
    noteBn: 'ধানমন্ডি ও মিরপুর এলাকার জন্য সার্বক্ষণিক রক্ত সেবা',
    noteEn: 'Dhanmondi & Mirpur 24/7 blood components support',
    availableHours: '২৪ ঘণ্টা'
  },
  {
    id: 'emer-sandhani-dmch',
    nameBn: 'সন্ধানী কেন্দ্রীয় রক্ত পরিসঞ্চালন কেন্দ্র (ঢামেক ইউনিট)',
    nameEn: 'Sandhani Central Blood Bank (DMCH Unit)',
    number: '01712211990',
    type: 'blood_bank',
    district: 'Dhaka',
    upazila: 'Dhanmondi',
    noteBn: 'ঢাকা মেডিকেল কলেজ হাসপাতাল প্রাঙ্গণ। স্বেচ্ছাসেবী রক্তদান সংস্থা',
    noteEn: 'DMCH Complex, Dhaka. Voluntary blood donation bank',
    availableHours: '২৪ ঘণ্টা'
  },
  {
    id: 'emer-badhan-du',
    nameBn: 'বাঁধন কেন্দ্রীয় রক্ত পরিসঞ্চালন কেন্দ্র (ঢাকা বিশ্ববিদ্যালয়)',
    nameEn: 'Badhan Central Blood Bank (DU)',
    number: '01534982674',
    type: 'blood_bank',
    district: 'Dhaka',
    upazila: 'Dhanmondi',
    noteBn: 'টিএসসি, ঢাকা বিশ্ববিদ্যালয়। বিনামূল্যে রক্তদাতা সংগ্রহের নেটওয়ার্ক',
    noteEn: 'TSC, Dhaka University. Student voluntary donor network',
    availableHours: 'সকাল ৯টা - রাত ১০টা'
  },
  {
    id: 'emer-police-blood',
    nameBn: 'পুলিশ ব্লাড ব্যাংক (রাজারবাগ কেন্দ্রীয় পুলিশ হাসপাতাল)',
    nameEn: 'Police Blood Bank (Rajarbagh)',
    number: '01713398386',
    type: 'blood_bank',
    district: 'Dhaka',
    upazila: 'Motijheel',
    noteBn: 'রাজারবাগ, ঢাকা। সাধারণ জনগণ ও রোগীদের জন্য জরুরি রক্ত সরবরাহ',
    noteEn: 'Rajarbagh Police Hospital. Open for all emergency patients',
    availableHours: '২৪ ঘণ্টা'
  },
  {
    id: 'emer-al-markazul',
    nameBn: 'আল-মারকাজুল ইসলামী অ্যাম্বুলেন্স ও ব্লাড সার্ভিস',
    nameEn: 'Al-Markazul Islami Ambulance & Blood Service',
    number: '01711818787',
    type: 'ambulance',
    district: 'Dhaka',
    upazila: 'Mohammadpur',
    noteBn: 'শ্যামলী/মোহাম্মদপুর, ঢাকা। আইসিইউ ও নরমাল অ্যাম্বুলেন্স সারা দেশে',
    noteEn: 'ICU, CCU and standard ambulance transport nationwide',
    availableHours: '২৪ ঘণ্টা'
  },
  {
    id: 'emer-thalassemia-fdn',
    nameBn: 'বাংলাদেশ থ্যালাসেমিয়া ফাউন্ডেশন ব্লাড ব্যাংক',
    nameEn: 'Bangladesh Thalassemia Foundation Blood Bank',
    number: '01755589333',
    type: 'blood_bank',
    district: 'Dhaka',
    upazila: 'Uttara',
    noteBn: 'মহাখালী/উত্তরা, ঢাকা। থ্যালাসেমিয়া রোগীদের নিরাপদ রক্ত সরবরাহ',
    noteEn: 'Dedicated safe blood transfusion for Thalassemia patients',
    availableHours: '২৪ ঘণ্টা'
  },

  // Dhaka Division Hospitals & Ambulances
  {
    id: 'emer-dmch-amb',
    nameBn: 'ঢাকা মেডিকেল কলেজ হাসপাতাল (ঢামেক) জরুরী অ্যাম্বুলেন্স',
    nameEn: 'DMCH Emergency Ambulance',
    number: '01712888888',
    type: 'ambulance',
    district: 'Dhaka',
    upazila: 'Dhanmondi',
    noteBn: 'ঢামেক জরুরি বিভাগ রোগী পরিবহন ও আইসিইউ অ্যাম্বুলেন্স',
    noteEn: 'DMCH Emergency Patient transport & ICU ambulance',
    availableHours: '২৪ ঘণ্টা'
  },
  {
    id: 'emer-bssmu-pg',
    nameBn: 'বঙ্গবন্ধু শেখ মুজিব মেডিকেল বিশ্ববিদ্যালয় (BSMMU / পিজি) অ্যাম্বুলেন্স',
    nameEn: 'BSMMU (PG Hospital) Ambulance & Blood Center',
    number: '029661051',
    type: 'hospital',
    district: 'Dhaka',
    upazila: 'Dhanmondi',
    noteBn: 'শাহবাগ, ঢাকা। জরুরি বিভাগ ও ট্রান্সফিউশন মেডিসিন ডিপার্টমেন্ট',
    noteEn: 'Shahbagh, Dhaka. Emergency dept & Transfusion medicine',
    availableHours: '২৪ ঘণ্টা'
  },
  {
    id: 'emer-nicvd-heart',
    nameBn: 'জাতীয় হৃদরোগ ইনস্টিটিউট ও হাসপাতাল (NICVD) অ্যাম্বুলেন্স',
    nameEn: 'National Heart Institute (NICVD) Ambulance',
    number: '029122560',
    type: 'ambulance',
    district: 'Dhaka',
    upazila: 'Mohammadpur',
    noteBn: 'শেরেবাংলা নগর, ঢাকা। হার্ট অ্যাটাক ও সিসিইউ রোগী পরিবহন',
    noteEn: 'Cardiac emergency ICU ambulance service',
    availableHours: '২৪ ঘণ্টা'
  },
  {
    id: 'emer-nitor-pangu',
    nameBn: 'জাতীয় অর্থোপেডিক (পঙ্গু) হাসপাতাল ও অ্যাম্বুলেন্স (NITOR)',
    nameEn: 'NITOR (Pangu Hospital) Ambulance',
    number: '029112521',
    type: 'ambulance',
    district: 'Dhaka',
    upazila: 'Mohammadpur',
    noteBn: 'শ্যামলী, ঢাকা। রোড এক্সিডেন্ট ও ট্রমা রোগী জরুরি সেবা',
    noteEn: 'Accident, trauma and orthopedic emergency care',
    availableHours: '২৪ ঘণ্টা'
  },
  {
    id: 'emer-kurmitola',
    nameBn: 'কুর্মিটোলা জেনারেল হাসপাতাল অ্যাম্বুলেন্স',
    nameEn: 'Kurmitola General Hospital Ambulance',
    number: '01769010200',
    type: 'ambulance',
    district: 'Dhaka',
    upazila: 'Uttara',
    noteBn: 'বিমানবন্দর রোড, ঢাকা। উত্তরা ও বনানী সংলগ্ন জরুরি সেবা',
    noteEn: 'Airport Road, Uttara & Dhaka north ambulance',
    availableHours: '২৪ ঘণ্টা'
  },
  {
    id: 'emer-suhrawardy',
    nameBn: 'শহীদ সোহরাওয়ার্দী মেডিকেল কলেজ হাসপাতাল অ্যাম্বুলেন্স',
    nameEn: 'Suhrawardy Medical Hospital Ambulance',
    number: '029130800',
    type: 'ambulance',
    district: 'Dhaka',
    upazila: 'Mohammadpur',
    noteBn: 'শেরেবাংলা নগর, ঢাকা। সরকারি আধুনিক অ্যাম্বুলেন্স',
    noteEn: 'Govt emergency ambulance transport',
    availableHours: '২৪ ঘণ্টা'
  },

  // Chattogram Division
  {
    id: 'emer-cmch-amb',
    nameBn: 'চট্টগ্রাম মেডিকেল কলেজ হাসপাতাল (চমেক) অ্যাম্বুলেন্স ও ব্লাড ব্যাংক',
    nameEn: 'CMCH Ambulance & Blood Bank',
    number: '01713106190',
    type: 'ambulance',
    district: 'Chattogram',
    upazila: 'Panchlaish',
    noteBn: 'পাঁচলাইশ, চট্টগ্রাম। চট্টগ্রাম বিভাগীয় প্রধান রেফারেল কেন্দ্র',
    noteEn: 'Chattogram division main tertiary medical ambulance',
    availableHours: '২৪ ঘণ্টা'
  },
  {
    id: 'emer-al-manahil-ctg',
    nameBn: 'আল-মানাহিল ওয়েলফেয়ার ফ্রি অ্যাম্বুলেন্স (চট্টগ্রাম)',
    nameEn: 'Al-Manahil Free Ambulance (Chattogram)',
    number: '01841112233',
    type: 'ambulance',
    district: 'Chattogram',
    upazila: 'Kotwali',
    noteBn: 'চট্টগ্রাম মেট্রো ও আশেপাশের উপজেলায় জরুরি বিনামূল্যে অ্যাম্বুলেন্স',
    noteEn: 'Free humanitarian ambulance across Chattogram',
    availableHours: '২৪ ঘণ্টা'
  },
  {
    id: 'emer-ctg-redcrescent',
    nameBn: 'চট্টগ্রাম রেড ক্রিসেন্ট রক্ত কেন্দ্র (আন্দরকিল্লা)',
    nameEn: 'Chattogram Red Crescent Blood Center',
    number: '031633005',
    type: 'blood_bank',
    district: 'Chattogram',
    upazila: 'Kotwali',
    noteBn: 'আন্দরকিল্লা, চট্টগ্রাম। ২৪ ঘণ্টা সার্বক্ষণিক রক্ত সংগ্রহ ও সরবরাহ',
    noteEn: 'Andarkilla, Chattogram. 24/7 safe blood testing',
    availableHours: '২৪ ঘণ্টা'
  },

  // Cumilla Division
  {
    id: 'emer-cumch',
    nameBn: 'কুমিল্লা মেডিকেল কলেজ হাসপাতাল অ্যাম্বুলেন্স ও ব্লাড ব্যাংক',
    nameEn: 'Cumilla Medical College Hospital Ambulance',
    number: '01713222333',
    type: 'ambulance',
    district: 'Cumilla',
    upazila: 'Cumilla Adarsha Sadar',
    noteBn: 'কুচাইতলী, কুমিল্লা। বৃহত্তর কুমিল্লা ও চাঁদপুরের রেফারেল সুবিধা',
    noteEn: 'CuMCH emergency ambulance and blood transfusion',
    availableHours: '২৪ ঘণ্টা'
  },
  {
    id: 'emer-moon-cumilla',
    nameBn: 'মুন হাসপাতাল ও ট্রমা সেন্টার অ্যাম্বুলেন্স (কুমিল্লা)',
    nameEn: 'Moon Hospital Ambulance (Cumilla)',
    number: '01711797878',
    type: 'ambulance',
    district: 'Cumilla',
    upazila: 'Cumilla Adarsha Sadar',
    noteBn: 'শাসনগাছা, কুমিল্লা। আইসিইউ অ্যাম্বুলেন্স ও জরুরি রক্ত ব্যবস্থা',
    noteEn: 'Shasongacha, Cumilla ICU ambulance support',
    availableHours: '২৪ ঘণ্টা'
  },

  // Sylhet Division
  {
    id: 'emer-osmani-sylhet',
    nameBn: 'সিলেট এম.এ.জি. ওসমানী মেডিকেল কলেজ হাসপাতাল অ্যাম্বুলেন্স',
    nameEn: 'Sylhet MAG Osmani Medical Hospital Ambulance',
    number: '01711998877',
    type: 'ambulance',
    district: 'Sylhet',
    upazila: 'Sylhet Sadar',
    noteBn: 'সিলেট সদর। জরুরি অ্যাম্বুলেন্স ও সন্ধানী ব্লাড ব্যাংক',
    noteEn: 'Sylhet division main hospital ambulance & blood bank',
    availableHours: '২৪ ঘণ্টা'
  },
  {
    id: 'emer-ragib-rabeya',
    nameBn: 'জালালাবাদ রাগীব-রাবেয়া মেডিকেল কলেজ অ্যাম্বুলেন্স (সিলেট)',
    nameEn: 'Jalalabad Ragib-Rabeya Medical Ambulance',
    number: '0821719090',
    type: 'ambulance',
    district: 'Sylhet',
    upazila: 'Sylhet Sadar',
    noteBn: 'পাঠানটুলা, সিলেট। সার্বক্ষণিক জরুরি অ্যাম্বুলেন্স সেবা',
    noteEn: 'Pathantula, Sylhet 24/7 ambulance service',
    availableHours: '২৪ ঘণ্টা'
  },

  // Rajshahi Division
  {
    id: 'emer-rmch-rajshahi',
    nameBn: 'রাজশাহী মেডিকেল কলেজ হাসপাতাল (রামেক) অ্যাম্বুলেন্স ও সন্ধানী',
    nameEn: 'Rajshahi Medical Hospital Ambulance & Blood Bank',
    number: '01713456789',
    type: 'ambulance',
    district: 'Rajshahi',
    upazila: 'Boalia',
    noteBn: 'রাজশাহী সদর। উত্তরবঙ্গের প্রধান রক্ত ও জরুরি অ্যাম্বুলেন্স সেবা',
    noteEn: 'Rajshahi division main medical ambulance & Sandhani',
    availableHours: '২৪ ঘণ্টা'
  },

  // Khulna Division
  {
    id: 'emer-kmch-khulna',
    nameBn: 'খুলনা মেডিকেল কলেজ হাসপাতাল অ্যাম্বুলেন্স ও ব্লাড ব্যাংক',
    nameEn: 'Khulna Medical College Hospital Ambulance',
    number: '01713987654',
    type: 'ambulance',
    district: 'Khulna',
    upazila: 'Khulna Sadar',
    noteBn: 'বয়রা, খুলনা। সার্বক্ষণিক জরুরি রোগী পরিবহন ও ব্লাড ব্যাংক',
    noteEn: 'Khulna division central referral ambulance',
    availableHours: '২৪ ঘণ্টা'
  },

  // Barishal Division
  {
    id: 'emer-sbmch-barishal',
    nameBn: 'শের-ই-বাংলা মেডিকেল কলেজ হাসপাতাল (শেবাচিম) অ্যাম্বুলেন্স',
    nameEn: 'Sher-e-Bangla Medical Hospital (SBMCH) Ambulance',
    number: '01713123456',
    type: 'ambulance',
    district: 'Barishal',
    upazila: 'Barishal Sadar',
    noteBn: 'বান্দ রোড, বরিশাল। জরুরি বিভাগ ও ব্লাড ট্রান্সফিউশন',
    noteEn: 'Barishal division tertiary hospital ambulance',
    availableHours: '২৪ ঘণ্টা'
  },

  // Rangpur Division
  {
    id: 'emer-rpmch-rangpur',
    nameBn: 'রংপুর মেডিকেল কলেজ হাসপাতাল অ্যাম্বুলেন্স ও সন্ধানী',
    nameEn: 'Rangpur Medical Hospital Ambulance',
    number: '01713654321',
    type: 'ambulance',
    district: 'Rangpur',
    upazila: 'Rangpur Sadar',
    noteBn: 'ধাপ, রংপুর। রংপুর বিভাগীয় জরুরি সেবা ও রক্ত সংগ্রহ',
    noteEn: 'Rangpur medical ambulance & Sandhani blood bank',
    availableHours: '২৪ ঘণ্টা'
  },

  // Mymensingh Division
  {
    id: 'emer-mmch-mymensingh',
    nameBn: 'ময়মনসিংহ মেডিকেল কলেজ হাসপাতাল (মমেক) অ্যাম্বুলেন্স',
    nameEn: 'Mymensingh Medical Hospital (MMCH) Ambulance',
    number: '01713789012',
    type: 'ambulance',
    district: 'Mymensingh',
    upazila: 'Mymensingh Sadar',
    noteBn: 'চরপাড়া, ময়মনসিংহ। জরুরি রোগী পরিবহন ও ব্লাড ব্যাংক',
    noteEn: 'Mymensingh division central medical ambulance',
    availableHours: '২৪ ঘণ্টা'
  },

  // Nearby Districts: Brahmanbaria, Noakhali, Feni, Laxmipur
  {
    id: 'emer-bbaria-sadar',
    nameBn: 'ব্রাহ্মণবাড়িয়া ২৫০ শয্যা জেনারেল হাসপাতাল অ্যাম্বুলেন্স',
    nameEn: 'Brahmanbaria 250 Bed Sadar Hospital Ambulance',
    number: '01730324500',
    type: 'ambulance',
    district: 'Brahmanbaria',
    upazila: 'Brahmanbaria Sadar',
    noteBn: 'ব্রাহ্মণবাড়িয়া সদর হাসপাতাল ও জরুরি রোগী স্থানান্তর',
    noteEn: 'Brahmanbaria Sadar hospital emergency ambulance',
    availableHours: '২৪ ঘণ্টা'
  },
  {
    id: 'emer-noakhali-sadar',
    nameBn: 'নোয়াখালী ২৫০ শয্যা জেনারেল হাসপাতাল অ্যাম্বুলেন্স',
    nameEn: 'Noakhali 250 Bed Sadar Hospital Ambulance',
    number: '01730324600',
    type: 'ambulance',
    district: 'Noakhali',
    upazila: 'Noakhali Sadar',
    noteBn: 'মাইজদী, নোয়াখালী। জরুরি অ্যাম্বুলেন্স ও রেড ক্রিসেন্ট সহায়তা',
    noteEn: 'Maijdee, Noakhali Sadar hospital ambulance',
    availableHours: '২৪ ঘণ্টা'
  },
  {
    id: 'emer-feni-sadar',
    nameBn: 'ফেনী ২৫০ শয্যা জেনারেল হাসপাতাল অ্যাম্বুলেন্স',
    nameEn: 'Feni 250 Bed Sadar Hospital Ambulance',
    number: '01730324700',
    type: 'ambulance',
    district: 'Feni',
    upazila: 'Feni Sadar',
    noteBn: 'ফেনী সদর হাসপাতাল জরুরি রোগী পরিবহন সার্ভিস',
    noteEn: 'Feni Sadar Hospital emergency patient ambulance',
    availableHours: '২৪ ঘণ্টা'
  },
  {
    id: 'emer-laxmipur-sadar',
    nameBn: 'লক্ষ্মীপুর সদর হাসপাতাল অ্যাম্বুলেন্স',
    nameEn: 'Laxmipur Sadar Hospital Ambulance',
    number: '01730324800',
    type: 'ambulance',
    district: 'Laxmipur',
    upazila: 'Laxmipur Sadar',
    noteBn: 'লক্ষ্মীপুর জেলা সদর সরকারি অ্যাম্বুলেন্স সার্ভিস',
    noteEn: 'Laxmipur district emergency hospital ambulance',
    availableHours: '২৪ ঘণ্টা'
  }
];

