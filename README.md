# RoktoSetu (রক্তসেতু)

রক্তদান ও জরুরি রক্ত খোঁজার প্ল্যাটফর্ম — **frontend-only** (React + Vite + Tailwind CSS)।

## Run locally

**Prerequisites:** Node.js

1. Install dependencies:
   `npm install`
2. Start the dev server:
   `npm run dev`
3. Open http://localhost:3000

## Build

- `npm run build`
- `npm run preview`

## Notes

- সব ডেটা ব্রাউজারের `localStorage`-এ সংরক্ষিত থাকে (কোনো ব্যাকএন্ড সার্ভার নেই)।
- একাধিক ইউজারের মধ্যে ডেটা শেয়ার হয় না; প্রতিটি ব্রাউজার আলাদা ডেটাসেট রাখে।
- Vercel/Netlify-এর মতো স্ট্যাটিক হোস্টিং-এ সরাসরি ডিপ্লয় করা যাবে।
