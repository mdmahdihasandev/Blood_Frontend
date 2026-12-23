import { useState, useMemo, useEffect, useRef } from 'react';
import { useApp } from '../context/AppContext';
import {
  X,
  Send,
  MessageSquareText,
  Phone,
  MessageCircle,
  ArrowLeft,
  User,
  Droplets,
  CheckCheck,
  Paperclip,
  Pencil
} from 'lucide-react';

export const SmsInboxModal = () => {
  const {
    lang,
    currentUser,
    isAdmin,
    messages,
    isSmsInboxOpen,
    setIsSmsInboxOpen,
    smsComposeTarget,
    setSmsComposeTarget,
    sendWebsiteSms,
    markSmsRead,
    setPreviewDoc,
    openContactAdmin,
    showToast
  } = useApp();

  const [selectedThreadKey, setSelectedThreadKey] = useState(null);
  const [draft, setDraft] = useState('');
  const [attachment, setAttachment] = useState('');
  const [sending, setSending] = useState(false);
  const messagesEndRef = useRef(null);

  const threads = useMemo(() => {
    if (!currentUser) return [];
    const map = new Map();

    for (const msg of messages) {
      const iAmSender = msg.senderId === currentUser.id;
      const peerId = iAmSender ? msg.recipientId : msg.senderId;
      const peerMemberId = iAmSender ? msg.recipientMemberId : msg.senderMemberId;
      const peerName = iAmSender ? msg.recipientName : msg.senderName;
      const peerPhone = iAmSender ? msg.recipientPhone : msg.senderPhone;
      const key = `${msg.requestId || 'direct'}::${peerId}`;

      let thread = map.get(key);
      if (!thread) {
        thread = {
          key,
          peerId,
          peerMemberId,
          peerName,
          peerPhone,
          requestId: msg.requestId,
          requestSummary: msg.requestSummary,
          bloodGroup: iAmSender ? undefined : msg.senderBloodGroup,
          messages: [],
          unreadCount: 0,
          lastTimestamp: msg.createdAt,
        };
        map.set(key, thread);
      }
      thread.messages.push(msg);
      if (msg.createdAt > thread.lastTimestamp) {
        thread.lastTimestamp = msg.createdAt;
      }
      const isUnreadForMe =
        (msg.recipientId === currentUser.id || (isAdmin && msg.recipientId === 'user-coordinator')) &&
        msg.senderId !== currentUser.id &&
        !msg.readByRecipient;
      if (isUnreadForMe) {
        thread.unreadCount += 1;
      }
    }

    // If composing to another member that doesn't yet have a thread, create a virtual thread header
    if (
      smsComposeTarget &&
      !smsComposeTarget.viewPostThreadsOnly &&
      smsComposeTarget.recipientId !== currentUser.id
    ) {
      const targetPeerId = smsComposeTarget.recipientId || 'user-coordinator';
      const targetKey = `${smsComposeTarget.requestId || 'direct'}::${targetPeerId}`;
      if (!map.has(targetKey)) {
        map.set(targetKey, {
          key: targetKey,
          peerId: targetPeerId,
          peerMemberId: smsComposeTarget.recipientMemberId,
          peerName: smsComposeTarget.recipientName,
          peerPhone: smsComposeTarget.recipientPhone,
          requestId: smsComposeTarget.requestId,
          requestSummary: smsComposeTarget.requestSummary,
          bloodGroup: smsComposeTarget.bloodGroup,
          messages: [],
          unreadCount: 0,
          lastTimestamp: new Date().toISOString(),
        });
      }
    }

    return Array.from(map.values()).sort((a, b) => b.lastTimestamp.localeCompare(a.lastTimestamp));
  }, [messages, currentUser, isAdmin, smsComposeTarget]);

  // Auto-select compose target thread when opened
  useEffect(() => {
    if (!isSmsInboxOpen || !currentUser) return;
    if (smsComposeTarget?.viewPostThreadsOnly) {
      const matching = threads.find(th =>
        smsComposeTarget.requestId ? th.requestId === smsComposeTarget.requestId : true
      );
      setSelectedThreadKey(matching ? matching.key : threads[0]?.key || null);
    } else if (smsComposeTarget && smsComposeTarget.recipientId !== currentUser.id) {
      const targetPeerId = smsComposeTarget.recipientId || 'user-coordinator';
      const targetKey = `${smsComposeTarget.requestId || 'direct'}::${targetPeerId}`;
      setSelectedThreadKey(targetKey);
    } else if (!selectedThreadKey && threads.length > 0) {
      setSelectedThreadKey(threads[0].key);
    }
  }, [isSmsInboxOpen, smsComposeTarget, threads, currentUser]);

  const activeThread = useMemo(
    () => threads.find(th => th.key === selectedThreadKey) || null,
    [threads, selectedThreadKey]
  );

  // Mark unread messages in active thread as read
  useEffect(() => {
    if (!isSmsInboxOpen || !activeThread || !currentUser) return;
    const unreadIds = activeThread.messages
      .filter(
        m =>
          (m.recipientId === currentUser.id || (isAdmin && m.recipientId === 'user-coordinator')) &&
          m.senderId !== currentUser.id &&
          !m.readByRecipient
      )
      .map(m => m.id);
    if (unreadIds.length > 0) {
      markSmsRead(unreadIds);
    }
  }, [isSmsInboxOpen, activeThread, currentUser, isAdmin]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [activeThread?.messages.length]);

  if (!isSmsInboxOpen || !currentUser) return null;

  const isDonateOfferContext =
    smsComposeTarget?.postType === 'donate_offer' ||
    Boolean(activeThread?.requestSummary?.startsWith('রক্ত দিতে চান')) ||
    Boolean(activeThread?.requestSummary?.startsWith('রক্তদাতা:'));

  const quickTemplates =
    isDonateOfferContext
      ? lang === 'bn'
        ? [
            `আমার রোগীর জন্য ${activeThread?.bloodGroup || ''} রক্ত জরুরি প্রয়োজন — আপনি কি রক্ত দিতে পারবেন?`,
            `রোগী এখন হাসপাতালে আছেন, অনুগ্রহ করে আপনার অবস্থান ও সময় জানাবেন।`,
            `যোগাযোগের জন্য আমার নম্বর ${currentUser.phone}, দয়া করে রিপ্লাই দিন।`
          ]
        : [
            `My patient urgently needs ${activeThread?.bloodGroup || ''} blood — can you donate?`,
            `Please share your current availability and location.`,
            `You can call me at ${currentUser.phone}.`
          ]
      : lang === 'bn'
      ? [
          `আমি রক্ত দিতে চাই (${currentUser.bloodGroup}) — এখনই কথা বলতে বা আসতে পারব।`,
          `আমি রক্তদানে আগ্রহী, রোগীর বর্তমান অবস্থা ও হাসপাতালের অবস্থান জানাবেন।`,
          `আমার ফোন নম্বর ${currentUser.phone}, দয়া করে যোগাযোগ করুন।`
        ]
      : [
          `I want to donate blood (${currentUser.bloodGroup}) — available right now.`,
          `I am ready to donate. Please share the patient's ward and current status.`,
          `You can call me at ${currentUser.phone}.`
        ];

  const handleAttachment = (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      showToast(lang === 'bn' ? 'শুধু ছবি ফাইল যুক্ত করা যাবে।' : 'Only image files are allowed.', 'error');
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
        setAttachment(canvas.toDataURL('image/jpeg', 0.82));
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  };

  const handleSend = async (e) => {
    e.preventDefault();
    const text = draft.trim();
    if ((!text && !attachment) || !activeThread) return;

    setSending(true);
    const res = await sendWebsiteSms({
      body: text,
      attachmentUrl: attachment || undefined,
      requestId: activeThread.requestId,
      requestSummary: activeThread.requestSummary,
      recipientId: activeThread.peerId,
      recipientMemberId: activeThread.peerMemberId,
      recipientName: activeThread.peerName,
      recipientPhone: activeThread.peerPhone,
      recipientDonorId: smsComposeTarget?.recipientDonorId,
    });
    setSending(false);

    if (!res.ok) {
      showToast(res.error || (lang === 'bn' ? 'SMS পাঠানো যায়নি।' : 'Failed to send SMS.'), 'error');
      return;
    }

    setDraft('');
    setAttachment('');
    setSmsComposeTarget(null);
  };

  const formatWaNumber = (phone) => {
    if (!phone) return '';
    const clean = phone.replace(/[^0-9]/g, '');
    if (clean.startsWith('880')) return clean;
    if (clean.startsWith('0')) return '88' + clean;
    return '880' + clean;
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-slate-900/75 backdrop-blur-sm overflow-hidden">
      <div className="relative w-full max-w-4xl bg-white dark:bg-slate-900 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden flex flex-col h-[90dvh] sm:h-[620px]">
        {/* Header */}
        <div className="px-4 sm:px-6 py-3.5 sm:py-4 border-b border-slate-200 dark:border-slate-800 bg-rose-50/70 dark:bg-rose-950/30 flex items-center justify-between flex-shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-rose-600 text-white flex items-center justify-center flex-shrink-0 shadow-xs">
              <MessageSquareText className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h2 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white truncate">
                {lang === 'bn' ? 'ওয়েবসাইট SMS ও বার্তা ইনবক্স' : 'Website SMS & Messaging Inbox'}
              </h2>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                {lang === 'bn'
                  ? `আপনার আইডি: ${currentUser.memberId} (${currentUser.name}) • সরাসরি রক্তদাতা ও স্বজনদের সাথে কথা বলুন`
                  : `Your ID: ${currentUser.memberId} (${currentUser.name}) • Direct real-time SMS`}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              setIsSmsInboxOpen(false);
              setSmsComposeTarget(null);
            }}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body: 2-column responsive chat */}
        <div className="flex flex-1 min-h-0 overflow-hidden">
          {/* Left Threads List */}
          <div
            className={`w-full md:w-80 border-r border-slate-200 dark:border-slate-800 flex flex-col bg-slate-50/50 dark:bg-slate-900/50 ${
              activeThread ? 'hidden md:flex' : 'flex'
            }`}
          >
            <div className="p-3 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-2">
              <span className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                {lang === 'bn' ? `বার্তার তালিকা (${threads.length})` : `Conversations (${threads.length})`}
              </span>
              <button
                type="button"
                onClick={() => openContactAdmin()}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-[11px] font-bold shadow-xs transition-colors"
                title={lang === 'bn' ? 'নতুন বার্তা লিখুন' : 'Start a new message'}
              >
                <Pencil className="w-3 h-3" />
                <span>{lang === 'bn' ? 'নতুন বার্তা' : 'New'}</span>
              </button>
            </div>

            <div className="flex-1 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800">
              {threads.length === 0 ? (
                <div className="p-6 text-center space-y-2 text-xs text-slate-500 dark:text-slate-400">
                  <MessageSquareText className="w-8 h-8 mx-auto text-slate-300 dark:text-slate-700" />
                  <p className="font-semibold text-slate-700 dark:text-slate-300">
                    {lang === 'bn' ? 'এখনো কোনো ওয়েবসাইট SMS নেই' : 'No website SMS messages yet'}
                  </p>
                  <p>
                    {smsComposeTarget?.viewPostThreadsOnly
                      ? lang === 'bn'
                        ? 'আপনার এই পোস্টে এখনো কেউ ওয়েবসাইটে SMS পাঠায়নি। কেউ SMS করলে এখানে দেখতে ও উত্তর দিতে পারবেন।'
                        : 'No one has sent a website SMS on your post yet. Incoming messages will appear here.'
                      : lang === 'bn'
                      ? 'যেকোনো পোস্ট বা রক্তের আবেদনে "রক্ত দিতে SMS করুন" অথবা "রক্ত নিতে SMS করুন" বাটনে ক্লিক করে সরাসরি কথা বলতে পারবেন।'
                      : 'Click "SMS to Donate" or "SMS to Request" on any post to start messaging directly.'}
                  </p>
                </div>
              ) : (
                threads.map(th => {
                  const lastMsg = th.messages[th.messages.length - 1];
                  const isActive = selectedThreadKey === th.key;
                  return (
                    <button
                      key={th.key}
                      type="button"
                      onClick={() => {
                        setSelectedThreadKey(th.key);
                        setSmsComposeTarget(null);
                      }}
                      className={`w-full text-left p-3.5 transition-colors flex items-start gap-3 ${
                        isActive
                          ? 'bg-rose-50 dark:bg-rose-950/30 border-l-4 border-l-rose-600'
                          : 'hover:bg-slate-100/70 dark:hover:bg-slate-800/50'
                      }`}
                    >
                      <div className="w-9 h-9 rounded-xl bg-rose-100 dark:bg-rose-950 text-rose-600 dark:text-rose-400 font-bold text-xs flex items-center justify-center flex-shrink-0">
                        {th.bloodGroup || <User className="w-4 h-4" />}
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-bold text-xs sm:text-sm text-slate-900 dark:text-white truncate">
                            {th.peerName}
                          </span>
                          {th.unreadCount > 0 && (
                            <span className="px-1.5 py-0.5 rounded-full bg-rose-600 text-white text-[10px] font-bold flex-shrink-0">
                              {th.unreadCount}
                            </span>
                          )}
                        </div>
                        {th.peerMemberId && (
                          <span className="text-[10px] font-semibold text-rose-600 dark:text-rose-400 block">
                            ID: {th.peerMemberId}
                          </span>
                        )}
                        {th.requestSummary && (
                          <p className="text-[11px] font-medium text-slate-600 dark:text-slate-300 truncate mt-0.5">
                            {th.requestSummary}
                          </p>
                        )}
                        {lastMsg && (
                          <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate mt-0.5">
                            {lastMsg.body}
                          </p>
                        )}
                      </div>
                    </button>
                  );
                })
              )}
            </div>
          </div>

          {/* Right Active Conversation */}
          <div className={`flex-1 flex flex-col min-w-0 ${activeThread ? 'flex' : 'hidden md:flex'}`}>
            {!activeThread ? (
              <div className="flex-1 flex flex-col items-center justify-center p-6 text-center text-slate-500 dark:text-slate-400 space-y-2">
                <MessageSquareText className="w-10 h-10 text-slate-300 dark:text-slate-700" />
                <p className="text-sm font-semibold text-slate-700 dark:text-slate-300">
                  {lang === 'bn' ? 'একটি কথোপকথন নির্বাচন করুন' : 'Select a conversation'}
                </p>
                <p className="text-xs max-w-sm">
                  {lang === 'bn'
                    ? 'রক্তদাতা বা রোগীর স্বজনকে সরাসরি ওয়েবসাইটেই SMS পাঠান এবং উত্তর পান।'
                    : 'Send and receive direct in-website SMS with donors and patient attendants.'}
                </p>
                <button
                  type="button"
                  onClick={() => openContactAdmin()}
                  className="mt-3 inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold shadow-xs transition-colors"
                >
                  <Pencil className="w-3.5 h-3.5" />
                  <span>{lang === 'bn' ? 'নতুন বার্তা লিখুন (অ্যাডমিন/সমন্বয় কেন্দ্র)' : 'Start a new message'}</span>
                </button>
              </div>
            ) : (
              <>
                {/* Active Thread Header */}
                <div className="px-4 py-3 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-2 bg-white dark:bg-slate-900">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedThreadKey(null);
                        setSmsComposeTarget(null);
                      }}
                      className="md:hidden p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
                    >
                      <ArrowLeft className="w-4 h-4" />
                    </button>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <h3 className="font-bold text-sm text-slate-900 dark:text-white truncate">
                          {activeThread.peerName}
                        </h3>
                        {activeThread.peerMemberId && (
                          <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                            {activeThread.peerMemberId}
                          </span>
                        )}
                      </div>
                      {activeThread.requestSummary && (
                        <p className="text-[11px] text-rose-600 dark:text-rose-400 font-medium truncate">
                          {activeThread.requestSummary}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Direct Call & WhatsApp quick buttons */}
                  {activeThread.peerPhone && (
                    <div className="flex items-center gap-1.5 flex-shrink-0">
                      <a
                        href={`tel:${activeThread.peerPhone}`}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-semibold"
                        title={activeThread.peerPhone}
                      >
                        <Phone className="w-3.5 h-3.5 text-rose-600" />
                        <span className="hidden sm:inline">{activeThread.peerPhone}</span>
                      </a>
                      <a
                        href={`https://wa.me/${formatWaNumber(activeThread.peerPhone)}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="p-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white"
                        title="WhatsApp"
                      >
                        <MessageCircle className="w-4 h-4" />
                      </a>
                    </div>
                  )}
                </div>

                {/* Messages History */}
                <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-slate-50/40 dark:bg-slate-950/40">
                  {activeThread.messages.length === 0 ? (
                    <div className="py-8 text-center text-xs text-slate-500 dark:text-slate-400">
                      {lang === 'bn'
                        ? 'নিচের যেকোনো একটি দ্রুত বার্তা ট্যাপ করুন অথবা নিজের বার্তা লিখে পাঠান।'
                        : 'Tap a quick template below or type your message to send.'}
                    </div>
                  ) : (
                    activeThread.messages.map(msg => {
                      const isMine = msg.senderId === currentUser.id;
                      return (
                        <div
                          key={msg.id}
                          className={`flex flex-col ${isMine ? 'items-end' : 'items-start'}`}
                        >
                          <div
                            className={`max-w-[85%] sm:max-w-[75%] rounded-2xl px-3.5 py-2.5 text-xs sm:text-sm leading-relaxed shadow-xs ${
                              isMine
                                ? 'bg-rose-600 text-white rounded-br-sm'
                                : 'bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 border border-slate-200 dark:border-slate-700 rounded-bl-sm'
                            }`}
                          >
                            {!isMine && (
                              <div className="flex items-center gap-1.5 mb-1 text-[10px] font-bold opacity-80">
                                <span>{msg.senderName}</span>
                                <span>({msg.senderMemberId})</span>
                                <span className="inline-flex items-center gap-0.5 text-rose-600 dark:text-rose-400">
                                  <Droplets className="w-2.5 h-2.5" />
                                  {msg.senderBloodGroup}
                                </span>
                              </div>
                            )}
                            <p className="whitespace-pre-wrap break-words">{msg.body}</p>
                            {msg.attachmentUrl && (
                              <button
                                type="button"
                                onClick={() =>
                                  setPreviewDoc({
                                    url: msg.attachmentUrl,
                                    donorName: msg.senderName,
                                    docType: lang === 'bn' ? 'সংযুক্ত ছবি' : 'Attachment',
                                    note: msg.requestSummary,
                                  })
                                }
                                className="block mt-2"
                              >
                                <img
                                  src={msg.attachmentUrl}
                                  alt="attachment"
                                  className="rounded-xl max-h-52 w-auto object-cover border border-black/10"
                                />
                              </button>
                            )}
                            <div
                              className={`mt-1 flex items-center justify-end gap-1 text-[10px] ${
                                isMine ? 'text-rose-100' : 'text-slate-400'
                              }`}
                            >
                              <span>
                                {new Date(msg.createdAt).toLocaleTimeString([], {
                                  hour: '2-digit',
                                  minute: '2-digit',
                                })}
                              </span>
                              {isMine && <CheckCheck className="w-3 h-3" />}
                            </div>
                          </div>
                        </div>
                      );
                    })
                  )}
                  <div ref={messagesEndRef} />
                </div>

                {/* Quick Reply Chips + Composer */}
                <div className="p-3 border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-2.5">
                  <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none">
                    {quickTemplates.map((tpl, i) => (
                      <button
                        key={i}
                        type="button"
                        onClick={() => setDraft(tpl)}
                        className="px-2.5 py-1 rounded-lg bg-rose-50 hover:bg-rose-100 dark:bg-rose-950/40 dark:hover:bg-rose-900/50 text-rose-700 dark:text-rose-300 border border-rose-200/80 dark:border-rose-800/60 text-[11px] font-semibold whitespace-nowrap transition-colors"
                      >
                        {tpl}
                      </button>
                    ))}
                  </div>

                  {attachment && (
                    <div className="flex items-center gap-2 p-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
                      <img src={attachment} alt="attachment preview" className="w-12 h-12 rounded-lg object-cover border border-slate-200 dark:border-slate-700" />
                      <span className="flex-1 text-[11px] font-semibold text-slate-600 dark:text-slate-300">
                        {lang === 'bn' ? 'ছবি যুক্ত হয়েছে' : 'Photo attached'}
                      </span>
                      <button
                        type="button"
                        onClick={() => setAttachment('')}
                        className="p-1 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40"
                        title={lang === 'bn' ? 'ছবি মুছুন' : 'Remove photo'}
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  )}

                  <form onSubmit={handleSend} className="flex items-center gap-2">
                    <label
                      className="inline-flex items-center justify-center w-10 h-10 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 cursor-pointer flex-shrink-0"
                      title={lang === 'bn' ? 'ছবি যুক্ত করুন (প্রমাণ)' : 'Attach a photo (proof)'}
                    >
                      <Paperclip className="w-4 h-4" />
                      <input type="file" accept="image/*" className="hidden" onChange={handleAttachment} />
                    </label>
                    <input
                      type="text"
                      value={draft}
                      onChange={e => setDraft(e.target.value)}
                      placeholder={
                        lang === 'bn'
                          ? 'ওয়েবসাইটে SMS লিখুন (যেমন: আমি রক্ত দিতে চাই)...'
                          : 'Type a website SMS (e.g. I want to donate blood)...'
                      }
                      className="flex-1 px-3.5 py-2.5 text-base sm:text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-rose-500 focus:outline-none"
                    />
                    <button
                      type="submit"
                      disabled={sending || (!draft.trim() && !attachment)}
                      className="inline-flex items-center gap-1.5 px-4 py-2.5 bg-rose-600 hover:bg-rose-700 disabled:opacity-50 text-white text-xs sm:text-sm font-bold rounded-xl shadow-sm transition-colors flex-shrink-0"
                    >
                      <Send className="w-4 h-4" />
                      <span>{lang === 'bn' ? 'পাঠান' : 'Send'}</span>
                    </button>
                  </form>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
