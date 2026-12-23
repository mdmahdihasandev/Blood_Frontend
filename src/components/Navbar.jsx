import React, { useState, useRef, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import {
  Heart,
  Bell,
  Sun,
  Moon,
  Globe,
  PhoneCall,
  Menu,
  X,
  Volume2,
  VolumeX,
  Sparkles,
  Users,
  FileQuestion,
  BookOpen,
  Ambulance,
  MessageSquareText,
  LogOut,
  ChevronDown,
  UserCheck,
  BadgeCheck,
  ShieldAlert,
  Flag
} from 'lucide-react';

export const Navbar = () => {
  const {
    lang,
    setLang,
    theme,
    toggleTheme,
    t,
    currentUser,
    logoutUser,
    notifications,
    unreadNotifCount,
    unreadSmsCount,
    markNotificationRead,
    markAllNotificationsRead,
    soundEnabled,
    toggleSound,
    triggerSimulatedEmergencyAlert,
    setIsRegisterModalOpen,
    setEditingDonor,
    setIsQuizModalOpen,
    setIsCompatModalOpen,
    setIsAmbulanceModalOpen,
    setIsSmsInboxOpen,
    openReportDialog,
    openContactAdmin
  } = useApp();

  const [isNotifOpen, setIsNotifOpen] = useState(false);
  const [isAccountOpen, setIsAccountOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const notifRef = useRef(null);
  const accountRef = useRef(null);

  useEffect(() => {
    function handleClickOutside(event) {
      const target = event.target;
      if (notifRef.current && !notifRef.current.contains(target)) {
        setIsNotifOpen(false);
      }
      if (accountRef.current && !accountRef.current.contains(target)) {
        setIsAccountOpen(false);
      }
    }
    function handleKeyDown(event) {
      if (event.key === 'Escape') {
        setIsNotifOpen(false);
        setIsAccountOpen(false);
        setIsMobileMenuOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  const navLinks = [
    {
      type: 'anchor',
      href: '#feed-section',
      label: lang === 'bn' ? 'লাইভ বোর্ড' : 'Live Feed',
    },
    {
      type: 'anchor',
      href: '#donors-section',
      label: lang === 'bn' ? 'রক্তদাতা' : 'Donors',
    },
    {
      type: 'anchor',
      href: '#requests-section',
      label: lang === 'bn' ? 'রক্তের তালিকা' : 'Requests',
    },
    {
      type: 'button',
      onClick: () => setIsCompatModalOpen(true),
      label: lang === 'bn' ? 'সামঞ্জস্যতা' : 'Compatibility',
    },
    {
      type: 'button',
      onClick: () => setIsAmbulanceModalOpen(true),
      label: lang === 'bn' ? 'অ্যাম্বুলেন্স' : 'Ambulance',
    },
  ];

  return (
    <header className="sticky top-0 z-40 bg-white/92 dark:bg-slate-950/92 backdrop-blur-md border-b border-slate-200/80 dark:border-slate-800/80 transition-colors duration-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between gap-4 lg:gap-8 h-14 sm:h-16">
          {/* Zone 1: Clean Single-Line Brand Wordmark */}
          <a
            href="#"
            className="flex items-center gap-2.5 group whitespace-nowrap shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-rose-500 rounded-lg"
          >
            <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-gradient-to-br from-rose-600 to-red-600 flex items-center justify-center text-white shadow-sm shadow-rose-600/20 group-hover:scale-105 transition-transform duration-150">
              <Heart className="w-4 h-4 sm:w-[18px] sm:h-[18px] fill-current" />
            </div>
            <span className="font-extrabold text-lg sm:text-xl tracking-tight text-slate-900 dark:text-white">
              {lang === 'bn' ? 'রক্তসেতু' : 'RoktoSetu'}
            </span>
          </a>

          {/* Zone 2: Clean Single-Line Typographic Navigation */}
          <nav
            aria-label="Primary Navigation"
            className="hidden lg:flex items-center gap-6 xl:gap-7 text-[13.5px] font-semibold text-slate-600 dark:text-slate-300"
          >
            {navLinks.map(item =>
              item.type === 'anchor' ? (
                <a
                  key={item.label}
                  href={item.href}
                  className="relative py-1 whitespace-nowrap shrink-0 hover:text-rose-600 dark:hover:text-rose-400 transition-colors duration-150 after:absolute after:left-0 after:right-0 after:bottom-0 after:h-0.5 after:bg-rose-600 after:scale-x-0 hover:after:scale-x-100 after:transition-transform after:duration-150 after:origin-center"
                >
                  {item.label}
                </a>
              ) : (
                <button
                  key={item.label}
                  type="button"
                  onClick={item.onClick}
                  className="relative py-1 whitespace-nowrap shrink-0 hover:text-rose-600 dark:hover:text-rose-400 transition-colors duration-150 after:absolute after:left-0 after:right-0 after:bottom-0 after:h-0.5 after:bg-rose-600 after:scale-x-0 hover:after:scale-x-100 after:transition-transform after:duration-150 after:origin-center cursor-pointer"
                >
                  {item.label}
                </button>
              )
            )}
          </nav>

          {/* Zone 3: Balanced Actions & Minimal Utilities */}
          <div className="flex items-center gap-1 sm:gap-2 shrink-0">
            {/* Website SMS Inbox Icon */}
            <button
              type="button"
              onClick={() => setIsSmsInboxOpen(true)}
              className="relative inline-flex items-center justify-center gap-1.5 h-9 px-2.5 rounded-lg text-slate-600 dark:text-slate-300 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-slate-100 dark:hover:bg-slate-800/80 transition-colors duration-150 whitespace-nowrap shrink-0"
              title={t('smsInbox')}
              aria-label="Website SMS Inbox"
            >
              <MessageSquareText className="w-[18px] h-[18px]" />
              <span className="hidden xl:inline text-xs font-semibold">
                {lang === 'bn' ? 'SMS' : 'SMS'}
              </span>
              {unreadSmsCount > 0 && (
                <span className="flex h-4 min-w-[16px] px-1 items-center justify-center rounded-full bg-rose-600 text-[10px] font-bold text-white tabular-nums">
                  {unreadSmsCount > 9 ? '9+' : unreadSmsCount}
                </span>
              )}
            </button>

            {/* Notification Bell with Popover */}
            <div className="relative" ref={notifRef}>
              <button
                type="button"
                onClick={() => {
                  setIsNotifOpen(prev => !prev);
                  setIsAccountOpen(false);
                }}
                className="relative inline-flex items-center justify-center w-9 h-9 rounded-lg text-slate-600 dark:text-slate-300 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-slate-100 dark:hover:bg-slate-800/80 transition-colors duration-150"
                title={t('notifications')}
                aria-label="Notifications"
                aria-expanded={isNotifOpen}
              >
                <Bell className="w-[18px] h-[18px]" />
                {unreadNotifCount > 0 && (
                  <span className="absolute top-1 right-1 flex h-4 min-w-[16px] px-1 items-center justify-center rounded-full bg-rose-600 text-[10px] font-bold text-white tabular-nums">
                    {unreadNotifCount > 9 ? '9+' : unreadNotifCount}
                  </span>
                )}
              </button>

              {isNotifOpen && (
                <div className="fixed sm:absolute inset-x-3 sm:inset-x-auto sm:right-0 top-16 sm:top-auto sm:mt-2 w-auto sm:w-96 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xl overflow-hidden z-50">
                  <div className="flex items-center justify-between px-4 py-3 border-b border-slate-100 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-sm text-slate-900 dark:text-white">
                        {t('notifications')}
                      </span>
                      {unreadNotifCount > 0 && (
                        <span className="text-xs font-semibold text-rose-600 dark:text-rose-400 tabular-nums">
                          · {unreadNotifCount} {lang === 'bn' ? 'নতুন' : 'new'}
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={toggleSound}
                        className="p-1.5 rounded-lg text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
                        title={soundEnabled ? t('soundOn') : t('soundOff')}
                      >
                        {soundEnabled ? (
                          <Volume2 className="w-4 h-4 text-emerald-600" />
                        ) : (
                          <VolumeX className="w-4 h-4 text-slate-400" />
                        )}
                      </button>
                      {unreadNotifCount > 0 && (
                        <button
                          type="button"
                          onClick={markAllNotificationsRead}
                          className="text-xs text-rose-600 hover:text-rose-700 font-semibold"
                        >
                          {t('markAllRead')}
                        </button>
                      )}
                    </div>
                  </div>

                  <div className="max-h-72 sm:max-h-80 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800">
                    {notifications.length === 0 ? (
                      <div className="py-8 text-center text-sm text-slate-500 dark:text-slate-400">
                        {t('noNotifications')}
                      </div>
                    ) : (
                      notifications.map(item => (
                        <div
                          key={item.id}
                          onClick={() => markNotificationRead(item.id)}
                          className={`p-3.5 transition-colors cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800/60 ${
                            !item.read ? 'bg-rose-50/40 dark:bg-rose-950/20' : ''
                          }`}
                        >
                          <div className="flex items-start justify-between gap-2">
                            <span className="font-semibold text-xs sm:text-sm text-slate-900 dark:text-white flex items-center gap-1.5">
                              {!item.read && (
                                <span className="w-1.5 h-1.5 rounded-full bg-rose-600 flex-shrink-0" />
                              )}
                              {item.title}
                            </span>
                            <span className="text-[11px] text-slate-400 flex-shrink-0">
                              {item.timestamp}
                            </span>
                          </div>
                          <p className="mt-1 text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                            {item.message}
                          </p>
                        </div>
                      ))
                    )}
                  </div>

                  <div className="px-4 py-2.5 bg-slate-50 dark:bg-slate-900/80 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs">
                    <span className="text-slate-500 dark:text-slate-400">
                      {lang === 'bn' ? 'লাইভ অ্যালার্ট সক্রিয়' : 'Live alerts active'}
                    </span>
                    <button
                      type="button"
                      onClick={triggerSimulatedEmergencyAlert}
                      className="inline-flex items-center gap-1 text-rose-600 hover:text-rose-700 dark:text-rose-400 font-semibold hover:underline"
                    >
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>{t('simulateAlert')}</span>
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Clean Ghost Language Switcher */}
            <button
              type="button"
              onClick={() => setLang(lang === 'bn' ? 'en' : 'bn')}
              className="inline-flex items-center justify-center gap-1 h-9 px-2 rounded-lg text-xs font-semibold text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800/80 transition-colors duration-150 whitespace-nowrap shrink-0"
              title="Change Language"
            >
              <Globe className="w-4 h-4 text-slate-500 dark:text-slate-400" />
              <span>{lang === 'bn' ? 'EN' : 'বাং'}</span>
            </button>

            {/* Clean Ghost Theme Toggle */}
            <button
              type="button"
              onClick={toggleTheme}
              className="inline-flex items-center justify-center w-9 h-9 rounded-lg text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800/80 transition-colors duration-150 shrink-0"
              title={theme === 'dark' ? t('lightTheme') : t('darkTheme')}
              aria-label="Toggle Theme"
            >
              {theme === 'dark' ? (
                <Sun className="w-[18px] h-[18px] text-amber-400" />
              ) : (
                <Moon className="w-[18px] h-[18px]" />
              )}
            </button>

            {/* Hairline Divider (Desktop) */}
            <div className="hidden md:block h-5 w-px bg-slate-200 dark:bg-slate-800 mx-1" aria-hidden="true" />

            {/* Single Clean Primary Navbar Action: ডোনার হোন */}
            <button
              type="button"
              onClick={() => {
                setEditingDonor(null);
                setIsRegisterModalOpen(true);
              }}
              className="hidden md:inline-flex items-center gap-1.5 h-9 px-4 rounded-xl bg-rose-600 hover:bg-rose-700 active:bg-rose-800 text-white text-xs font-bold shadow-xs shadow-rose-600/15 transition-colors duration-150 whitespace-nowrap shrink-0"
            >
              <Users className="w-3.5 h-3.5" />
              <span>{t('becomeDonor')}</span>
            </button>

            {/* Clean Account Menu Dropdown (Desktop) */}
            {currentUser && (
              <div className="relative hidden md:block" ref={accountRef}>
                <button
                  type="button"
                  onClick={() => {
                    setIsAccountOpen(prev => !prev);
                    setIsNotifOpen(false);
                  }}
                  className="inline-flex items-center gap-2 h-9 pl-1.5 pr-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors duration-150 whitespace-nowrap shrink-0"
                  aria-expanded={isAccountOpen}
                >
                  <span className="w-6 h-6 rounded-lg bg-rose-600 text-white text-[10px] font-extrabold flex items-center justify-center shrink-0">
                    {currentUser.bloodGroup}
                  </span>
                  <span className="text-xs font-semibold text-slate-800 dark:text-slate-100 max-w-[90px] truncate">
                    {currentUser.name}
                  </span>
                  <ChevronDown className={`w-3.5 h-3.5 text-slate-400 transition-transform duration-150 ${isAccountOpen ? 'rotate-180' : ''}`} />
                </button>

                {isAccountOpen && (
                  <div className="absolute right-0 mt-2 w-60 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xl overflow-hidden z-50">
                    <div className="px-4 py-3 border-b border-slate-100 dark:border-slate-800">
                      <p className="text-sm font-bold text-slate-900 dark:text-white truncate">
                        {currentUser.name}
                      </p>
                      <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                        {t('memberIdLabel')}: <span className="font-bold text-rose-600 dark:text-rose-400">{currentUser.memberId}</span> · {currentUser.bloodGroup}
                      </p>
                      {currentUser.verificationStatus === 'verified' ? (
                        <span className="mt-2 inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 text-[10px] font-bold border border-emerald-200 dark:border-emerald-900/60">
                          <BadgeCheck className="w-3 h-3" />
                          {lang === 'bn' ? 'ভেরিফাইড ডোনার' : 'Verified Donor'}
                        </span>
                      ) : currentUser.verificationStatus === 'pending' ? (
                        <span className="mt-2 inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300 text-[10px] font-bold border border-amber-200 dark:border-amber-900/60">
                          <ShieldAlert className="w-3 h-3" />
                          {lang === 'bn' ? 'যাচাই প্রক্রিয়াধীন' : 'Verification pending'}
                        </span>
                      ) : (
                        <span className="mt-2 inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 text-[10px] font-bold border border-slate-200 dark:border-slate-700">
                          <ShieldAlert className="w-3 h-3" />
                          {lang === 'bn' ? 'অ-ভেরিফাইড' : 'Not verified'}
                        </span>
                      )}
                    </div>

                    <div className="p-1.5 space-y-0.5">
                      <button
                        type="button"
                        onClick={() => {
                          setIsAccountOpen(false);
                          setIsSmsInboxOpen(true);
                        }}
                        className="w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                      >
                        <span className="flex items-center gap-2">
                          <MessageSquareText className="w-4 h-4 text-rose-600" />
                          <span>{t('smsInbox')}</span>
                        </span>
                        {unreadSmsCount > 0 && (
                          <span className="text-[11px] font-bold text-rose-600 tabular-nums">
                            {unreadSmsCount}
                          </span>
                        )}
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          setIsAccountOpen(false);
                          setIsQuizModalOpen(true);
                        }}
                        className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                      >
                        <FileQuestion className="w-4 h-4 text-rose-600" />
                        <span>{t('eligibilityCheck')}</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          setIsAccountOpen(false);
                          setEditingDonor(null);
                          setIsRegisterModalOpen(true);
                        }}
                        className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                      >
                        <UserCheck className="w-4 h-4 text-emerald-600" />
                        <span>{t('becomeDonor')}</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          setIsAccountOpen(false);
                          openReportDialog({ targetType: 'general', targetLabel: lang === 'bn' ? 'সাধারণ সমস্যা' : 'General issue' });
                        }}
                        className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                      >
                        <Flag className="w-4 h-4 text-rose-600" />
                        <span>{lang === 'bn' ? 'অ্যাডমিনকে রিপোর্ট করুন' : 'Report to Admin'}</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          setIsAccountOpen(false);
                          openContactAdmin();
                        }}
                        className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                      >
                        <MessageSquareText className="w-4 h-4 text-amber-600" />
                        <span>{lang === 'bn' ? 'অ্যাডমিনকে SMS পাঠান' : 'Message Admin'}</span>
                      </button>
                    </div>

                    <div className="p-1.5 border-t border-slate-100 dark:border-slate-800">
                      <button
                        type="button"
                        onClick={() => {
                          setIsAccountOpen(false);
                          logoutUser();
                        }}
                        className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-semibold text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors"
                      >
                        <LogOut className="w-4 h-4" />
                        <span>{t('logoutBtn')}</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Mobile Hamburger Menu Toggle */}
            <button
              type="button"
              onClick={() => setIsMobileMenuOpen(prev => !prev)}
              className="lg:hidden inline-flex items-center justify-center w-9 h-9 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              aria-label="Open Menu"
              aria-expanded={isMobileMenuOpen}
            >
              {isMobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer Menu */}
        {isMobileMenuOpen && (
          <div className="lg:hidden border-t border-slate-200 dark:border-slate-800 py-3.5 space-y-2">
            {currentUser && (
              <div className="flex items-center justify-between px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800">
                <div className="flex items-center gap-2.5 min-w-0">
                  <span className="w-8 h-8 rounded-lg bg-rose-600 text-white text-xs font-extrabold flex items-center justify-center shrink-0">
                    {currentUser.bloodGroup}
                  </span>
                  <div className="min-w-0">
                    <div className="text-xs font-bold text-slate-900 dark:text-white truncate">
                      {currentUser.name}
                    </div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400">
                      {t('memberIdLabel')}: <span className="font-bold text-rose-600 dark:text-rose-400">{currentUser.memberId}</span>
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setIsMobileMenuOpen(false);
                    logoutUser();
                  }}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 shrink-0"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>{t('logoutBtn')}</span>
                </button>
              </div>
            )}

            <div className="space-y-0.5">
              <a
                href="#feed-section"
                onClick={() => setIsMobileMenuOpen(false)}
                className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-semibold text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/30"
              >
                <Sparkles className="w-4 h-4 shrink-0" />
                <span>{t('liveFeedNav')}</span>
              </a>
              <a
                href="#donors-section"
                onClick={() => setIsMobileMenuOpen(false)}
                className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800/70"
              >
                <Users className="w-4 h-4 text-rose-500 shrink-0" />
                <span>{t('findDonors')}</span>
              </a>
              <a
                href="#requests-section"
                onClick={() => setIsMobileMenuOpen(false)}
                className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800/70"
              >
                <Heart className="w-4 h-4 text-rose-500 shrink-0" />
                <span>{t('urgentRequests')}</span>
              </a>
              <button
                type="button"
                onClick={() => {
                  setIsCompatModalOpen(true);
                  setIsMobileMenuOpen(false);
                }}
                className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800/70 text-left"
              >
                <BookOpen className="w-4 h-4 text-rose-500 shrink-0" />
                <span>{t('compatibility')}</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setIsQuizModalOpen(true);
                  setIsMobileMenuOpen(false);
                }}
                className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800/70 text-left"
              >
                <FileQuestion className="w-4 h-4 text-rose-500 shrink-0" />
                <span>{t('eligibilityCheck')}</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setIsAmbulanceModalOpen(true);
                  setIsMobileMenuOpen(false);
                }}
                className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800/70 text-left"
              >
                <Ambulance className="w-4 h-4 text-rose-500 shrink-0" />
                <span>{t('emergencyHotlines')}</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setIsMobileMenuOpen(false);
                  if (currentUser) {
                    openReportDialog({ targetType: 'general', targetLabel: lang === 'bn' ? 'সাধারণ সমস্যা' : 'General issue' });
                  } else {
                    setEditingDonor(null);
                    setIsRegisterModalOpen(true);
                  }
                }}
                className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800/70 text-left"
              >
                {currentUser ? (
                  <Flag className="w-4 h-4 text-rose-500 shrink-0" />
                ) : (
                  <MessageSquareText className="w-4 h-4 text-rose-500 shrink-0" />
                )}
                <span>{currentUser ? (lang === 'bn' ? 'অ্যাডমিনকে রিপোর্ট করুন' : 'Report to Admin') : (lang === 'bn' ? 'সাইন ইন করে রিপোর্ট / SMS করুন' : 'Sign in to report / SMS')}</span>
              </button>
            </div>

            <div className="pt-2 border-t border-slate-100 dark:border-slate-800 space-y-2">
              <button
                type="button"
                onClick={() => {
                  setEditingDonor(null);
                  setIsRegisterModalOpen(true);
                  setIsMobileMenuOpen(false);
                }}
                className="w-full flex items-center justify-center gap-2 bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs py-2.5 rounded-xl shadow-xs"
              >
                <Users className="w-4 h-4" />
                <span>{t('becomeDonor')}</span>
              </button>

              <div className="grid grid-cols-2 gap-2">
                <a
                  href="tel:01836104687"
                  className="flex items-center justify-center gap-1.5 py-2 bg-slate-100 dark:bg-slate-900 text-slate-800 dark:text-slate-200 text-xs font-bold rounded-xl border border-slate-200 dark:border-slate-800"
                >
                  <PhoneCall className="w-3.5 h-3.5 text-rose-600" />
                  <span>01836104687</span>
                </a>
                <a
                  href="tel:999"
                  className="flex items-center justify-center gap-1.5 py-2 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 text-xs font-bold rounded-xl border border-emerald-200/70 dark:border-emerald-900/50"
                >
                  <PhoneCall className="w-3.5 h-3.5" />
                  <span>{lang === 'bn' ? 'জরুরি: ৯৯৯' : 'Call 999'}</span>
                </a>
              </div>
            </div>
          </div>
        )}
      </div>
    </header>
  );
};
