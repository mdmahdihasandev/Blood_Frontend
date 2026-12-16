import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { HelpCircle, ChevronDown, PhoneCall, MessageSquareText } from 'lucide-react';

const FAQS = [
  {
    bn: {
      q: 'রক্তদান কি নিরাপদ?',
      a: 'হ্যাঁ, সম্পূর্ণ নিরাপদ। প্রতিবার রক্তদানের সময় একবার ব্যবহারযোগ্য নতুন (sterile) সুই ও ব্যাগ ব্যবহার করা হয়, তাই সংক্রমণের কোনো আশঙ্কা নেই। আগে থেকেই দাতার স্বাস্থ্য ও হিমোগ্লোবিন পরীক্ষা করা হয়।'
    },
    en: {
      q: 'Is blood donation safe?',
      a: 'Yes, completely safe. A new sterile needle and bag are used every single time, so there is no risk of infection. The donor’s health and hemoglobin are checked beforehand.'
    }
  },
  {
    bn: {
      q: 'কত দিন পর পর রক্ত দেওয়া যায়?',
      a: 'সুস্থ একজন পুরুষ প্রতি ৩ মাস (৯০ দিন) পর পর এবং নারী প্রতি ৪ মাস পর পর রক্ত দিতে পারেন। শরীর স্বাভাবিকভাবে অল্প সময়েই রক্ত পুনরুৎপাদন করে—এতে স্বাস্থ্যের কোনো ক্ষতি হয় না।'
    },
    en: {
      q: 'How often can I donate blood?',
      a: 'A healthy man can donate every 3 months (90 days) and a woman every 4 months. The body naturally replenishes blood within a short time, causing no harm to health.'
    }
  },
  {
    bn: {
      q: 'রক্ত সেতুতে রক্ত পেতে কোনো টাকা লাগে?',
      a: 'একদমই না। রক্তসেতু ১০০% বিনামূল্যে ও স্বেচ্ছাসেবী প্ল্যাটফর্ম। রক্ত কেনা-বেচা দণ্ডনীয় অপরাধ—আমরা সবসময় বিনামূল্যে রক্তদানে উৎসাহিত করি।'
    },
    en: {
      q: 'Does getting blood through RoktoSetu cost anything?',
      a: 'Not at all. RoktoSetu is a 100% free, voluntary platform. Selling or buying blood is strictly prohibited by law—we always promote free, voluntary donation.'
    }
  },
  {
    bn: {
      q: 'কারা রক্ত দিতে পারবেন?',
      a: 'সাধারণত ১৮ থেকে ৬০ বছর বয়সী, কমপক্ষে ৫০ কেজি ওজন এবং সুস্থ শরীরের যেকোনো ব্যক্তি রক্ত দিতে পারেন। উপরের মেনু থেকে “রক্তদানের উপযোগিতা যাচাই” করলে আপনি সহজেই নিশ্চিত হতে পারবেন।'
    },
    en: {
      q: 'Who is eligible to donate blood?',
      a: 'Generally anyone aged 18–60, weighing at least 50 kg and in good health can donate. Use the “Eligibility Check” from the menu to confirm your eligibility easily.'
    }
  },
  {
    bn: {
      q: 'জরুরি রক্তের প্রয়োজন হলে কী করব?',
      a: 'রক্তের গ্রুপ ও আপনার জেলা দিয়ে রক্তদাতা খুঁজুন, অথবা “রক্ত চাই” বাটনে ক্লিক করে একটি টাইম-সীমা দিয়ে অনুরোধ পোস্ট করুন। সাথে সাথে কাছের সব রক্তদাতা নোটিফিকেশন পাবেন এবং সরাসরি কল, WhatsApp বা SMS-এ যোগাযোগ করতে পারবেন।'
    },
    en: {
      q: 'What should I do in an emergency blood need?',
      a: 'Search donors by blood group and district, or click “Request Blood” to post a timed request. Nearby donors are notified instantly, and you can connect directly by call, WhatsApp or SMS.'
    }
  },
  {
    bn: {
      q: 'আমি কীভাবে রক্তদাতা হিসেবে যুক্ত হবো?',
      a: '“ডোনার হোন” বাটনে ক্লিক করে কয়েক ধাপে নিবন্ধন করুন। আপনার রক্তের গ্রুপ, এলাকা ও যোগাযোগের তথ্য দিলে আপনার এলাকার রোগীরা প্রয়োজনে আপনাকে খুঁজে পাবেন। নিবন্ধন একদম বিনামূল্যে।'
    },
    en: {
      q: 'How do I join as a donor?',
      a: 'Click “Become a Donor” and complete the quick registration. Share your blood group, location and contact so patients near you can reach you when needed. Registration is completely free.'
    }
  }
];

export const FaqSection = () => {
  const { lang, setIsSmsInboxOpen } = useApp();
  const isBn = lang === 'bn';
  const [openIndex, setOpenIndex] = useState(0);

  return (
    <section id="faq-section" className="py-12 sm:py-16 bg-white dark:bg-slate-950 border-t border-slate-200/80 dark:border-slate-800 transition-colors">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Heading */}
        <div className="text-center mb-8 sm:mb-10">
          <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 text-xs font-bold mb-3">
            <HelpCircle className="w-3.5 h-3.5 text-rose-600 dark:text-rose-400" />
            {isBn ? 'সাধারণ জিজ্ঞাসা' : 'Common Questions'}
          </span>
          <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
            {isBn ? 'আপনার প্রশ্নের উত্তর' : 'Frequently Asked Questions'}
          </h2>
          <p className="mt-2.5 text-sm sm:text-base text-slate-600 dark:text-slate-300">
            {isBn
              ? 'রক্তদান সম্পর্কে সবচেয়ে বেশি জিজ্ঞাসিত প্রশ্নগুলোর সহজ উত্তর।'
              : 'Simple answers to the most commonly asked questions about blood donation.'}
          </p>
        </div>

        {/* Accordion */}
        <div className="space-y-3">
          {FAQS.map((item, idx) => {
            const copy = isBn ? item.bn : item.en;
            const isOpen = openIndex === idx;
            return (
              <div
                key={idx}
                className={`rounded-2xl border transition-colors ${
                  isOpen
                    ? 'border-rose-200 dark:border-rose-900/70 bg-rose-50/50 dark:bg-rose-950/20'
                    : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900'
                }`}
              >
                <button
                  type="button"
                  onClick={() => setOpenIndex(isOpen ? -1 : idx)}
                  aria-expanded={isOpen}
                  className="w-full flex items-center justify-between gap-3 px-4 sm:px-5 py-4 text-left"
                >
                  <span className="text-sm sm:text-base font-bold text-slate-900 dark:text-white">
                    {copy.q}
                  </span>
                  <ChevronDown
                    className={`w-5 h-5 text-rose-600 dark:text-rose-400 flex-shrink-0 transition-transform duration-300 ${
                      isOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>

                <div
                  className={`grid transition-all duration-300 ease-out ${
                    isOpen ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
                  }`}
                >
                  <div className="overflow-hidden">
                    <p className="px-4 sm:px-5 pb-4 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                      {copy.a}
                    </p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Help CTA */}
        <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 text-center sm:text-left">
          <MessageSquareText className="w-6 h-6 text-rose-600 dark:text-rose-400 flex-shrink-0" />
          <p className="flex-1 text-sm text-slate-700 dark:text-slate-200 font-medium">
            {isBn ? 'আরও কিছু জানতে চান?' : 'Still have a question?'}
          </p>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setIsSmsInboxOpen(true)}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold shadow-xs transition-colors"
            >
              <MessageSquareText className="w-3.5 h-3.5" />
              <span>{isBn ? 'মেসেজ করুন' : 'Message Us'}</span>
            </button>
            <a
              href="tel:01836104687"
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-100 text-xs font-bold shadow-xs transition-colors"
            >
              <PhoneCall className="w-3.5 h-3.5 text-rose-600" />
              <span>01836104687</span>
            </a>
          </div>
        </div>
      </div>
    </section>
  );
};
