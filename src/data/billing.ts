import type { FuturePlan } from '../types/studio'

/**
 * Future monetization & usage-limit specifications.
 * Every feature here is strictly READ-ONLY / DISABLED until real backend
 * authentication, credits ledger, and payment webhooks are implemented.
 */
export const FUTURE_PLANS: FuturePlan[] = [
  {
    id: 'free-local',
    nameBn: 'ফ্রি (বর্তমান লোকাল সংস্করণ)',
    priceLabelBn: '৳০ / চিরকাল ফ্রি',
    creditsLabelBn: 'সীমাহীন লোকাল টেমপ্লেট',
    featuresBn: [
      'ব্রাউজারে লোকাল টেমপ্লেট ভিত্তিক স্ক্রিপ্ট জেনারেটর',
      'সকল প্রোজেক্ট ডিভাইসে (LocalStorage) সংরক্ষণ',
      'নিজের ছবি আপলোড ও এআই ইমেজ প্রম্পট সহায়তা',
      'সরাসরি WebM / সমর্থিত ফরম্যাটে ভিডিও এক্সপোর্ট',
    ],
    status: 'planned-disabled',
  },
  {
    id: 'creator-planned',
    nameBn: 'ক্রিয়েটর প্ল্যান (পরিকল্পিত)',
    priceLabelBn: 'ভবিষ্যতে নির্ধারিত হবে',
    creditsLabelBn: 'মাসিক ক্লাউড এআই ক্রেডিট (প্রস্তাবিত)',
    featuresBn: [
      'ক্লাউড এআই স্ক্রিপ্ট জেনারেটর (সার্ভার API এর মাধ্যমে)',
      'উন্নত বাংলা নিউরাল ভয়েসওভার ইন্টিগ্রেশন',
      'ক্লাউড প্রোজেক্ট সিঙ্ক ও বড় ফাইল ব্যাকআপ',
      '১০৮০p দ্রুত ক্লাউড রেন্ডারিং',
    ],
    status: 'planned-disabled',
    recommended: true,
  },
  {
    id: 'institution-planned',
    nameBn: 'শিক্ষা প্রতিষ্ঠান / প্রো (পরিকল্পিত)',
    priceLabelBn: 'ভবিষ্যতে নির্ধারিত হবে',
    creditsLabelBn: 'টিম ভিত্তিক ক্রেডিট পুল',
    featuresBn: [
      'একাধিক শিক্ষক বা টিম মেম্বার ব্যবস্থাপনা',
      'কাস্টম ব্র্যান্ড ওয়াটারমার্ক ও লোগো',
      'অ্যাডমিন ব্যবহার বিশ্লেষণ ড্যাশবোর্ড',
      'ব্যাচ ভিডিও এক্সপোর্ট কিউ',
    ],
    status: 'planned-disabled',
  },
]

export const PAYMENT_PLACEHOLDERS = [
  { name: 'bKash (বিকাশ)', statusBn: 'নিষ্ক্রিয় — ভবিষ্যৎ API ইন্টিগ্রেশন' },
  { name: 'Nagad (নগদ)', statusBn: 'নিষ্ক্রিয় — ভবিষ্যৎ API ইন্টিগ্রেশন' },
  { name: 'SSLCommerz', statusBn: 'নিষ্ক্রিয় — ভবিষ্যৎ ওয়েবহুক ভেরিফিকেশন' },
]

export const FUTURE_USAGE_LIMITS = [
  {
    labelBn: 'লোকাল প্রোজেক্ট সংরক্ষণ',
    currentBn: 'ব্রাউজার স্টোরেজ সীমা (~৫ এমবি)',
    futureBn: 'ক্লাউডে সীমাহীন (লগইন সাপেক্ষে)',
  },
  {
    labelBn: 'মাসিক এআই স্ক্রিপ্ট ক্রেডিট',
    currentBn: 'এখনই কোনো চার্জ বা সীমা নেই (লোকাল টেমপ্লেট)',
    futureBn: 'ব্যাকএন্ড চালু হলে নির্ধারিত হবে',
  },
  {
    labelBn: 'মাসিক ভিডিও এক্সপোর্ট',
    currentBn: 'সীমাহীন (আপনার ফোনের ব্রাউজার ব্যবহার করে)',
    futureBn: 'লোকাল এক্সপোর্ট সবসময় ফ্রি থাকবে',
  },
]
