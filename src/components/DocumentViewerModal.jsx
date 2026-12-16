import React from 'react';
import { useApp } from '../context/AppContext';
import { X, ShieldCheck, Download, ExternalLink } from 'lucide-react';

export const DocumentViewerModal = () => {
  const { previewDoc, setPreviewDoc, lang, t } = useApp();

  if (!previewDoc) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/80 backdrop-blur-sm overflow-y-auto">
      <div className="relative w-full max-w-xl bg-white dark:bg-slate-900 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-800 my-8 overflow-hidden">
        {/* Header */}
        <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between bg-slate-50 dark:bg-slate-850">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-blue-600" />
            <div>
              <h3 className="font-bold text-sm text-slate-900 dark:text-white">
                {previewDoc.donorName} — {previewDoc.docType?.toUpperCase() || 'Verification Document'}
              </h3>
              {previewDoc.note && (
                <p className="text-[11px] text-slate-500">
                  {previewDoc.note}
                </p>
              )}
            </div>
          </div>

          <button
            onClick={() => setPreviewDoc(null)}
            className="p-1 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Image Display */}
        <div className="p-4 bg-slate-950 flex items-center justify-center min-h-[300px] max-h-[60vh] overflow-hidden">
          <img
            src={previewDoc.url}
            alt={`${previewDoc.donorName} Verification Document`}
            className="max-h-[55vh] max-w-full object-contain rounded-lg shadow-md"
          />
        </div>

        {/* Footer */}
        <div className="p-4 bg-slate-50 dark:bg-slate-850 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs">
          <span className="text-slate-500">
            {lang === 'bn' ? 'সুরক্ষিত ভেরিফিকেশন আর্কাইভ' : 'Secure Verification Archive'}
          </span>
          <button
            onClick={() => setPreviewDoc(null)}
            className="px-4 py-1.5 font-semibold bg-slate-900 dark:bg-white text-white dark:text-slate-900 rounded-lg"
          >
            {t('close')}
          </button>
        </div>
      </div>
    </div>
  );
};
