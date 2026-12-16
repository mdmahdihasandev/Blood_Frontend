import React from 'react';
import { useApp } from '../context/AppContext';
import { Heart, Search, PlusCircle, MessageSquareText, Sparkles } from 'lucide-react';

export const MobileBottomNav = () => {
  const {
    lang,
    unreadSmsCount,
    setIsRequestModalOpen,
    setIsRegisterModalOpen,
    setEditingRequest,
    setEditingDonor,
    setIsSmsInboxOpen
  } = useApp();

  return (
    <div className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-white/95 dark:bg-slate-900/95 backdrop-blur-lg border-t border-slate-200 dark:border-slate-800 shadow-[0_-4px_12px_rgba(0,0,0,0.06)] px-1.5 pt-1.5 safe-area-pb">
      <div className="grid grid-cols-5 gap-1 items-center max-w-md mx-auto">
        {/* Live Post Board */}
        <a
          href="#feed-section"
          className="flex flex-col items-center justify-center py-1 px-1 rounded-xl text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors"
        >
          <Sparkles className="w-5 h-5" />
          <span className="text-[10px] font-bold mt-1 tracking-tight text-center truncate w-full">
            {lang === 'bn' ? 'পোস্ট বোর্ড' : 'Feed'}
          </span>
        </a>

        {/* Find Donors */}
        <a
          href="#donors-section"
          className="flex flex-col items-center justify-center py-1 px-1 rounded-xl text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
        >
          <Search className="w-5 h-5" />
          <span className="text-[10px] font-medium mt-1 tracking-tight text-center truncate w-full">
            {lang === 'bn' ? 'রক্তদাতা' : 'Donors'}
          </span>
        </a>

        {/* Website SMS Inbox */}
        <button
          type="button"
          onClick={() => setIsSmsInboxOpen(true)}
          className="flex flex-col items-center justify-center py-1 px-1 rounded-xl text-blue-600 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-950/40 transition-colors"
        >
          <div className="relative">
            <MessageSquareText className="w-5 h-5" />
            {unreadSmsCount > 0 && (
              <span className="absolute -top-1 -right-1.5 px-1 min-w-[14px] h-[14px] flex items-center justify-center rounded-full bg-rose-600 text-[9px] font-bold text-white">
                {unreadSmsCount > 9 ? '9+' : unreadSmsCount}
              </span>
            )}
          </div>
          <span className="text-[10px] font-bold mt-1 tracking-tight text-center truncate w-full">
            {lang === 'bn' ? 'SMS ইনবক্স' : 'SMS'}
          </span>
        </button>

        {/* Urgent Blood Request */}
        <button
          type="button"
          onClick={() => {
            setEditingRequest(null);
            setIsRequestModalOpen(true);
          }}
          className="flex flex-col items-center justify-center py-1 px-1 rounded-xl text-rose-600 dark:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors"
        >
          <Heart className="w-5 h-5 fill-rose-600 dark:fill-rose-500" />
          <span className="text-[10px] font-bold mt-1 tracking-tight text-center truncate w-full">
            {lang === 'bn' ? 'রক্ত চাই' : 'Request'}
          </span>
        </button>

        {/* Become Donor */}
        <button
          type="button"
          onClick={() => {
            setEditingDonor(null);
            setIsRegisterModalOpen(true);
          }}
          className="flex flex-col items-center justify-center py-1 px-1 rounded-xl text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
        >
          <PlusCircle className="w-5 h-5" />
          <span className="text-[10px] font-medium mt-1 tracking-tight text-center truncate w-full">
            {lang === 'bn' ? 'ডোনার হোন' : 'Join'}
          </span>
        </button>
      </div>
    </div>
  );
};
