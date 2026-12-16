import React from 'react';
import { useApp } from '../context/AppContext';
import { AlertCircle, Phone, ArrowRight } from 'lucide-react';

export const UrgentBanner = () => {
  const { requests, lang, setSelectedRequestForPledge } = useApp();

  const urgentReqs = requests.filter(r => r.status === 'urgent');

  if (urgentReqs.length === 0) return null;

  const topReq = urgentReqs[0];

  return (
    <div className="bg-rose-600 text-white text-xs sm:text-sm px-3 sm:px-4 py-2 sm:py-2.5 shadow-sm transition-all duration-300">
      <div className="max-w-7xl mx-auto flex flex-col sm:flex-row sm:items-center justify-between gap-2 sm:gap-3">
        <div className="flex items-center gap-2 min-w-0 flex-1">
          <span className="flex h-2.5 w-2.5 relative flex-shrink-0">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-white opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-rose-200"></span>
          </span>
          <AlertCircle className="w-4 h-4 flex-shrink-0 text-rose-100" />
          <div className="truncate text-xs sm:text-sm">
            <span className="font-bold uppercase tracking-wider text-[10px] sm:text-xs bg-rose-700/90 px-1.5 py-0.5 rounded mr-1.5 text-rose-100">
              {lang === 'bn' ? 'জরুরী রক্ত প্রয়োজন' : 'CRITICAL REQUEST'}
            </span>
            <span className="font-bold text-white bg-rose-800/80 px-1.5 py-0.2 rounded mr-1.5">{topReq.bloodGroup}</span>
            <span className="font-medium text-white">{topReq.hospitalName}</span>
            <span className="mx-1 opacity-60">|</span>
            <span className="opacity-90">{topReq.patientName} ({topReq.unitsNeeded} {lang === 'bn' ? 'ব্যাগ' : 'bag(s)'})</span>
          </div>
        </div>

        <div className="flex items-center justify-between sm:justify-end gap-2 flex-shrink-0 w-full sm:w-auto pt-1 sm:pt-0 border-t sm:border-t-0 border-rose-500/40">
          <a
            href={`tel:${topReq.contactPhone1}`}
            className="inline-flex items-center gap-1.5 bg-white text-rose-700 hover:bg-rose-50 px-3 py-1.5 sm:py-1 text-xs font-bold rounded-lg shadow-xs transition-colors min-h-[32px]"
          >
            <Phone className="w-3.5 h-3.5" />
            <span>{topReq.contactPhone1}</span>
          </a>

          <button
            onClick={() => setSelectedRequestForPledge(topReq)}
            className="inline-flex items-center gap-1 text-xs font-semibold text-rose-100 hover:text-white underline underline-offset-2 px-2 py-1"
          >
            <span>{lang === 'bn' ? 'রক্ত দিন' : 'Respond'}</span>
            <ArrowRight className="w-3 h-3" />
          </button>
        </div>
      </div>
    </div>
  );
};
