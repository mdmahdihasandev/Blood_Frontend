import { createContext, useContext, useState, useEffect, useRef, useCallback } from 'react';
import { translations } from '../utils/translations';
import { playEmergencyChime } from '../utils/audioAlert';
import { localApiRequest, maskPhone } from '../utils/localApi';

const AppContext = createContext(undefined);

export const AppProvider = ({ children }) => {
  const [lang, setLang] = useState(() => {
    return localStorage.getItem('sb_lang') || 'bn';
  });

  const [theme, setTheme] = useState(() => {
    const saved = localStorage.getItem('sb_theme');
    if (saved === 'dark' || saved === 'light') return saved;
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  });

  const [soundEnabled, setSoundEnabled] = useState(() => {
    const saved = localStorage.getItem('sb_sound');
    return saved !== null ? saved === 'true' : true;
  });

  // Auth state
  const [currentUser, setCurrentUser] = useState(null);
  const [isAuthLoading, setIsAuthLoading] = useState(true);
  const [isAdmin, setIsAdmin] = useState(false);
  const [adminClaimed, setAdminClaimed] = useState(false);

  // Server-backed data
  const [donors, setDonors] = useState([]);
  const [requests, setRequests] = useState([]);
  const [feedPosts, setFeedPosts] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [messages, setMessages] = useState([]);
  const [reports, setReports] = useState([]);

  // Filters
  const [selectedBloodGroup, setSelectedBloodGroup] = useState('all');
  const [selectedDistrict, setSelectedDistrict] = useState('');
  const [selectedUpazila, setSelectedUpazila] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [verifiedOnly, setVerifiedOnly] = useState(false);
  const [availableOnly, setAvailableOnly] = useState(false);

  // Modals
  const [isRequestModalOpen, setIsRequestModalOpen] = useState(false);
  const [isRegisterModalOpen, setIsRegisterModalOpen] = useState(false);
  const [isAdminModalOpen, setIsAdminModalOpen] = useState(false);
  const [isQuizModalOpen, setIsQuizModalOpen] = useState(false);
  const [isCompatModalOpen, setIsCompatModalOpen] = useState(false);
  const [isAmbulanceModalOpen, setIsAmbulanceModalOpen] = useState(false);
  const [isSmsInboxOpen, setIsSmsInboxOpen] = useState(false);
  const [smsComposeTarget, setSmsComposeTarget] = useState(null);
  const [selectedDonorForDetails, setSelectedDonorForDetails] = useState(null);
  const [selectedRequestForPledge, setSelectedRequestForPledge] = useState(null);
  const [editingRequest, setEditingRequest] = useState(null);
  const [editingDonor, setEditingDonor] = useState(null);
  const [previewDoc, setPreviewDoc] = useState(null);
  const [reportTarget, setReportTarget] = useState(null);
  const [toast, setToast] = useState(null);

  const currentUserRef = useRef(currentUser);
  currentUserRef.current = currentUser;

  const showToast = useCallback((text, type = 'success') => {
    setToast({ text, type });
    setTimeout(() => {
      setToast(current => (current?.text === text ? null : current));
    }, 3800);
  }, []);

  const requestApi = useCallback(
    async (url, options = {}) => {
      const res = await localApiRequest(url, options);
      if (
        res.status === 401 &&
        currentUserRef.current &&
        !url.startsWith('/api/auth/') &&
        !url.startsWith('/api/admin/')
      ) {
        setCurrentUser(null);
      }
      return res;
    },
    []
  );

  // Theme sync
  useEffect(() => {
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
      document.body.classList.add('dark');
      document.documentElement.setAttribute('data-theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      document.body.classList.remove('dark');
      document.documentElement.setAttribute('data-theme', 'light');
    }
    localStorage.setItem('sb_theme', theme);
  }, [theme]);

  useEffect(() => {
    localStorage.setItem('sb_lang', lang);
    document.documentElement.lang = lang;
  }, [lang]);

  useEffect(() => {
    localStorage.setItem('sb_sound', String(soundEnabled));
  }, [soundEnabled]);

  const loadBootstrap = useCallback(async () => {
    const res = await requestApi('/api/bootstrap', { method: 'GET' });

    if (res.ok && res.data.user) {
      setCurrentUser(res.data.user);
      setIsAdmin(Boolean(res.data.isAdmin));
      setAdminClaimed(Boolean(res.data.adminClaimed));
      setDonors(res.data.donors || []);
      setRequests(res.data.requests || []);
      setFeedPosts(res.data.feedPosts || []);
      setNotifications(res.data.notifications || []);
      setMessages(res.data.messages || []);
      setReports(res.data.reports || []);
    }
  }, [requestApi]);

  const loadPublicBootstrap = useCallback(async () => {
    const res = await requestApi('/api/public/bootstrap', { method: 'GET' });
    if (res.ok) {
      setDonors(res.data.donors || []);
      setRequests(res.data.requests || []);
      setFeedPosts(res.data.feedPosts || []);
      if (!currentUserRef.current) {
        setNotifications([]);
        setMessages([]);
      }
    }
  }, [requestApi]);

  // Initial session check
  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const me = await requestApi('/api/auth/me', { method: 'GET' });

        if (!active) return;
        setIsAdmin(Boolean(me.data?.isAdmin));
        setAdminClaimed(Boolean(me.data?.adminClaimed));

        if (me.ok && me.data?.user) {
          setCurrentUser(me.data.user);
          await loadBootstrap();
        } else {
          setCurrentUser(null);
          await loadPublicBootstrap();
        }
      } catch {
        // offline or transient
      } finally {
        if (active) setIsAuthLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [loadBootstrap, loadPublicBootstrap, requestApi]);

  // Public lists stay in sync with dashboard edits for signed-in and anonymous
  // visitors, while private notifications and messages remain personalized.
  useEffect(() => {
    const refresh = () => { void loadPublicBootstrap(); };
    const timer = window.setInterval(refresh, 15000);
    window.addEventListener('focus', refresh);
    return () => {
      window.clearInterval(timer);
      window.removeEventListener('focus', refresh);
    };
  }, [loadPublicBootstrap]);

  // Client-side expiry safety timer (matches the data layer's 15s prune)
  useEffect(() => {
    const pruneClientExpired = () => {
      const now = Date.now();
      setFeedPosts(prev => {
        const next = prev.filter(p => !(p.type === 'need_blood' && p.expiresAt && Date.parse(p.expiresAt) <= now));
        return next.length === prev.length ? prev : next;
      });
      setRequests(prev => {
        const next = prev.filter(r => !(r.expiresAt && Date.parse(r.expiresAt) <= now));
        return next.length === prev.length ? prev : next;
      });
    };
    const timer = setInterval(pruneClientExpired, 15000);
    return () => clearInterval(timer);
  }, []);

  const toggleTheme = () => {
    setTheme(prev => (prev === 'light' ? 'dark' : 'light'));
  };

  const toggleSound = () => {
    setSoundEnabled(prev => !prev);
  };

  const t = (key) => {
    return translations[lang][key] || translations.bn[key] || String(key);
  };

  const unreadNotifCount = notifications.filter(n => !n.read).length;

  const unreadSmsCount = messages.filter(m => {
    if (!currentUser) return false;
    const isForMe =
      m.recipientId === currentUser.id || (isAdmin && m.recipientId === 'user-coordinator');
    return isForMe && m.senderId !== currentUser.id && !m.readByRecipient;
  }).length;

  const registerUser = async (payload) => {
    const res = await requestApi('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    if (!res.ok || !res.data.user) {
      return { ok: false, error: res.data.error || 'নিবন্ধন ব্যর্থ হয়েছে।' };
    }
    setCurrentUser(res.data.user);
    await loadBootstrap();
    return { ok: true };
  };

  const loginUser = async (phone, password) => {
    const res = await requestApi('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ phone, password }),
    });
    if (!res.ok || !res.data.user) {
      return { ok: false, error: res.data.error || 'লগইন ব্যর্থ হয়েছে।' };
    }
    setCurrentUser(res.data.user);
    await loadBootstrap();
    return { ok: true };
  };

  const logoutUser = async () => {
    const res = await requestApi('/api/auth/logout', { method: 'POST' });
    setCurrentUser(null);
    await loadPublicBootstrap();
    setNotifications([]);
    setMessages([]);
  };

  const addNotification = (item) => {
    const newNotif = {
      ...item,
      id: `notif-${Date.now()}`,
      timestamp: lang === 'bn' ? 'এইমাত্র' : 'Just now',
      read: false,
    };
    setNotifications(prev => [newNotif, ...prev]);
    if (soundEnabled) {
      playEmergencyChime();
    }
  };

  const markNotificationRead = async (id) => {
    setNotifications(prev => prev.map(n => (n.id === id ? { ...n, read: true } : n)));
    await requestApi('/api/notifications/mark-read', {
      method: 'POST',
      body: JSON.stringify({ id }),
    });
  };

  const markAllNotificationsRead = async () => {
    setNotifications(prev => prev.map(n => ({ ...n, read: true })));
    await requestApi('/api/notifications/mark-read', {
      method: 'POST',
      body: JSON.stringify({}),
    });
  };

  const addDonor = async (donorData) => {
    const res = await requestApi('/api/donors', {
      method: 'POST',
      body: JSON.stringify(donorData),
    });
    if (res.ok && res.data.donor) {
      const created = res.data.donor;
      setDonors(prev => (prev.some(d => d.id === created.id) ? prev : [created, ...prev]));
    } else if (res.data.error) {
      showToast(res.data.error, 'error');
    }
  };

  const updateDonor = async (donorId, donorData) => {
    const res = await requestApi(`/api/donors/${donorId}`, {
      method: 'PATCH',
      body: JSON.stringify(donorData),
    });
    if (res.ok && res.data.donor) {
      const updated = res.data.donor;
      setDonors(prev => prev.map(d => (d.id === donorId ? updated : d)));
      setSelectedDonorForDetails(prev => (prev && prev.id === donorId ? updated : prev));
      return { ok: true };
    }
    const err = res.data.error || 'তথ্য হালনাগাদ করা যায়নি।';
    showToast(err, 'error');
    return { ok: false, error: err };
  };

  const verifyDonor = async (donorId, status) => {
    const res = await requestApi(`/api/donors/${donorId}/verify`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    });
    if (res.ok && res.data.donor) {
      setDonors(prev => prev.map(d => (d.id === donorId ? res.data.donor : d)));
      setSelectedDonorForDetails(prev => (prev && prev.id === donorId ? res.data.donor : prev));
    } else if (res.data.error) {
      showToast(res.data.error, 'error');
    }
  };

  const deleteDonor = async (donorId) => {
    const res = await requestApi(`/api/donors/${donorId}`, {
      method: 'DELETE',
    });
    if (res.ok) {
      setDonors(prev => prev.filter(d => d.id !== donorId));
      setSelectedDonorForDetails(prev => (prev && prev.id === donorId ? null : prev));
    } else if (res.data.error) {
      showToast(res.data.error, 'error');
    }
  };

  const addRequest = async (reqData) => {
    const res = await requestApi('/api/requests', {
      method: 'POST',
      body: JSON.stringify(reqData),
    });
    if (res.ok && res.data.request) {
      const created = res.data.request;
      setRequests(prev => (prev.some(r => r.id === created.id) ? prev : [created, ...prev]));
      return { ok: true };
    }
    const err = res.data.error || 'আবেদন প্রকাশ করা যায়নি।';
    showToast(err, 'error');
    return { ok: false, error: err };
  };

  const editRequest = async (reqId, reqData) => {
    const res = await requestApi(`/api/requests/${reqId}`, {
      method: 'PATCH',
      body: JSON.stringify(reqData),
    });
    if (res.ok && res.data.request) {
      const updated = res.data.request;
      setRequests(prev => prev.map(r => (r.id === reqId ? updated : r)));
      return { ok: true };
    }
    const err = res.data.error || 'আবেদন আপডেট করা যায়নি।';
    showToast(err, 'error');
    return { ok: false, error: err };
  };

  const updateRequestStatus = async (reqId, status) => {
    const res = await requestApi(`/api/requests/${reqId}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    });
    if (res.ok && res.data.request) {
      setRequests(prev => prev.map(r => (r.id === reqId ? res.data.request : r)));
    }
  };

  const deleteRequest = async (reqId) => {
    const res = await requestApi(`/api/requests/${reqId}`, {
      method: 'DELETE',
    });
    if (res.ok) {
      setRequests(prev => prev.filter(r => r.id !== reqId));
    }
  };

  const pledgeToRequest = async (reqId, pledgeData) => {
    const res = await requestApi(`/api/requests/${reqId}/pledge`, {
      method: 'POST',
      body: JSON.stringify(pledgeData),
    });
    if (res.ok && res.data.request) {
      setRequests(prev => prev.map(r => (r.id === reqId ? res.data.request : r)));
      if (res.data.sms) {
        const sms = res.data.sms;
        setMessages(prev => (prev.some(m => m.id === sms.id) ? prev : [...prev, sms]));
      }
    } else if (res.data.error) {
      showToast(res.data.error, 'error');
    }
  };

  const sendWebsiteSms = async (payload) => {
    const res = await requestApi('/api/messages', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    if (res.ok && res.data.message) {
      const sms = res.data.message;
      setMessages(prev => (prev.some(m => m.id === sms.id) ? prev : [...prev, sms]));
      return { ok: true, message: sms };
    }
    return { ok: false, error: res.data.error || 'বার্তা পাঠানো যায়নি।' };
  };

  const markSmsRead = async (messageIds) => {
    setMessages(prev =>
      prev.map(m => {
        if (messageIds && !messageIds.includes(m.id)) return m;
        if (
          currentUser &&
          (m.recipientId === currentUser.id || (isAdmin && m.recipientId === 'user-coordinator'))
        ) {
          return { ...m, readByRecipient: true };
        }
        return m;
      })
    );
    await requestApi('/api/messages/mark-read', {
      method: 'POST',
      body: JSON.stringify({ messageIds }),
    });
  };

  const openSmsForRequest = (req) => {
    const isMyOwn = Boolean(currentUser && req.requesterId === currentUser.id);
    setSmsComposeTarget({
      requestId: req.id,
      requestSummary: `${req.bloodGroup} — ${req.patientName} (${req.hospitalName})`,
      postType: 'need_blood',
      viewPostThreadsOnly: isMyOwn,
      recipientId: req.requesterId || 'user-coordinator',
      recipientMemberId: req.requesterMemberId || 'RS-1000',
      recipientName: req.contactName,
      recipientPhone: isMyOwn ? req.contactPhone1 : maskPhone(req.contactPhone1),
      bloodGroup: req.bloodGroup,
    });
    setIsSmsInboxOpen(true);
  };

  const createFeedPost = async (payload) => {
    const res = await requestApi('/api/feed', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    if (res.ok && res.data.post) {
      const created = res.data.post;
      setFeedPosts(prev => (prev.some(p => p.id === created.id) ? prev : [created, ...prev]));
      return { ok: true };
    }
    return { ok: false, error: res.data.error || 'পোস্ট প্রকাশ করা যায়নি।' };
  };

  const editFeedPost = async (postId, payload) => {
    const res = await requestApi(`/api/feed/${postId}`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    });
    if (res.ok && res.data.post) {
      const updated = res.data.post;
      setFeedPosts(prev => prev.map(p => (p.id === postId ? updated : p)));
      return { ok: true };
    }
    return { ok: false, error: res.data.error || 'পোস্ট আপডেট করা যায়নি।' };
  };

  const addFeedComment = async (postId, text) => {
    const res = await requestApi(`/api/feed/${postId}/comments`, {
      method: 'POST',
      body: JSON.stringify({ text }),
    });
    if (res.ok && res.data.post) {
      const updated = res.data.post;
      setFeedPosts(prev => prev.map(p => (p.id === postId ? updated : p)));
      return { ok: true };
    }
    return { ok: false, error: res.data.error || 'মন্তব্য পাঠানো যায়নি।' };
  };

  const toggleFeedPostStatus = async (postId, status) => {
    const res = await requestApi(`/api/feed/${postId}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    });
    if (res.ok && res.data.post) {
      setFeedPosts(prev => prev.map(p => (p.id === postId ? res.data.post : p)));
    }
  };

  const deleteFeedPost = async (postId) => {
    const res = await requestApi(`/api/feed/${postId}`, {
      method: 'DELETE',
    });
    if (res.ok) {
      setFeedPosts(prev => prev.filter(p => p.id !== postId));
    }
  };

  const openSmsForFeedPost = (post) => {
    const isMyOwn = Boolean(currentUser && post.authorId === currentUser.id);
    setSmsComposeTarget({
      requestId: post.id,
      requestSummary:
        post.type === 'need_blood'
          ? `রক্ত লাগবে (${post.bloodGroup}) — ${post.hospitalOrLocation}`
          : `রক্ত দিতে চান (${post.bloodGroup}) — ${post.authorName}`,
      postType: post.type,
      viewPostThreadsOnly: isMyOwn,
      recipientId: post.authorId || 'user-coordinator',
      recipientMemberId: post.authorMemberId || 'RS-1000',
      recipientName: post.authorName,
      recipientPhone: isMyOwn ? post.authorPhone : maskPhone(post.authorPhone),
      bloodGroup: post.bloodGroup,
    });
    setIsSmsInboxOpen(true);
  };

  const openSmsForDonor = (donor) => {
    setSmsComposeTarget({
      recipientDonorId: donor.id,
      requestSummary:
        lang === 'bn'
          ? `রক্তদাতা: ${donor.name} (${donor.bloodGroup})`
          : `Donor: ${donor.name} (${donor.bloodGroup})`,
      postType: 'donate_offer',
      viewPostThreadsOnly: Boolean(currentUser && donor.userId === currentUser.id),
      recipientId: donor.userId || 'user-coordinator',
      recipientMemberId: donor.memberId || 'RS-1000',
      recipientName: donor.name,
      recipientPhone: donor.phone,
      bloodGroup: donor.bloodGroup,
    });
    setIsSmsInboxOpen(true);
  };

  // Opens the site SMS composer aimed at the admin/coordinator, so any member
  // can reach the admin directly about a problem.
  const openContactAdmin = () => {
    setSmsComposeTarget({
      requestSummary: lang === 'bn' ? 'অ্যাডমিনের সাথে যোগাযোগ' : 'Contact admin',
      postType: 'admin_contact',
      recipientId: 'user-coordinator',
      recipientMemberId: 'RS-1000',
      recipientName: lang === 'bn' ? 'রক্তসেতু সমন্বয় কেন্দ্র (সাভার)' : 'RoktoSetu Coordinator',
      recipientPhone: '01836104687',
    });
    setIsSmsInboxOpen(true);
  };

  // Opens the site SMS composer aimed at an arbitrary member/user.
  const openSmsForUser = ({ id, memberId, name, phone, summary }) => {
    setSmsComposeTarget({
      requestSummary: summary || (lang === 'bn' ? 'সদস্যকে বার্তা' : 'Message a member'),
      postType: 'direct_message',
      recipientId: id || 'user-coordinator',
      recipientMemberId: memberId || 'RS-1000',
      recipientName: name,
      recipientPhone: phone,
    });
    setIsSmsInboxOpen(true);
  };

  // Opens the global report dialog, pre-filled with whatever is being reported.
  const openReportDialog = (target = {}) => {
    setReportTarget({
      targetType: target.targetType || 'general',
      targetId: target.targetId,
      targetLabel: target.targetLabel,
    });
  };

  const submitReport = async (payload) => {
    const res = await requestApi('/api/reports', {
      method: 'POST',
      body: JSON.stringify({ ...reportTarget, ...payload }),
    });
    if (res.ok && res.data.report) {
      const created = res.data.report;
      setReports(prev => (prev.some(r => r.id === created.id) ? prev : [created, ...prev]));
      if (res.data.message) {
        const sms = res.data.message;
        setMessages(prev => (prev.some(m => m.id === sms.id) ? prev : [...prev, sms]));
      }
      return { ok: true };
    }
    return { ok: false, error: res.data.error || 'রিপোর্ট পাঠানো যায়নি।' };
  };

  const updateReportStatus = async (reportId, status, adminNote) => {
    const res = await requestApi(`/api/reports/${reportId}`, {
      method: 'PATCH',
      body: JSON.stringify({ status, adminNote }),
    });
    if (res.ok && res.data.report) {
      setReports(prev => prev.map(r => (r.id === reportId ? res.data.report : r)));
      return { ok: true };
    }
    return { ok: false, error: res.data.error };
  };

  const deleteReport = async (reportId) => {
    const res = await requestApi(`/api/reports/${reportId}`, { method: 'DELETE' });
    if (res.ok) setReports(prev => prev.filter(r => r.id !== reportId));
  };

  const triggerSimulatedEmergencyAlert = () => {
    const bloodGroups = ['O+', 'A+', 'B+', 'AB+', 'O-', 'A-', 'B-', 'AB-'];
    const randomGroup = bloodGroups[Math.floor(Math.random() * bloodGroups.length)];
    const hospitals = [
      'এনাম মেডিকেল কলেজ ও হাসপাতাল, সাভার',
      'ঢাকা মেডিকেল কলেজ হাসপাতাল (ঢামেক)',
      'বঙ্গবন্ধু শেখ মুজিব মেডিকেল বিশ্ববিদ্যালয় (BSMMU), ঢাকা',
      'সুপার মেডিকেল হাসপাতাল, সাভার থানা স্ট্যান্ড',
    ];
    const hospital = hospitals[Math.floor(Math.random() * hospitals.length)];

    addNotification({
      title: lang === 'bn' ? `জরুরী সতর্কতা: ${randomGroup} রক্ত প্রয়োজন` : `Critical Alert: ${randomGroup} Needed`,
      message: lang === 'bn'
        ? `${hospital} এ একজন মুমূর্ষু রোগীর জন্য অতিসত্বর ${randomGroup} রক্ত আবশ্যক।`
        : `Immediate ${randomGroup} blood required for a critical patient at ${hospital}.`,
      type: 'emergency_request',
    });
  };

  const adminLogin = async (code) => {
    const res = await requestApi(
      '/api/admin/login',
      {
        method: 'POST',
        body: JSON.stringify({ passcode: code }),
      }
    );
    if (res.ok && res.data.isAdmin) {
      setIsAdmin(true);
      setAdminClaimed(true);
      await loadBootstrap();
      return { ok: true };
    }
    return {
      ok: false,
      needsClaim: Boolean(res.data.needsClaim),
      error: res.data.error,
    };
  };

  const adminClaim = async (code) => {
    const res = await requestApi('/api/admin/claim', {
      method: 'POST',
      body: JSON.stringify({ passcode: code }),
    });
    if (res.ok && res.data.isAdmin) {
      setIsAdmin(true);
      setAdminClaimed(true);
      await loadBootstrap();
      return { ok: true };
    }
    return { ok: false, error: res.data.error };
  };

  const adminLogout = async () => {
    const res = await requestApi('/api/admin/logout', { method: 'POST' });
    setIsAdmin(false);
    await loadBootstrap();
  };

  const sendAdminBroadcast = async (title, message) => {
    const res = await requestApi('/api/admin/broadcast', {
      method: 'POST',
      body: JSON.stringify({ title, message }),
    });
    if (res.ok && res.data.notification) {
      const notif = res.data.notification;
      setNotifications(prev => (prev.some(n => n.id === notif.id) ? prev : [notif, ...prev]));
      return { ok: true };
    }
    return { ok: false, error: res.data.error };
  };

  return (
    <AppContext.Provider
      value={{
        lang,
        setLang,
        theme,
        toggleTheme,
        t,
        currentUser,
        isAuthLoading,
        registerUser,
        loginUser,
        logoutUser,
        donors,
        requests,
        feedPosts,
        notifications,
        unreadNotifCount,
        messages,
        unreadSmsCount,
        reports,
        submitReport,
        updateReportStatus,
        deleteReport,
        openContactAdmin,
        openSmsForUser,
        openReportDialog,
        soundEnabled,
        toggleSound,
        selectedBloodGroup,
        setSelectedBloodGroup,
        selectedDistrict,
        setSelectedDistrict,
        selectedUpazila,
        setSelectedUpazila,
        searchQuery,
        setSearchQuery,
        verifiedOnly,
        setVerifiedOnly,
        availableOnly,
        setAvailableOnly,
        addDonor,
        updateDonor,
        addRequest,
        editRequest,
        verifyDonor,
        deleteDonor,
        updateRequestStatus,
        deleteRequest,
        pledgeToRequest,
        markNotificationRead,
        markAllNotificationsRead,
        addNotification,
        triggerSimulatedEmergencyAlert,
        createFeedPost,
        editFeedPost,
        addFeedComment,
        toggleFeedPostStatus,
        deleteFeedPost,
        openSmsForFeedPost,
        sendWebsiteSms,
        markSmsRead,
        openSmsForRequest,
        openSmsForDonor,
        isAdmin,
        adminClaimed,
        adminLogin,
        adminClaim,
        adminLogout,
        sendAdminBroadcast,
        isRequestModalOpen,
        setIsRequestModalOpen,
        isRegisterModalOpen,
        setIsRegisterModalOpen,
        isAdminModalOpen,
        setIsAdminModalOpen,
        isQuizModalOpen,
        setIsQuizModalOpen,
        isCompatModalOpen,
        setIsCompatModalOpen,
        isAmbulanceModalOpen,
        setIsAmbulanceModalOpen,
        isSmsInboxOpen,
        setIsSmsInboxOpen,
        smsComposeTarget,
        setSmsComposeTarget,
        selectedDonorForDetails,
        setSelectedDonorForDetails,
        selectedRequestForPledge,
        setSelectedRequestForPledge,
        editingRequest,
        setEditingRequest,
        editingDonor,
        setEditingDonor,
        previewDoc,
        setPreviewDoc,
        reportTarget,
        setReportTarget,
        toast,
        showToast,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};
