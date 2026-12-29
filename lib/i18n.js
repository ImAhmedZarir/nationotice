export const FEED_LABELS = {
  latest: { bn: 'সর্বশেষ', en: 'Latest' },
  circular: { bn: 'সার্কুলার', en: 'Circulars' },
  notice: { bn: 'নোটিস', en: 'Notices' },
  hot: { bn: 'জনপ্রিয়', en: 'Trending' },
  govt: { bn: 'সরকারি', en: 'Government' },
  bank: { bn: 'ব্যাংক', en: 'Bank' },
  ngo: { bn: 'এনজিও', en: 'NGO' },
  teacher: { bn: 'শিক্ষক', en: 'Teaching' },
  defense: { bn: 'প্রতিরক্ষা', en: 'Defense' },
  health: { bn: 'স্বাস্থ্য', en: 'Health' },
  exclusive: { bn: 'এক্সক্লুসিভ', en: 'Exclusive' },
  preparation: { bn: 'প্রস্তুতি', en: 'Preparation' },
};

export const TOP_NAV_KEYS = ['latest', 'circular', 'notice', 'govt', 'bank'];

export const STRINGS = {
  bn: {
    siteName: 'NatioNotice',
    tagline: 'বাংলাদেশের সরকারি ও বেসরকারি চাকরির বিজ্ঞপ্তি, নোটিস ও পরীক্ষার সময়সূচি',
    location: 'ঢাকা, বাংলাদেশ',
    editionLabel: 'জাতীয় চাকরি ও বিজ্ঞপ্তি বুলেটিন',
    searchPlaceholder: 'পদবি, প্রতিষ্ঠান বা বিভাগ খুঁজুন… যেমন: ব্যাংক, শিক্ষক, পুলিশ',
    searchBtn: 'খুঁজুন',
    clearSearch: 'মুছুন',
    urgentNotice: 'জরুরি নোটিস',
    totalVacancy: 'চলমান শূন্য পদ',
    leadKicker: 'প্রধান বিজ্ঞপ্তি',
    searchBestMatch: 'শীর্ষ ফলাফল',
    noticeBoardTitle: 'দ্রুত নোটিস বোর্ড',
    highlightsTitle: 'গুরুত্বপূর্ণ সার্কুলার',
    allNoticesTitle: 'সকল বিজ্ঞপ্তি ও নোটিস',
    searchResultsTitle: (q) => `“${q}” — অনুসন্ধানের ফলাফল`,
    feedHeading: (label) => `${label}`,
    filterAll: 'সবগুলো',
    filterWithDeadline: 'সময়সীমা উল্লেখ আছে',
    deadlinePrefix: 'আবেদনের শেষ তারিখ',
    examPrefix: 'পরীক্ষার তারিখ',
    publishedPrefix: 'প্রকাশের তারিখ',
    categoryPrefix: 'বিভাগ',
    noDeadlineNote: 'বিস্তারিত ভেতরে দেখুন',
    postCount: (n) => `${n}টি বিজ্ঞপ্তি`,
    loadMore: 'আরও বিজ্ঞপ্তি দেখুন',
    emptyTitle: 'এই মুহূর্তে কোনো বিজ্ঞপ্তি দেখানো যাচ্ছে না',
    emptySearchTitle: 'কোনো ফলাফল পাওয়া যায়নি',
    emptyErrorBody:
      'তথ্য হালনাগাদ হতে একটু সময় লাগছে। অনুগ্রহ করে কিছুক্ষণ পর পৃষ্ঠাটি পুনরায় লোড করুন বা অন্য বিভাগ দেখুন।',
    emptySearchBody:
      'অন্য কোনো শব্দ বা সংক্ষিপ্ত পদবি লিখে আবার অনুসন্ধান করুন।',
    backToFeed: 'সর্বশেষ পাতায় ফিরুন',
    retryBtn: 'পুনরায় চেষ্টা করুন',
    printBtn: 'প্রিন্ট করুন',
    copyBtn: 'লিংক কপি',
    copiedBtn: 'কপি হয়েছে',
    readFull: 'বিস্তারিত পড়ুন',
    summaryHeading: 'বিজ্ঞপ্তির মূল তথ্য',
    disclaimerLine:
      'গুরুত্বপূর্ণ নোট: যেকোনো চাকরিতে আবেদনের আগে সংশ্লিষ্ট প্রতিষ্ঠানের মূল ওয়েবসাইট ও অফিসিয়াল বিজ্ঞপ্তি থেকে শর্তাবলি ও সময়সীমা যাচাই করে নিন।',
    relatedHeading: 'আরও সাম্প্রতিক বিজ্ঞপ্তি',
    viewAllFeed: 'সব দেখুন',
    notFoundTitle: 'পৃষ্ঠাটি খুঁজে পাওয়া যায়নি',
    notFoundBody:
      'আপনি যে বিজ্ঞপ্তি বা পৃষ্ঠাটি খুঁজছেন তা সরানো হয়েছে অথবা লিংকটি সঠিক নয়।',
    errorTitle: 'সাময়িক সমস্যা হয়েছে',
    errorBody:
      'দুঃখিত, পৃষ্ঠাটি লোড করতে সমস্যা হচ্ছে। কিছুক্ষণ পর আবার চেষ্টা করুন।',
    loadingText: 'বিজ্ঞপ্তি লোড হচ্ছে…',
    footerDesc:
      'বাংলাদেশের সর্বশেষ সরকারি ও বেসরকারি চাকরির বিজ্ঞপ্তি, নোটিস ও পরীক্ষার সময়সূচি এক জায়গায় — পরিচ্ছন্ন ও নির্ভুল উপস্থাপনায়।',
    footerCategories: 'প্রধান বিভাগ',
    footerMore: 'আরও বিভাগ',
    footerDevTitle: 'নির্মাতা',
    footerDevRole: 'নকশা ও উন্নয়ন',
    footerCopyright: (y) => `© ${y} NatioNotice — সর্বস্বত্ব সংরক্ষিত`,
    navHome: 'হোম',
    navCircular: 'সার্কুলার',
    navNotice: 'নোটিস',
    navPrep: 'প্রস্তুতি',
    navSearch: 'খুঁজুন',
    skipToContent: 'মূল বিষয়বস্তুতে যান',
    toggleLangLabel: 'ভাষা পরিবর্তন করুন',
  },
  en: {
    siteName: 'NatioNotice',
    tagline: 'Government & private job circulars, notices, and exam schedules across Bangladesh',
    location: 'Dhaka, Bangladesh',
    editionLabel: 'National Job & Notice Bulletin',
    searchPlaceholder: 'Search role, organization, or sector… e.g. bank, teacher, police',
    searchBtn: 'Search',
    clearSearch: 'Clear',
    urgentNotice: 'Important Notice',
    totalVacancy: 'Open Vacancies',
    leadKicker: 'Lead Circular',
    searchBestMatch: 'Top Match',
    noticeBoardTitle: 'Quick Notice Board',
    highlightsTitle: 'Featured Circulars',
    allNoticesTitle: 'All Circulars & Notices',
    searchResultsTitle: (q) => `Search results for “${q}”`,
    feedHeading: (label) => `${label}`,
    filterAll: 'All',
    filterWithDeadline: 'With Deadline',
    deadlinePrefix: 'Deadline',
    examPrefix: 'Exam Date',
    publishedPrefix: 'Published',
    categoryPrefix: 'Category',
    noDeadlineNote: 'See inside notice',
    postCount: (n) => `${n} notices`,
    loadMore: 'Load more notices',
    emptyTitle: 'No notices available right now',
    emptySearchTitle: 'No matching notices found',
    emptyErrorBody:
      'Notice updates are temporarily delayed. Please refresh shortly or browse another category.',
    emptySearchBody:
      'Try a different keyword, organization name, or shorter search term.',
    backToFeed: 'Back to latest',
    retryBtn: 'Try again',
    printBtn: 'Print',
    copyBtn: 'Copy link',
    copiedBtn: 'Copied',
    readFull: 'Read notice',
    summaryHeading: 'Notice Summary',
    disclaimerLine:
      'Important: Always verify eligibility criteria, application fees, and deadlines directly from the hiring organization’s official website before applying.',
    relatedHeading: 'More Recent Notices',
    viewAllFeed: 'View all',
    notFoundTitle: 'Page not found',
    notFoundBody:
      'The notice or page you are looking for may have been moved or does not exist.',
    errorTitle: 'Something went wrong',
    errorBody:
      'Sorry, this page could not be loaded right now. Please try again shortly.',
    loadingText: 'Loading notices…',
    footerDesc:
      'Bangladesh’s latest government and private job circulars, official notices, and exam schedules — organized cleanly for fast reading.',
    footerCategories: 'Categories',
    footerMore: 'More Sectors',
    footerDevTitle: 'Developer',
    footerDevRole: 'Design & Engineering',
    footerCopyright: (y) => `© ${y} NatioNotice — All rights reserved`,
    navHome: 'Home',
    navCircular: 'Circulars',
    navNotice: 'Notices',
    navPrep: 'Prep',
    navSearch: 'Search',
    skipToContent: 'Skip to main content',
    toggleLangLabel: 'Switch language',
  },
};

export function getFeedLabel(key, lang = 'bn', fallbackLabel = '') {
  return FEED_LABELS[key]?.[lang] || fallbackLabel || key;
}

export function translateCategoryName(name, lang = 'bn') {
  if (!name) return '';
  if (lang === 'bn') return name;
  const match = Object.values(FEED_LABELS).find((entry) => entry.bn === name);
  return match ? match.en : name;
}
