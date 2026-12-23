// Frontend-only data layer for RoktoSetu.
//
// The former Express backend (server.js) has been removed. All data now lives in
// the browser's localStorage. This module mimics the exact request/response
// shapes the UI used to receive from the server, so no component code changed.

const VALID_BLOOD_GROUPS = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];

const DB_KEY = 'roktosetu:db:v1';
const SESSION_KEY = 'roktosetu:session:v1';

// Set to false for a completely empty app (only the coordinator account remains).
const SEED_DEMO_DATA = true;

const memoryStore = new Map();
const storage = (() => {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      const probe = '__roktosetu_probe__';
      window.localStorage.setItem(probe, '1');
      window.localStorage.removeItem(probe);
      return window.localStorage;
    }
  } catch {
    // storage blocked (private mode) - fall through to memory
  }
  return {
    getItem: key => (memoryStore.has(key) ? memoryStore.get(key) : null),
    setItem: (key, value) => memoryStore.set(key, String(value)),
    removeItem: key => memoryStore.delete(key),
  };
})();

function readJSON(key, fallback) {
  try {
    const raw = storage.getItem(key);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    return parsed == null ? fallback : parsed;
  } catch {
    return fallback;
  }
}

function writeJSON(key, value) {
  try {
    storage.setItem(key, JSON.stringify(value));
  } catch {
    // quota exceeded / unavailable - ignore, UI keeps working from memory state
  }
}

function normalizePhone(input) {
  const digits = String(input || '').replace(/[^0-9]/g, '');
  if (digits.startsWith('880') && digits.length >= 13) return '0' + digits.slice(3);
  return digits;
}

// Hides the middle of a phone number so it can be shown on the public board
// without revealing the full contact number (e.g. "017•••••87").
export function maskPhone(input) {
  const digits = String(input || '').replace(/[^0-9]/g, '');
  if (digits.length <= 4) return '••••••••';
  return `${digits.slice(0, 3)}•••••${digits.slice(-2)}`;
}

function clampDurationHours(raw, fallback = 24) {
  const parsed = Number(raw);
  if (!Number.isFinite(parsed) || parsed <= 0) return fallback;
  return Math.max(1, Math.min(72, Math.round(parsed)));
}

function toPublicUser(user) {
  return {
    id: user.id,
    memberId: user.memberId,
    name: user.name,
    phone: user.phone,
    bloodGroup: user.bloodGroup,
    district: user.district,
    upazila: user.upazila,
    isDonor: user.isDonor,
    verificationStatus: user.verificationStatus || 'unverified',
    createdAt: user.createdAt,
  };
}

function sanitizeImageDataUrl(url) {
  if (typeof url !== 'string' || !url.trim()) return undefined;
  const trimmed = url.trim();
  if (trimmed.startsWith('data:image/') && trimmed.length <= 2_500_000) return trimmed;
  if (trimmed.startsWith('https://') && trimmed.length <= 500) return trimmed;
  return undefined;
}

// Builds the optional verification payload from a user/donor submission.
// A member may submit an NID (number and/or photo) and/or a previous donation
// proof photo — any one of them is enough, both are allowed, none is required.
function deriveVerification(body) {
  const nidNumber = typeof body.nidNumber === 'string' ? body.nidNumber.trim().slice(0, 40) : undefined;
  const nidPhotoUrl = sanitizeImageDataUrl(body.nidPhotoUrl);
  const donationProofUrl = sanitizeImageDataUrl(body.donationProofUrl);
  const verificationNote =
    typeof body.verificationNote === 'string' ? body.verificationNote.trim().slice(0, 300) || undefined : undefined;

  const hasAny = Boolean(nidNumber || nidPhotoUrl || donationProofUrl);
  let documentType;
  if (nidPhotoUrl && donationProofUrl) documentType = 'both';
  else if (nidPhotoUrl || nidNumber) documentType = 'nid';
  else if (donationProofUrl) documentType = 'donation_proof';

  return {
    nidNumber,
    nidPhotoUrl,
    donationProofUrl,
    verificationNote,
    documentType,
    documentUrl: nidPhotoUrl || donationProofUrl || undefined,
    verificationStatus: hasAny ? 'pending' : 'unverified',
  };
}

// Bangladeshi NID numbers are 10, 13 or 17 digits long.
function isValidNidNumber(value) {
  return /^\d{10}$/.test(value) || /^\d{13}$/.test(value) || /^\d{17}$/.test(value);
}

// If a member submits any NID detail, BOTH the NID number and a clear NID card
// photo are mandatory, and the number must be a valid Bangladeshi NID format.
// This stops anyone from passing off a random photo or a half-filled NID.
function validateNidInput(body) {
  const rawNid = typeof body.nidNumber === 'string' ? body.nidNumber.trim() : '';
  const nidPhotoUrl = sanitizeImageDataUrl(body.nidPhotoUrl);
  if (!rawNid && !nidPhotoUrl) return { ok: true };

  if (!rawNid || !isValidNidNumber(rawNid))
    return { ok: false, error: 'সঠিক জাতীয় পরিচয়পত্র (NID) নম্বর দিন — ১০, ১৩ অথবা ১৭ ডিজিটের।' };
  if (!nidPhotoUrl)
    return { ok: false, error: 'NID নম্বরের সাথে NID কার্ডের স্পষ্ট ছবি আপলোড করা বাধ্যতামূলক।' };
  return { ok: true };
}

// Lightweight non-cryptographic hash. The data never leaves this browser, so this
// only avoids storing raw passwords - it is not a security boundary.
function simpleHash(str) {
  let h1 = 5381;
  let h2 = 0x811c9dc5;
  for (let i = 0; i < str.length; i += 1) {
    const c = str.charCodeAt(i);
    h1 = ((h1 << 5) + h1 + c) >>> 0;
    h2 = Math.imul(h2 ^ c, 0x01000193) >>> 0;
  }
  return h1.toString(16) + h2.toString(16);
}

function hashSecret(secret) {
  const salt = Math.random().toString(36).slice(2, 10);
  return `${salt}:${simpleHash(`${salt}:${secret}`)}`;
}

function verifySecret(secret, storedHash) {
  if (typeof storedHash !== 'string') return false;
  const parts = storedHash.split(':');
  if (parts.length !== 2) return false;
  const [salt, hash] = parts;
  if (!salt || !hash) return false;
  return simpleHash(`${salt}:${secret}`) === hash;
}

function filterMessagesForUser(db, userId, isAdmin) {
  return db.messages.filter(
    m =>
      m.senderId === userId ||
      m.recipientId === userId ||
      (isAdmin && (m.recipientId === 'user-coordinator' || m.senderId === 'user-coordinator'))
  );
}

function buildSeed() {
  const now = Date.now();
  const iso = ms => new Date(ms).toISOString();
  const hoursLater = h => iso(now + h * 3600 * 1000);

  const coordinator = {
    id: 'user-coordinator',
    memberId: 'RS-1000',
    name: 'রক্তসেতু সমন্বয় কেন্দ্র (সাভার)',
    phone: '01836104687',
    bloodGroup: 'O+',
    district: 'Dhaka',
    upazila: 'Savar Thana Stand',
    isDonor: false,
    createdAt: iso(now),
    passwordHash: hashSecret(Math.random().toString(36)),
  };

  const db = {
    nextMemberSeq: 1001,
    adminPasscodeHash: null,
    users: [coordinator],
    donors: [],
    requests: [],
    feedPosts: [],
    notifications: [],
    messages: [],
    reports: [],
  };

  if (!SEED_DEMO_DATA) return db;

  const people = [
    ['আরিফুল ইসলাম', 'O+', 'Dhaka', 'Savar Thana Stand', '01711000001', 'male', 5],
    ['সাদিয়া আক্তার', 'A+', 'Dhaka', 'Dhamrai', '01711000002', 'female', 3],
    ['মেহেদী হাসান', 'B+', 'Dhaka', 'Ashulia', '01711000003', 'male', 8],
    ['নুসরাত জাহান', 'AB+', 'Dhaka', 'Savar Thana Stand', '01711000004', 'female', 2],
    ['তানভীর আহমেদ', 'O-', 'Gazipur', 'Kaliakair', '01711000005', 'male', 6],
  ].map(([name, bloodGroup, district, upazila, phone, gender, totalDonations], i) => ({
    id: `user-demo-${i + 1}`,
    memberId: `RS-${1001 + i}`,
    name,
    phone,
    bloodGroup,
    district,
    upazila,
    isDonor: true,
    createdAt: iso(now - (i + 1) * 86400000),
    passwordHash: hashSecret(Math.random().toString(36)),
    gender,
    totalDonations,
  }));

  db.users.push(...people);
  db.nextMemberSeq = 1001 + people.length;

  db.donors = people.map((p, i) => ({
    id: `donor-demo-${i + 1}`,
    userId: p.id,
    memberId: p.memberId,
    name: p.name,
    bloodGroup: p.bloodGroup,
    phone: p.phone,
    altPhone: p.phone,
    district: p.district,
    upazila: p.upazila,
    address: `${p.upazila}, ${p.district}`,
    gender: p.gender,
    isAvailable: true,
    totalDonations: p.totalDonations,
    isEmergencyReady: true,
    verificationStatus: i % 2 === 0 ? 'verified' : 'unverified',
    createdAt: p.createdAt,
  }));

  db.requests = [
    {
      id: 'req-demo-1',
      requesterId: 'user-demo-3',
      requesterMemberId: 'RS-1003',
      patientName: 'শাহিনা বেগম',
      patientAge: 52,
      bloodGroup: 'B+',
      unitsNeeded: 2,
      unitsFulfilled: 0,
      hospitalName: 'এনাম মেডিকেল কলেজ হাসপাতাল',
      hospitalAddress: 'Savar Thana Stand, Dhaka',
      district: 'Dhaka',
      upazila: 'Savar Thana Stand',
      urgency: 'immediate',
      reason: 'operation',
      contactName: 'মেহেদী হাসান',
      contactPhone1: '01711000003',
      dateNeeded: iso(now).split('T')[0],
      status: 'urgent',
      pledges: [],
      durationHours: 72,
      expiresAt: hoursLater(72),
      createdAt: iso(now - 3600 * 1000),
    },
    {
      id: 'req-demo-2',
      requesterId: 'user-demo-5',
      requesterMemberId: 'RS-1005',
      patientName: 'রফিক উদ্দিন',
      patientAge: 34,
      bloodGroup: 'O-',
      unitsNeeded: 1,
      unitsFulfilled: 0,
      hospitalName: 'গাজীপুর শহীদ তাজউদ্দীন আহমদ মেডিকেল কলেজ',
      hospitalAddress: 'Kaliakair, Gazipur',
      district: 'Gazipur',
      upazila: 'Kaliakair',
      urgency: 'immediate',
      reason: 'accident',
      contactName: 'তানভীর আহমেদ',
      contactPhone1: '01711000005',
      dateNeeded: iso(now).split('T')[0],
      status: 'urgent',
      pledges: [],
      durationHours: 48,
      expiresAt: hoursLater(48),
      createdAt: iso(now - 2 * 3600 * 1000),
    },
  ];

  db.feedPosts = [
    {
      id: 'feed-demo-1',
      type: 'need_blood',
      status: 'open',
      authorId: 'user-demo-2',
      authorMemberId: 'RS-1002',
      authorName: 'সাদিয়া আক্তার',
      authorPhone: '01711000002',
      bloodGroup: 'A+',
      unitsNeeded: 1,
      district: 'Dhaka',
      upazila: 'Dhamrai',
      hospitalOrLocation: 'ঢাকা মেডিকেল কলেজ হাসপাতাল',
      message: 'আমার আত্মীয়ের জন্য জরুরি ভিত্তিতে ১ ব্যাগ A+ রক্ত প্রয়োজন। অনুগ্রহ করে যোগাযোগ করুন।',
      comments: [],
      durationHours: 48,
      expiresAt: hoursLater(48),
      createdAt: iso(now - 1800 * 1000),
    },
    {
      id: 'feed-demo-2',
      type: 'donate_offer',
      status: 'open',
      authorId: 'user-demo-4',
      authorMemberId: 'RS-1004',
      authorName: 'নুসরাত জাহান',
      authorPhone: '01711000004',
      bloodGroup: 'AB+',
      district: 'Dhaka',
      upazila: 'Savar Thana Stand',
      hospitalOrLocation: 'সাভার থানা স্ট্যান্ড',
      message: 'আমি AB+ রক্ত দিতে প্রস্তুত। সাভার ও আশেপাশের এলাকায় যেকোনো প্রয়োজনে যোগাযোগ করতে পারেন।',
      comments: [],
      createdAt: iso(now - 5400 * 1000),
    },
  ];

  db.notifications = [
    {
      id: 'notif-demo-1',
      title: 'জরুরি রক্ত প্রয়োজন: B+',
      message: 'এনাম মেডিকেল কলেজ হাসপাতাল এ শাহিনা বেগম এর জন্য 2 ব্যাগ রক্ত প্রয়োজন!',
      type: 'emergency_request',
      timestamp: 'এইমাত্র',
      read: false,
      linkId: 'req-demo-1',
    },
    {
      id: 'notif-demo-2',
      title: 'নতুন রক্তদাতা যুক্ত হয়েছেন',
      message: 'নুসরাত জাহান (AB+, Savar Thana Stand) রক্তসেতু নেটওয়ার্কে যুক্ত হয়েছেন!',
      type: 'donor_joined',
      timestamp: 'এইমাত্র',
      read: false,
      linkId: 'donor-demo-4',
    },
  ];

  return db;
}

function loadDb() {
  const existing = readJSON(DB_KEY, null);
  if (existing && Array.isArray(existing.users) && Array.isArray(existing.donors) && Array.isArray(existing.requests)) {
    if (!Array.isArray(existing.messages)) existing.messages = [];
    if (!Array.isArray(existing.feedPosts)) existing.feedPosts = [];
    if (!Array.isArray(existing.notifications)) existing.notifications = [];
    if (!Array.isArray(existing.reports)) existing.reports = [];
    if (typeof existing.nextMemberSeq !== 'number' || existing.nextMemberSeq < 1001) existing.nextMemberSeq = 1001;
    return existing;
  }
  const seeded = buildSeed();
  writeJSON(DB_KEY, seeded);
  return seeded;
}

function saveDb(db) {
  writeJSON(DB_KEY, db);
}

function getSession() {
  return readJSON(SESSION_KEY, null);
}

function setSession(session) {
  if (session && (session.uid || session.isAdmin)) {
    writeJSON(SESSION_KEY, session);
  } else {
    storage.removeItem(SESSION_KEY);
  }
}

function pruneExpired(db) {
  const now = Date.now();
  db.feedPosts = db.feedPosts.filter(
    p => !(p.type === 'need_blood' && p.expiresAt && Date.parse(p.expiresAt) <= now)
  );
  db.requests = db.requests.filter(r => !(r.expiresAt && Date.parse(r.expiresAt) <= now));
}

const ok = (status, data) => ({ ok: true, status, data: data || {} });
const fail = (status, error) => ({ ok: false, status, data: { error } });

export async function localApiRequest(url, options = {}) {
  const method = (options.method || 'GET').toUpperCase();
  let body = {};
  if (typeof options.body === 'string' && options.body) {
    try {
      body = JSON.parse(options.body);
    } catch {
      body = {};
    }
  }

  const path = String(url).split('?')[0].replace(/\/+$/, '');
  const db = loadDb();
  const session = getSession() || {};
  const isAdmin = Boolean(session.isAdmin);
  const currentUser = session.uid ? db.users.find(u => u.id === session.uid) || null : null;
  const adminClaimed = () => Boolean(db.adminPasscodeHash);

  const requireUser = () => {
    if (!currentUser) return fail(401, 'অনুগ্রহ করে প্রথমে লগইন বা নতুন আইডি তৈরি করুন।');
    return null;
  };
  const requireAdmin = () => {
    if (!isAdmin) return fail(403, 'অ্যাডমিন অনুমোদন প্রয়োজন।');
    return null;
  };

  // ---- AUTH ----
  if (method === 'GET' && path === '/api/auth/me') {
    return ok(200, {
      user: currentUser ? toPublicUser(currentUser) : null,
      isAdmin,
      adminClaimed: adminClaimed(),
    });
  }

  if (method === 'POST' && path === '/api/auth/register') {
    const name = typeof body.name === 'string' ? body.name.trim() : '';
    const phone = normalizePhone(body.phone);
    const password = typeof body.password === 'string' ? body.password : '';
    const confirmPassword = typeof body.confirmPassword === 'string' ? body.confirmPassword : '';
    const bloodGroup = body.bloodGroup;
    const district = typeof body.district === 'string' && body.district.trim() ? body.district.trim() : 'Dhaka';
    const upazila =
      typeof body.upazila === 'string' && body.upazila.trim() ? body.upazila.trim() : 'Savar Thana Stand';
    const address =
      typeof body.address === 'string' && body.address.trim() ? body.address.trim() : `${upazila}, ${district}`;
    const joinAsDonor = body.joinAsDonor !== false;

    if (name.length < 2 || name.length > 80) return fail(400, 'অনুগ্রহ করে আপনার সঠিক নাম লিখুন (কমপক্ষে ২ অক্ষর)।');
    if (phone.length < 10 || phone.length > 15)
      return fail(400, 'সঠিক ১১ সংখ্যার মোবাইল নম্বর দিন (যেমন: 01XXXXXXXXX)।');
    if (!VALID_BLOOD_GROUPS.includes(bloodGroup)) return fail(400, 'সঠিক রক্তের গ্রুপ নির্বাচন করুন।');
    if (password.length < 4 || password.length > 100) return fail(400, 'পাসওয়ার্ড কমপক্ষে ৪ অক্ষরের হতে হবে।');
    if (password !== confirmPassword) return fail(400, 'পাসওয়ার্ড এবং নিশ্চিত পাসওয়ার্ড মেলেনি!');

    const existing = db.users.find(u => normalizePhone(u.phone) === phone);
    if (existing)
      return fail(409, 'এই মোবাইল নম্বর দিয়ে আগেই আইডি খোলা হয়েছে। অনুগ্রহ করে লগইন করুন।');

    const memberId = `RS-${db.nextMemberSeq}`;
    db.nextMemberSeq += 1;
    const nidCheck = validateNidInput(body);
    if (!nidCheck.ok) return fail(400, nidCheck.error);

    const verification = deriveVerification(body);
    const newUser = {
      id: `user-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      memberId,
      name,
      phone,
      bloodGroup,
      district,
      upazila,
      isDonor: joinAsDonor,
      createdAt: new Date().toISOString(),
      passwordHash: hashSecret(password),
      nidNumber: verification.nidNumber,
      nidPhotoUrl: verification.nidPhotoUrl,
      donationProofUrl: verification.donationProofUrl,
      verificationNote: verification.verificationNote,
      documentType: verification.documentType,
      verificationStatus: verification.verificationStatus,
    };
    db.users.push(newUser);

    let createdDonor = null;
    if (joinAsDonor) {
      createdDonor = {
        id: `donor-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
        userId: newUser.id,
        memberId: newUser.memberId,
        name: newUser.name,
        bloodGroup: newUser.bloodGroup,
        phone: newUser.phone,
        altPhone: newUser.phone,
        district: newUser.district,
        upazila: newUser.upazila,
        address,
        gender: body.gender === 'female' || body.gender === 'other' ? body.gender : 'male',
        isAvailable: true,
        totalDonations: 0,
        isEmergencyReady: true,
        verificationStatus: verification.verificationStatus,
        documentType: verification.documentType,
        documentUrl: verification.documentUrl,
        nidNumber: verification.nidNumber,
        nidPhotoUrl: verification.nidPhotoUrl,
        donationProofUrl: verification.donationProofUrl,
        documentNote: verification.verificationNote,
        photoUrl: sanitizeImageDataUrl(body.photoUrl),
        createdAt: new Date().toISOString(),
      };
      db.donors.unshift(createdDonor);
      db.notifications.unshift({
        id: `notif-${Date.now()}`,
        title: 'নতুন রক্তদাতা ও সদস্য যুক্ত হয়েছেন',
        message: `${newUser.name} (${newUser.memberId}, ${newUser.bloodGroup}, ${newUser.upazila}) রক্তসেতু নেটওয়ার্কে যুক্ত হয়েছেন!`,
        type: 'donor_joined',
        timestamp: 'এইমাত্র',
        read: false,
        linkId: createdDonor.id,
      });
    }

    setSession({ uid: newUser.id, isAdmin });
    saveDb(db);
    return ok(201, { user: toPublicUser(newUser), donor: createdDonor, token: 'local' });
  }

  if (method === 'POST' && path === '/api/auth/login') {
    const phone = normalizePhone(body.phone);
    const password = typeof body.password === 'string' ? body.password : '';
    if (!phone || !password) return fail(400, 'মোবাইল নম্বর এবং পাসওয়ার্ড দিন।');

    const user = db.users.find(u => normalizePhone(u.phone) === phone && u.id !== 'user-coordinator');
    if (!user || !verifySecret(password, user.passwordHash))
      return fail(401, 'মোবাইল নম্বর বা পাসওয়ার্ড সঠিক নয়।');

    setSession({ uid: user.id, isAdmin });
    return ok(200, { user: toPublicUser(user), token: 'local' });
  }

  if (method === 'POST' && path === '/api/auth/logout') {
    setSession(isAdmin ? { isAdmin: true } : null);
    return ok(200, { ok: true, token: isAdmin ? 'local' : null });
  }

  // ---- ADMIN AUTH ----
  if (method === 'POST' && path === '/api/admin/login') {
    const passcode = typeof body.passcode === 'string' ? body.passcode.trim() : '';
    if (!db.adminPasscodeHash) return fail(412, 'প্রথমবার অ্যাডমিন পাসকোড নির্ধারণ করুন।');
    if (!verifySecret(passcode, db.adminPasscodeHash))
      return fail(401, 'ভুল পাসকোড! অনুগ্রহ করে পুনরায় চেষ্টা করুন।');
    setSession({ uid: currentUser ? currentUser.id : undefined, isAdmin: true });
    return ok(200, { isAdmin: true, token: 'local' });
  }

  if (method === 'POST' && path === '/api/admin/claim') {
    if (db.adminPasscodeHash) return fail(409, 'অ্যাডমিন পাসকোড ইতিমধ্যেই নির্ধারিত আছে।');
    const passcode = typeof body.passcode === 'string' ? body.passcode.trim() : '';
    if (passcode.length < 6) return fail(400, 'কমপক্ষে ৬ অক্ষরের নিরাপদ পাসকোড দিন।');
    db.adminPasscodeHash = hashSecret(passcode);
    saveDb(db);
    setSession({ uid: currentUser ? currentUser.id : undefined, isAdmin: true });
    return ok(200, { isAdmin: true, token: 'local' });
  }

  if (method === 'POST' && path === '/api/admin/logout') {
    setSession(currentUser ? { uid: currentUser.id, isAdmin: false } : null);
    return ok(200, { isAdmin: false, token: 'local' });
  }

  // ---- BOOTSTRAP ----
  if (method === 'GET' && path === '/api/bootstrap') {
    const deny = requireUser();
    if (deny) return deny;
    pruneExpired(db);
    saveDb(db);
    return ok(200, {
      user: toPublicUser(currentUser),
      isAdmin,
      adminClaimed: adminClaimed(),
      donors: db.donors,
      requests: db.requests,
      feedPosts: db.feedPosts,
      notifications: db.notifications.slice(0, 60),
      messages: filterMessagesForUser(db, currentUser.id, isAdmin),
      reports: isAdmin ? db.reports : [],
    });
  }

  // ---- PUBLIC BOOTSTRAP (anonymous visitors, no login required) ----
  // Phone numbers are masked here so the community board can be browsed
  // without exposing contact numbers to scrapers. Real numbers are only used
  // internally when a logged-in member contacts someone through the site SMS.
  if (method === 'GET' && path === '/api/public/bootstrap') {
    pruneExpired(db);
    saveDb(db);
    return ok(200, {
      donors: db.donors,
      requests: db.requests.map(r => ({ ...r, contactPhone1: maskPhone(r.contactPhone1) })),
      feedPosts: db.feedPosts.map(p => ({ ...p, authorPhone: maskPhone(p.authorPhone) })),
    });
  }

  // ---- DONORS ----
  if (method === 'POST' && path === '/api/donors') {
    const deny = requireUser();
    if (deny) return deny;

    const name = typeof body.name === 'string' ? body.name.trim() : '';
    const phone = typeof body.phone === 'string' ? body.phone.trim() : '';
    const bloodGroup = body.bloodGroup;
    if (!name || !phone || !VALID_BLOOD_GROUPS.includes(bloodGroup))
      return fail(400, 'সঠিক নাম, ফোন এবং রক্তের গ্রুপ দিন।');

    const nidCheck = validateNidInput(body);
    if (!nidCheck.ok) return fail(400, nidCheck.error);

    const donorVerification = deriveVerification(body);
    const newDonor = {
      id: `donor-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      userId: currentUser.id,
      memberId: currentUser.memberId,
      name,
      bloodGroup,
      phone,
      altPhone: typeof body.altPhone === 'string' ? body.altPhone.trim() : undefined,
      district:
        typeof body.district === 'string' && body.district.trim() ? body.district.trim() : currentUser.district,
      upazila: typeof body.upazila === 'string' && body.upazila.trim() ? body.upazila.trim() : currentUser.upazila,
      address:
        typeof body.address === 'string' && body.address.trim()
          ? body.address.trim()
          : `${currentUser.upazila}, ${currentUser.district}`,
      gender: body.gender === 'female' || body.gender === 'other' ? body.gender : 'male',
      dateOfBirth: typeof body.dateOfBirth === 'string' ? body.dateOfBirth : undefined,
      weightKg: typeof body.weightKg === 'number' ? body.weightKg : undefined,
      isAvailable: body.isAvailable !== false,
      lastDonationDate: typeof body.lastDonationDate === 'string' ? body.lastDonationDate : undefined,
      totalDonations: typeof body.totalDonations === 'number' ? body.totalDonations : 0,
      isEmergencyReady: body.isEmergencyReady !== false,
      verificationStatus:
        donorVerification.verificationStatus === 'pending'
          ? 'pending'
          : currentUser.verificationStatus || 'unverified',
      documentType: donorVerification.documentType,
      documentUrl: donorVerification.documentUrl,
      nidNumber: donorVerification.nidNumber,
      nidPhotoUrl: donorVerification.nidPhotoUrl,
      donationProofUrl: donorVerification.donationProofUrl,
      documentNote: donorVerification.verificationNote,
      photoUrl: sanitizeImageDataUrl(body.photoUrl),
      bio: typeof body.bio === 'string' ? body.bio.trim().slice(0, 300) : undefined,
      createdAt: new Date().toISOString(),
    };

    db.donors.unshift(newDonor);
    db.notifications.unshift({
      id: `notif-${Date.now()}`,
      title: 'নতুন রক্তদাতা যুক্ত হয়েছেন',
      message: `${newDonor.name} (${newDonor.bloodGroup}, ${newDonor.upazila}) একজন নতুন রক্তদাতা হিসেবে যুক্ত হয়েছেন!`,
      type: 'donor_joined',
      timestamp: 'এইমাত্র',
      read: false,
      linkId: newDonor.id,
    });
    saveDb(db);
    return ok(201, { donor: newDonor });
  }

  const donorVerifyMatch = path.match(/^\/api\/donors\/([^/]+)\/verify$/);
  if (method === 'PATCH' && donorVerifyMatch) {
    const deny = requireAdmin();
    if (deny) return deny;
    const donor = db.donors.find(d => d.id === donorVerifyMatch[1]);
    if (!donor) return fail(404, 'Donor not found');
    donor.verificationStatus = body.status === 'verified' ? 'verified' : 'unverified';
    const linkedUser = db.users.find(u => u.id === donor.userId);
    if (linkedUser) linkedUser.verificationStatus = donor.verificationStatus;
    if (donor.verificationStatus === 'verified') {
      db.notifications.unshift({
        id: `notif-${Date.now()}`,
        title: 'ডোনার প্রোফাইল ভেরিফাইড',
        message: `${donor.name} এর প্রোফাইল অ্যাডমিন কর্তৃক সফলভাবে ভেরিফাই করা হয়েছে।`,
        type: 'verification_approved',
        timestamp: 'এইমাত্র',
        read: false,
        linkId: donor.id,
      });
    }
    saveDb(db);
    return ok(200, { donor });
  }

  const donorMatch = path.match(/^\/api\/donors\/([^/]+)$/);
  if (donorMatch) {
    const deny = requireUser();
    if (deny) return deny;
    const idx = db.donors.findIndex(d => d.id === donorMatch[1]);
    if (idx === -1) return fail(404, 'Donor not found');
    const donor = db.donors[idx];

    if (method === 'DELETE') {
      if (!isAdmin && donor.userId !== currentUser.id) return fail(403, 'অনুমতি নেই।');
      db.donors.splice(idx, 1);
      saveDb(db);
      return ok(200, { ok: true });
    }

    if (method === 'PATCH') {
      if (!isAdmin && donor.userId !== currentUser.id) return fail(403, 'অনুমতি নেই।');
      if (typeof body.name === 'string' && body.name.trim()) donor.name = body.name.trim().slice(0, 80);
      if (VALID_BLOOD_GROUPS.includes(body.bloodGroup)) donor.bloodGroup = body.bloodGroup;
      if (typeof body.phone === 'string' && body.phone.trim()) donor.phone = body.phone.trim().slice(0, 20);
      if (typeof body.altPhone === 'string') donor.altPhone = body.altPhone.trim().slice(0, 20) || undefined;
      if (typeof body.district === 'string' && body.district.trim()) donor.district = body.district.trim();
      if (typeof body.upazila === 'string' && body.upazila.trim()) donor.upazila = body.upazila.trim();
      if (typeof body.address === 'string' && body.address.trim()) donor.address = body.address.trim().slice(0, 200);
      if (body.gender === 'male' || body.gender === 'female' || body.gender === 'other') donor.gender = body.gender;
      if (typeof body.weightKg === 'number') donor.weightKg = body.weightKg;
      if (typeof body.dateOfBirth === 'string') donor.dateOfBirth = body.dateOfBirth || undefined;
      if (typeof body.isAvailable === 'boolean') donor.isAvailable = body.isAvailable;
      if (typeof body.lastDonationDate === 'string') donor.lastDonationDate = body.lastDonationDate || undefined;
      if (typeof body.totalDonations === 'number') donor.totalDonations = Math.max(0, body.totalDonations);
      if (typeof body.isEmergencyReady === 'boolean') donor.isEmergencyReady = body.isEmergencyReady;
      if (typeof body.bio === 'string') donor.bio = body.bio.trim().slice(0, 300) || undefined;
      if (body.photoUrl === null) {
        donor.photoUrl = undefined;
      } else if (typeof body.photoUrl === 'string') {
        const sanitized = sanitizeImageDataUrl(body.photoUrl);
        if (sanitized) donor.photoUrl = sanitized;
      }
      // Optional verification documents can be added or updated later.
      const hasVerificationInput =
        'nidNumber' in body ||
        'nidPhotoUrl' in body ||
        'donationProofUrl' in body ||
        'verificationNote' in body;
      if (hasVerificationInput) {
        // Merge with what the donor already has so a partial update keeps the
        // existing NID photo/number, then enforce the "both together" rule.
        const mergedVerification = {
          nidNumber: 'nidNumber' in body ? body.nidNumber : donor.nidNumber,
          nidPhotoUrl: 'nidPhotoUrl' in body ? body.nidPhotoUrl : donor.nidPhotoUrl,
          donationProofUrl: 'donationProofUrl' in body ? body.donationProofUrl : donor.donationProofUrl,
          verificationNote: 'verificationNote' in body ? body.verificationNote : donor.documentNote,
        };
        const nidCheck = validateNidInput(mergedVerification);
        if (!nidCheck.ok) return fail(400, nidCheck.error);

        const v = deriveVerification(mergedVerification);
        donor.nidNumber = v.nidNumber;
        donor.nidPhotoUrl = v.nidPhotoUrl;
        donor.donationProofUrl = v.donationProofUrl;
        donor.documentNote = v.verificationNote;
        donor.documentType = v.documentType;
        donor.documentUrl = v.documentUrl;
        if (v.verificationStatus === 'pending' && donor.verificationStatus !== 'verified')
          donor.verificationStatus = 'pending';
        const linkedUser = db.users.find(u => u.id === donor.userId);
        if (linkedUser && donor.verificationStatus !== 'verified') {
          linkedUser.verificationStatus =
            v.verificationStatus === 'pending' ? 'pending' : linkedUser.verificationStatus || 'unverified';
          linkedUser.documentType = v.documentType;
          linkedUser.nidNumber = v.nidNumber;
          linkedUser.nidPhotoUrl = v.nidPhotoUrl;
          linkedUser.donationProofUrl = v.donationProofUrl;
        }
      }
      saveDb(db);
      return ok(200, { donor });
    }
  }

  // ---- REQUESTS ----
  if (method === 'POST' && path === '/api/requests') {
    const deny = requireUser();
    if (deny) return deny;

    const patientName = typeof body.patientName === 'string' ? body.patientName.trim() : '';
    const hospitalName = typeof body.hospitalName === 'string' ? body.hospitalName.trim() : '';
    const contactPhone1 = typeof body.contactPhone1 === 'string' ? body.contactPhone1.trim() : '';
    const bloodGroup = body.bloodGroup;
    if (!patientName || !hospitalName || !contactPhone1 || !VALID_BLOOD_GROUPS.includes(bloodGroup))
      return fail(400, 'রোগীর নাম, রক্তের গ্রুপ, হাসপাতাল ও ফোন নম্বর দিন।');

    const durationHours = clampDurationHours(body.durationHours, 24);
    const now = Date.now();
    const newReq = {
      id: `req-${now}-${Math.floor(Math.random() * 1000)}`,
      requesterId: currentUser.id,
      requesterMemberId: currentUser.memberId,
      patientName,
      patientAge: Math.max(0, Math.min(120, Number(body.patientAge) || 30)),
      bloodGroup,
      unitsNeeded: Math.max(1, Math.min(20, Number(body.unitsNeeded) || 1)),
      unitsFulfilled: 0,
      hospitalName,
      hospitalAddress:
        typeof body.hospitalAddress === 'string' && body.hospitalAddress.trim()
          ? body.hospitalAddress.trim()
          : `${body.upazila || currentUser.upazila}, ${body.district || currentUser.district}`,
      district:
        typeof body.district === 'string' && body.district.trim() ? body.district.trim() : currentUser.district,
      upazila: typeof body.upazila === 'string' && body.upazila.trim() ? body.upazila.trim() : currentUser.upazila,
      urgency: body.urgency || 'immediate',
      reason: body.reason || 'other',
      reasonText: typeof body.reasonText === 'string' ? body.reasonText.trim() : undefined,
      contactName:
        typeof body.contactName === 'string' && body.contactName.trim() ? body.contactName.trim() : currentUser.name,
      contactPhone1,
      contactPhone2: typeof body.contactPhone2 === 'string' ? body.contactPhone2.trim() || undefined : undefined,
      dateNeeded:
        typeof body.dateNeeded === 'string' && body.dateNeeded.trim()
          ? body.dateNeeded
          : new Date().toISOString().split('T')[0],
      timeNeeded: typeof body.timeNeeded === 'string' ? body.timeNeeded.trim() || undefined : undefined,
      hemoglobin: typeof body.hemoglobin === 'string' ? body.hemoglobin.trim() || undefined : undefined,
      note: typeof body.note === 'string' ? body.note.trim().slice(0, 500) || undefined : undefined,
      status: body.urgency === 'immediate' ? 'urgent' : 'active',
      pledges: [],
      durationHours,
      expiresAt: new Date(now + durationHours * 3600 * 1000).toISOString(),
      createdAt: new Date(now).toISOString(),
    };

    db.requests.unshift(newReq);
    db.notifications.unshift({
      id: `notif-${Date.now()}`,
      title: `জরুরি রক্ত প্রয়োজন: ${newReq.bloodGroup}`,
      message: `${newReq.hospitalName} এ ${newReq.patientName} এর জন্য ${newReq.unitsNeeded} ব্যাগ রক্ত প্রয়োজন!`,
      type: 'emergency_request',
      timestamp: 'এইমাত্র',
      read: false,
      linkId: newReq.id,
    });
    saveDb(db);
    return ok(201, { request: newReq });
  }

  const reqPledgeMatch = path.match(/^\/api\/requests\/([^/]+)\/pledge$/);
  if (method === 'POST' && reqPledgeMatch) {
    const deny = requireUser();
    if (deny) return deny;
    const targetReq = db.requests.find(r => r.id === reqPledgeMatch[1]);
    if (!targetReq) return fail(404, 'রক্তের আবেদন খুঁজে পাওয়া যায়নি।');

    const donorName =
      typeof body.donorName === 'string' && body.donorName.trim() ? body.donorName.trim() : currentUser.name;
    const donorPhone =
      typeof body.donorPhone === 'string' && body.donorPhone.trim() ? body.donorPhone.trim() : currentUser.phone;
    const donorBloodGroup = VALID_BLOOD_GROUPS.includes(body.donorBloodGroup)
      ? body.donorBloodGroup
      : currentUser.bloodGroup;
    const messageText = typeof body.message === 'string' ? body.message.trim().slice(0, 500) : '';

    targetReq.pledges.push({
      id: `p-${Date.now()}`,
      donorUserId: currentUser.id,
      donorMemberId: currentUser.memberId,
      donorName,
      donorPhone,
      donorBloodGroup,
      timestamp: new Date().toISOString(),
      message: messageText || undefined,
    });
    targetReq.unitsFulfilled = Math.min(targetReq.unitsNeeded, targetReq.unitsFulfilled + 1);
    if (targetReq.unitsFulfilled >= targetReq.unitsNeeded) targetReq.status = 'fulfilled';

    const recipientId = targetReq.requesterId || 'user-coordinator';
    const recipientUser = db.users.find(u => u.id === recipientId);
    const smsMsg = {
      id: `sms-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      requestId: targetReq.id,
      requestSummary: `${targetReq.bloodGroup} — ${targetReq.patientName} (${targetReq.hospitalName})`,
      senderId: currentUser.id,
      senderMemberId: currentUser.memberId,
      senderName: donorName,
      senderPhone: donorPhone,
      senderBloodGroup: donorBloodGroup,
      recipientId,
      recipientMemberId: targetReq.requesterMemberId || recipientUser?.memberId || 'RS-1000',
      recipientName: targetReq.contactName,
      recipientPhone: targetReq.contactPhone1,
      body:
        messageText ||
        `আমি রক্ত দিতে চাই (${donorBloodGroup})। আমার নাম ${donorName} (${currentUser.memberId}), মোবাইল: ${donorPhone}। রোগী ${targetReq.patientName} এর জন্য যোগাযোগ করতে পারেন।`,
      readByRecipient: recipientId === currentUser.id,
      createdAt: new Date().toISOString(),
    };
    db.messages.push(smsMsg);

    db.notifications.unshift({
      id: `notif-${Date.now()}`,
      title: 'রক্তদানের সাড়া পাওয়া গেছে!',
      message: `${donorName} (${donorBloodGroup}) ${targetReq.patientName} এর জন্য রক্তদানে সম্মতি দিয়েছেন।`,
      type: 'system_alert',
      timestamp: 'এইমাত্র',
      read: false,
      linkId: targetReq.id,
    });

    saveDb(db);
    return ok(201, { request: targetReq, sms: smsMsg });
  }

  const reqStatusMatch = path.match(/^\/api\/requests\/([^/]+)\/status$/);
  if (method === 'PATCH' && reqStatusMatch) {
    const deny = requireUser();
    if (deny) return deny;
    const targetReq = db.requests.find(r => r.id === reqStatusMatch[1]);
    if (!targetReq) return fail(404, 'Request not found');
    if (!isAdmin && targetReq.requesterId !== currentUser.id) return fail(403, 'অনুমতি নেই।');
    const status = body.status;
    if (status === 'urgent' || status === 'active' || status === 'fulfilled' || status === 'cancelled') {
      targetReq.status = status;
      saveDb(db);
    }
    return ok(200, { request: targetReq });
  }

  const reqMatch = path.match(/^\/api\/requests\/([^/]+)$/);
  if (reqMatch) {
    const deny = requireUser();
    if (deny) return deny;
    const idx = db.requests.findIndex(r => r.id === reqMatch[1]);
    if (idx === -1) return fail(404, 'Request not found');
    const targetReq = db.requests[idx];

    if (method === 'DELETE') {
      if (!isAdmin && targetReq.requesterId !== currentUser.id) return fail(403, 'অনুমতি নেই।');
      db.requests.splice(idx, 1);
      saveDb(db);
      return ok(200, { ok: true });
    }

    if (method === 'PATCH') {
      if (!isAdmin && targetReq.requesterId !== currentUser.id) return fail(403, 'অনুমতি নেই।');
      if (typeof body.patientName === 'string' && body.patientName.trim())
        targetReq.patientName = body.patientName.trim().slice(0, 80);
      if (body.patientAge !== undefined)
        targetReq.patientAge = Math.max(0, Math.min(120, Number(body.patientAge) || targetReq.patientAge));
      if (VALID_BLOOD_GROUPS.includes(body.bloodGroup)) targetReq.bloodGroup = body.bloodGroup;
      if (body.unitsNeeded !== undefined)
        targetReq.unitsNeeded = Math.max(1, Math.min(20, Number(body.unitsNeeded) || targetReq.unitsNeeded));
      if (typeof body.hospitalName === 'string' && body.hospitalName.trim())
        targetReq.hospitalName = body.hospitalName.trim().slice(0, 140);
      if (typeof body.hospitalAddress === 'string')
        targetReq.hospitalAddress = body.hospitalAddress.trim() || `${targetReq.upazila}, ${targetReq.district}`;
      if (typeof body.district === 'string' && body.district.trim()) targetReq.district = body.district.trim();
      if (typeof body.upazila === 'string' && body.upazila.trim()) targetReq.upazila = body.upazila.trim();
      if (body.urgency) {
        targetReq.urgency = body.urgency;
        if (targetReq.status !== 'fulfilled' && targetReq.status !== 'cancelled') {
          targetReq.status = body.urgency === 'immediate' ? 'urgent' : 'active';
        }
      }
      if (body.reason) targetReq.reason = body.reason;
      if (typeof body.reasonText === 'string') targetReq.reasonText = body.reasonText.trim() || undefined;
      if (typeof body.contactName === 'string' && body.contactName.trim())
        targetReq.contactName = body.contactName.trim();
      if (typeof body.contactPhone1 === 'string' && body.contactPhone1.trim())
        targetReq.contactPhone1 = body.contactPhone1.trim().slice(0, 20);
      if (typeof body.contactPhone2 === 'string') targetReq.contactPhone2 = body.contactPhone2.trim() || undefined;
      if (typeof body.dateNeeded === 'string' && body.dateNeeded.trim()) targetReq.dateNeeded = body.dateNeeded;
      if (typeof body.timeNeeded === 'string') targetReq.timeNeeded = body.timeNeeded.trim() || undefined;
      if (typeof body.hemoglobin === 'string') targetReq.hemoglobin = body.hemoglobin.trim() || undefined;
      if (typeof body.note === 'string') targetReq.note = body.note.trim().slice(0, 500) || undefined;
      if (body.durationHours !== undefined) {
        const durationHours = clampDurationHours(body.durationHours, targetReq.durationHours || 24);
        targetReq.durationHours = durationHours;
        targetReq.expiresAt = new Date(Date.now() + durationHours * 3600 * 1000).toISOString();
      }
      targetReq.updatedAt = new Date().toISOString();
      saveDb(db);
      return ok(200, { request: targetReq });
    }
  }

  // ---- COMMUNITY FEED ----
  if (method === 'POST' && path === '/api/feed') {
    const deny = requireUser();
    if (deny) return deny;

    const type = body.type === 'donate_offer' ? 'donate_offer' : 'need_blood';
    const bloodGroup = body.bloodGroup;
    const message = typeof body.message === 'string' ? body.message.trim().slice(0, 1000) : '';
    const district =
      typeof body.district === 'string' && body.district.trim() ? body.district.trim() : currentUser.district;
    const upazila = typeof body.upazila === 'string' && body.upazila.trim() ? body.upazila.trim() : currentUser.upazila;
    const hospitalOrLocation =
      typeof body.hospitalOrLocation === 'string' && body.hospitalOrLocation.trim()
        ? body.hospitalOrLocation.trim().slice(0, 140)
        : `${upazila}, ${district}`;
    const authorPhone =
      typeof body.authorPhone === 'string' && body.authorPhone.trim()
        ? body.authorPhone.trim().slice(0, 20)
        : currentUser.phone;
    const unitsNeeded = type === 'need_blood' ? Math.max(1, Math.min(20, Number(body.unitsNeeded) || 1)) : undefined;

    if (!VALID_BLOOD_GROUPS.includes(bloodGroup)) return fail(400, 'সঠিক রক্তের গ্রুপ নির্বাচন করুন।');
    if (message.length < 3) return fail(400, 'অনুগ্রহ করে পোস্টের বিবরণ লিখুন।');

    const now = Date.now();
    const durationHours = type === 'need_blood' ? clampDurationHours(body.durationHours, 24) : undefined;
    const expiresAt =
      type === 'need_blood' && durationHours ? new Date(now + durationHours * 3600 * 1000).toISOString() : undefined;

    const post = {
      id: `feed-${now}-${Math.floor(Math.random() * 1000)}`,
      type,
      status: 'open',
      authorId: currentUser.id,
      authorMemberId: currentUser.memberId,
      authorName: currentUser.name,
      authorPhone,
      bloodGroup,
      unitsNeeded,
      district,
      upazila,
      hospitalOrLocation,
      message,
      comments: [],
      durationHours,
      expiresAt,
      createdAt: new Date(now).toISOString(),
    };
    db.feedPosts.unshift(post);

    db.notifications.unshift({
      id: `notif-${Date.now()}`,
      title:
        type === 'need_blood'
          ? `রক্ত লাগবে (${bloodGroup}): ${currentUser.name}`
          : `রক্ত দিতে চান (${bloodGroup}): ${currentUser.name}`,
      message: `${hospitalOrLocation} — ${message.slice(0, 110)}`,
      type: 'feed_post',
      timestamp: 'এইমাত্র',
      read: false,
      linkId: post.id,
    });
    saveDb(db);
    return ok(201, { post });
  }

  const feedCommentsMatch = path.match(/^\/api\/feed\/([^/]+)\/comments$/);
  if (method === 'POST' && feedCommentsMatch) {
    const deny = requireUser();
    if (deny) return deny;
    const post = db.feedPosts.find(p => p.id === feedCommentsMatch[1]);
    if (!post) return fail(404, 'পোস্ট খুঁজে পাওয়া যায়নি।');

    const text = typeof body.text === 'string' ? body.text.trim().slice(0, 500) : '';
    if (!text) return fail(400, 'মন্তব্য লিখুন।');

    const comment = {
      id: `fc-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      authorId: currentUser.id,
      authorMemberId: currentUser.memberId,
      authorName: currentUser.name,
      authorBloodGroup: currentUser.bloodGroup,
      text,
      createdAt: new Date().toISOString(),
    };
    post.comments.push(comment);

    if (post.authorId !== currentUser.id) {
      db.notifications.unshift({
        id: `notif-${Date.now()}`,
        title: `আপনার পোস্টে মন্তব্য এসেছে: ${currentUser.name}`,
        message: text.slice(0, 110),
        type: 'feed_post',
        timestamp: 'এইমাত্র',
        read: false,
        linkId: post.id,
      });
    }
    saveDb(db);
    return ok(201, { post, comment });
  }

  const feedStatusMatch = path.match(/^\/api\/feed\/([^/]+)\/status$/);
  if (method === 'PATCH' && feedStatusMatch) {
    const deny = requireUser();
    if (deny) return deny;
    const post = db.feedPosts.find(p => p.id === feedStatusMatch[1]);
    if (!post) return fail(404, 'Post not found');
    if (!isAdmin && post.authorId !== currentUser.id) return fail(403, 'অনুমতি নেই।');
    post.status = body.status === 'fulfilled' ? 'fulfilled' : 'open';
    saveDb(db);
    return ok(200, { post });
  }

  const feedMatch = path.match(/^\/api\/feed\/([^/]+)$/);
  if (feedMatch) {
    const deny = requireUser();
    if (deny) return deny;
    const idx = db.feedPosts.findIndex(p => p.id === feedMatch[1]);
    if (idx === -1) return fail(404, 'Post not found');
    const post = db.feedPosts[idx];

    if (method === 'DELETE') {
      if (!isAdmin && post.authorId !== currentUser.id) return fail(403, 'অনুমতি নেই।');
      db.feedPosts.splice(idx, 1);
      saveDb(db);
      return ok(200, { ok: true });
    }

    if (method === 'PATCH') {
      if (!isAdmin && post.authorId !== currentUser.id) return fail(403, 'অনুমতি নেই।');
      if (body.bloodGroup !== undefined) {
        if (!VALID_BLOOD_GROUPS.includes(body.bloodGroup)) return fail(400, 'সঠিক রক্তের গ্রুপ নির্বাচন করুন।');
        post.bloodGroup = body.bloodGroup;
      }
      if (typeof body.message === 'string') {
        const trimmed = body.message.trim().slice(0, 1000);
        if (trimmed.length < 3) return fail(400, 'অনুগ্রহ করে পোস্টের বিবরণ লিখুন।');
        post.message = trimmed;
      }
      if (typeof body.district === 'string' && body.district.trim()) post.district = body.district.trim();
      if (typeof body.upazila === 'string' && body.upazila.trim()) post.upazila = body.upazila.trim();
      if (typeof body.hospitalOrLocation === 'string' && body.hospitalOrLocation.trim())
        post.hospitalOrLocation = body.hospitalOrLocation.trim().slice(0, 140);
      if (typeof body.authorPhone === 'string' && body.authorPhone.trim())
        post.authorPhone = body.authorPhone.trim().slice(0, 20);
      if (post.type === 'need_blood') {
        if (body.unitsNeeded !== undefined)
          post.unitsNeeded = Math.max(1, Math.min(20, Number(body.unitsNeeded) || 1));
        if (body.durationHours !== undefined) {
          const durationHours = clampDurationHours(body.durationHours, post.durationHours || 24);
          post.durationHours = durationHours;
          post.expiresAt = new Date(Date.now() + durationHours * 3600 * 1000).toISOString();
        }
      } else {
        post.durationHours = undefined;
        post.expiresAt = undefined;
      }
      post.updatedAt = new Date().toISOString();
      saveDb(db);
      return ok(200, { post });
    }
  }

  // ---- MESSAGING (in-website SMS) ----
  if (method === 'GET' && path === '/api/messages') {
    const deny = requireUser();
    if (deny) return deny;
    return ok(200, { messages: filterMessagesForUser(db, currentUser.id, isAdmin) });
  }

  if (method === 'POST' && path === '/api/messages/mark-read') {
    const deny = requireUser();
    if (deny) return deny;
    const messageIds = body.messageIds;
    const idSet = Array.isArray(messageIds) ? new Set(messageIds.map(String)) : null;
    for (const msg of db.messages) {
      const canMark = msg.recipientId === currentUser.id || (isAdmin && msg.recipientId === 'user-coordinator');
      if (canMark && !msg.readByRecipient && (!idSet || idSet.has(msg.id))) msg.readByRecipient = true;
    }
    saveDb(db);
    return ok(200, { ok: true });
  }

  if (method === 'POST' && path === '/api/messages') {
    const deny = requireUser();
    if (deny) return deny;
    const text = typeof body.body === 'string' ? body.body.trim().slice(0, 1000) : '';
    if (!text) return fail(400, 'অনুগ্রহ করে বার্তা লিখুন।');

    let recipientId = typeof body.recipientId === 'string' ? body.recipientId : '';
    let recipientMemberId = typeof body.recipientMemberId === 'string' ? body.recipientMemberId : undefined;
    let recipientName = typeof body.recipientName === 'string' ? body.recipientName : '';
    let recipientPhone = typeof body.recipientPhone === 'string' ? body.recipientPhone : undefined;
    const requestId = typeof body.requestId === 'string' ? body.requestId : undefined;
    let requestSummary = typeof body.requestSummary === 'string' ? body.requestSummary : undefined;

    if (requestId) {
      const targetReq = db.requests.find(r => r.id === requestId);
      if (targetReq) {
        if (!recipientId) recipientId = targetReq.requesterId || 'user-coordinator';
        if (!recipientMemberId) recipientMemberId = targetReq.requesterMemberId || 'RS-1000';
        if (!recipientName) recipientName = targetReq.contactName;
        if (!recipientPhone) recipientPhone = targetReq.contactPhone1;
        requestSummary = `${targetReq.bloodGroup} — ${targetReq.patientName} (${targetReq.hospitalName})`;
      } else {
        const targetPost = db.feedPosts.find(p => p.id === requestId);
        if (targetPost) {
          if (!recipientId) recipientId = targetPost.authorId || 'user-coordinator';
          if (!recipientMemberId) recipientMemberId = targetPost.authorMemberId || 'RS-1000';
          if (!recipientName) recipientName = targetPost.authorName;
          if (!recipientPhone) recipientPhone = targetPost.authorPhone;
          if (!requestSummary) {
            requestSummary =
              targetPost.type === 'need_blood'
                ? `রক্ত লাগবে (${targetPost.bloodGroup}) — ${targetPost.hospitalOrLocation}`
                : `রক্ত দিতে চান (${targetPost.bloodGroup}) — ${targetPost.authorName}`;
          }
        }
      }
    } else if (typeof body.recipientDonorId === 'string' && body.recipientDonorId) {
      const donor = db.donors.find(d => d.id === body.recipientDonorId);
      if (donor) {
        recipientId = donor.userId || 'user-coordinator';
        recipientMemberId = donor.memberId || 'RS-1000';
        recipientName = donor.name;
        recipientPhone = donor.phone;
        requestSummary = `রক্তদাতা: ${donor.name} (${donor.bloodGroup})`;
      }
    }

    if (!recipientId) recipientId = 'user-coordinator';
    const recipientUser = db.users.find(u => u.id === recipientId);
    if (recipientUser) {
      recipientMemberId = recipientMemberId || recipientUser.memberId;
      recipientName = recipientName || recipientUser.name;
      recipientPhone = recipientPhone || recipientUser.phone;
    } else if (!recipientName) {
      recipientName = 'রক্তসেতু ব্যবহারকারী';
    }

    const smsMsg = {
      id: `sms-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      requestId,
      requestSummary,
      senderId: currentUser.id,
      senderMemberId: currentUser.memberId,
      senderName: currentUser.name,
      senderPhone: currentUser.phone,
      senderBloodGroup: currentUser.bloodGroup,
      recipientId,
      recipientMemberId,
      recipientName,
      recipientPhone,
      body: text,
      attachmentUrl: sanitizeImageDataUrl(body.attachmentUrl),
      readByRecipient: recipientId === currentUser.id,
      createdAt: new Date().toISOString(),
    };
    db.messages.push(smsMsg);

    db.notifications.unshift({
      id: `notif-${Date.now()}`,
      title: `নতুন ওয়েবসাইট SMS: ${currentUser.name} (${currentUser.bloodGroup})`,
      message: text.slice(0, 120),
      type: 'website_sms',
      timestamp: 'এইমাত্র',
      read: false,
      linkId: smsMsg.id,
    });
    saveDb(db);
    return ok(201, { message: smsMsg });
  }

  // ---- NOTIFICATIONS ----
  if (method === 'POST' && path === '/api/notifications/mark-read') {
    const deny = requireUser();
    if (deny) return deny;
    const id = typeof body.id === 'string' ? body.id : null;
    for (const n of db.notifications) {
      if (!id || n.id === id) n.read = true;
    }
    saveDb(db);
    return ok(200, { ok: true });
  }

  // ---- ADMIN BROADCAST ----
  if (method === 'POST' && path === '/api/admin/broadcast') {
    const deny = requireAdmin();
    if (deny) return deny;
    const title =
      typeof body.title === 'string' && body.title.trim() ? body.title.trim().slice(0, 120) : 'জরুরি প্রশাসনিক বার্তা';
    const message = typeof body.message === 'string' ? body.message.trim().slice(0, 500) : '';
    if (!message) return fail(400, 'বার্তার বিষয়বস্তু লিখুন।');
    const notification = {
      id: `notif-${Date.now()}`,
      title,
      message,
      type: 'system_alert',
      timestamp: 'এইমাত্র',
      read: false,
    };
    db.notifications.unshift(notification);
    saveDb(db);
    return ok(201, { notification });
  }

  // ---- REPORTS (members report a scam/abuse to the admin with proof) ----
  if (method === 'POST' && path === '/api/reports') {
    const deny = requireUser();
    if (deny) return deny;
    const category =
      typeof body.category === 'string' && body.category.trim() ? body.category.trim().slice(0, 60) : 'other';
    const details = typeof body.details === 'string' ? body.details.trim().slice(0, 1000) : '';
    const proofUrl = sanitizeImageDataUrl(body.proofUrl);
    if (!details && !proofUrl)
      return fail(400, 'অনুগ্রহ করে সমস্যার বিবরণ লিখুন অথবা একটি প্রমাণের ছবি যুক্ত করুন।');

    const targetType = ['feed', 'request', 'donor', 'message', 'general'].includes(body.targetType)
      ? body.targetType
      : 'general';
    const targetId = typeof body.targetId === 'string' ? body.targetId : undefined;
    const targetLabel =
      typeof body.targetLabel === 'string' ? body.targetLabel.trim().slice(0, 180) : undefined;

    const report = {
      id: `report-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      reporterId: currentUser.id,
      reporterMemberId: currentUser.memberId,
      reporterName: currentUser.name,
      reporterPhone: currentUser.phone,
      targetType,
      targetId,
      targetLabel,
      category,
      details,
      proofUrl,
      status: 'open',
      adminNote: undefined,
      createdAt: new Date().toISOString(),
    };
    db.reports.unshift(report);

    // The report also arrives as an in-website SMS to the admin, with the proof
    // image attached, so it can never be missed.
    const summary = targetLabel ? `${category} — ${targetLabel}` : category;
    const adminMsg = {
      id: `sms-${Date.now()}-report`,
      reportId: report.id,
      senderId: currentUser.id,
      senderMemberId: currentUser.memberId,
      senderName: currentUser.name,
      senderPhone: currentUser.phone,
      senderBloodGroup: currentUser.bloodGroup,
      recipientId: 'user-coordinator',
      recipientMemberId: 'RS-1000',
      recipientName: 'রক্তসেতু সমন্বয় কেন্দ্র (সাভার)',
      recipientPhone: db.users.find(u => u.id === 'user-coordinator')?.phone,
      body: details || `রিপোর্ট: ${summary}`,
      attachmentUrl: proofUrl,
      readByRecipient: false,
      createdAt: new Date().toISOString(),
    };
    db.messages.push(adminMsg);

    db.notifications.unshift({
      id: `notif-${Date.now()}-report`,
      title: `নতুন সতর্কবার্তা: ${category}`,
      message: `${currentUser.name} (${currentUser.memberId})${targetLabel ? ` — ${targetLabel}` : ''}`,
      type: 'abuse_report',
      timestamp: 'এইমাত্র',
      read: false,
      linkId: report.id,
    });
    saveDb(db);
    return ok(201, { report, message: adminMsg });
  }

  const reportMatch = path.match(/^\/api\/reports\/([^/]+)$/);
  if (reportMatch) {
    const deny = requireAdmin();
    if (deny) return deny;
    const idx = db.reports.findIndex(r => r.id === reportMatch[1]);
    if (idx === -1) return fail(404, 'Report not found');
    const report = db.reports[idx];

    if (method === 'DELETE') {
      db.reports.splice(idx, 1);
      saveDb(db);
      return ok(200, { ok: true });
    }
    if (method === 'PATCH') {
      if (typeof body.status === 'string' && body.status.trim()) report.status = body.status.trim().slice(0, 20);
      if ('adminNote' in body)
        report.adminNote =
          typeof body.adminNote === 'string' ? body.adminNote.trim().slice(0, 500) || undefined : undefined;
      report.updatedAt = new Date().toISOString();
      saveDb(db);
      return ok(200, { report });
    }
  }

  return fail(404, 'Not found');
}

// Clears all locally stored data (useful while developing).
export function resetLocalData() {
  storage.removeItem(DB_KEY);
  storage.removeItem(SESSION_KEY);
}
