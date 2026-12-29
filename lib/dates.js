const BN_DIGITS = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'];

export function toBnDigits(value) {
  return String(value ?? '').replace(/\d/g, (d) => BN_DIGITS[Number(d)]);
}

export function toEnDigits(value) {
  return String(value ?? '').replace(/[০-৯]/g, (d) =>
    String(BN_DIGITS.indexOf(d))
  );
}

const MONTH_MAP = {
  // English full & short
  january: 0, jan: 0,
  february: 1, feb: 1,
  march: 2, mar: 2,
  april: 3, apr: 3,
  may: 4,
  june: 5, jun: 5,
  july: 6, jul: 6,
  august: 7, aug: 7,
  september: 8, sep: 8, sept: 8,
  october: 9, oct: 9,
  november: 10, nov: 10,
  december: 11, dec: 11,
  // Bangla common spellings
  জানুয়ারি: 0, জানুয়ারি: 0, জানুয়ারী: 0, জানুয়ারী: 0,
  ফেব্রুয়ারি: 1, ফেব্রুয়ারি: 1, ফেব্রুয়ারী: 1, ফেব্রুয়ারী: 1,
  মার্চ: 2,
  এপ্রিল: 3,
  মে: 4,
  জুন: 5,
  জুলাই: 6,
  আগস্ট: 7, আগষ্ট: 7,
  সেপ্টেম্বর: 8,
  অক্টোবর: 9,
  নভেম্বর: 10,
  ডিসেম্বর: 11,
};

const MONTH_NAMES_RE = Object.keys(MONTH_MAP)
  .sort((a, b) => b.length - a.length)
  .join('|');

function validDate(year, month, day) {
  if (year < 2000 || year > 2100) return null;
  if (month < 0 || month > 11) return null;
  if (day < 1 || day > 31) return null;
  const d = new Date(Date.UTC(year, month, day));
  if (
    d.getUTCFullYear() !== year ||
    d.getUTCMonth() !== month ||
    d.getUTCDate() !== day
  ) {
    return null;
  }
  return `${String(year).padStart(4, '0')}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
}

export function parseDateCandidate(raw) {
  if (!raw) return null;
  const text = toEnDigits(String(raw)).trim();

  // ISO YYYY-MM-DD
  let m = text.match(/\b(20\d{2})[-/.](\d{1,2})[-/.](\d{1,2})\b/);
  if (m) {
    const out = validDate(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
    if (out) return out;
  }

  // DD/MM/YYYY or DD-MM-YYYY or DD.MM.YYYY
  m = text.match(/\b(\d{1,2})[-/.](\d{1,2})[-/.](20\d{2})\b/);
  if (m) {
    const out = validDate(Number(m[3]), Number(m[2]) - 1, Number(m[1]));
    if (out) return out;
  }

  // DD Month YYYY (Bangla or English)
  const dmRe = new RegExp(
    `(\\d{1,2})\\s*(?:st|nd|rd|th)?\\s+(${MONTH_NAMES_RE})[,.]?\\s+(20\\d{2})`,
    'i'
  );
  m = text.match(dmRe);
  if (m) {
    const month = MONTH_MAP[m[2].toLowerCase()] ?? MONTH_MAP[m[2]];
    if (month !== undefined) {
      const out = validDate(Number(m[3]), month, Number(m[1]));
      if (out) return out;
    }
  }

  // Month DD, YYYY (English)
  const mdRe = new RegExp(
    `(${MONTH_NAMES_RE})\\s+(\\d{1,2})(?:st|nd|rd|th)?,?\\s+(20\\d{2})`,
    'i'
  );
  m = text.match(mdRe);
  if (m) {
    const month = MONTH_MAP[m[1].toLowerCase()] ?? MONTH_MAP[m[1]];
    if (month !== undefined) {
      const out = validDate(Number(m[3]), month, Number(m[2]));
      if (out) return out;
    }
  }

  return null;
}

const DEADLINE_KEY_RE =
  /(?:আবেদনের\s*শেষ\s*তারিখ|আবেদন\s*শেষের\s*তারিখ|আবেদন\s*জমা\s*দেওয়ার\s*শেষ\s*তারিখ|আবেদন\s*জমা\s*দেওয়ার\s*শেষ\s*তারিখ|জমা\s*দেওয়ার\s*শেষ\s*তারিখ|জমা\s*দেওয়ার\s*শেষ\s*তারিখ|আবেদনের\s*শেষ\s*সময়|আবেদনের\s*শেষ\s*সময়|শেষ\s*তারিখ|আবেদন\s*শেষ|সময়সীমা|সময়সীমা|last\s*date(?:\s*of\s*application)?|application\s*deadline|deadline|closing\s*date|apply\s*before|application\s*ends)/gi;

const EXAM_KEY_RE =
  /(?:পরীক্ষার\s*তারিখ|লিখিত\s*পরীক্ষার\s*তারিখ|প্রিলিমিনারি\s*পরীক্ষার\s*তারিখ|মৌখিক\s*পরীক্ষার\s*তারিখ|পরীক্ষা\s*অনুষ্ঠিত|exam\s*date|written\s*exam\s*date|test\s*date)/gi;

export function extractDateByKeywords(text, keywordRegex) {
  if (!text) return null;
  const plain = String(text).replace(/\s+/g, ' ');
  keywordRegex.lastIndex = 0;
  let match;
  while ((match = keywordRegex.exec(plain)) !== null) {
    const slice = plain.slice(match.index + match[0].length, match.index + match[0].length + 110);
    const parsed = parseDateCandidate(slice);
    if (parsed) return parsed;
  }
  return null;
}

export function extractDeadlineFromText(text) {
  return extractDateByKeywords(text, DEADLINE_KEY_RE);
}

export function extractExamDateFromText(text) {
  return extractDateByKeywords(text, EXAM_KEY_RE);
}

export function formatDateLocalized(value, lang = 'bn', opts = {}) {
  if (!value) return '';
  const str = String(value).trim();
  let d;
  if (/^\d{4}-\d{2}-\d{2}$/.test(str)) {
    const [y, m, day] = str.split('-').map(Number);
    d = new Date(Date.UTC(y, m - 1, day, 12, 0, 0));
  } else {
    d = new Date(str);
  }
  if (Number.isNaN(d.getTime())) {
    return lang === 'bn' ? toBnDigits(str) : toEnDigits(str);
  }
  const formatted = d.toLocaleDateString(lang === 'bn' ? 'bn-BD' : 'en-GB', {
    day: 'numeric',
    month: opts.short ? 'short' : 'long',
    year: 'numeric',
    ...(opts.weekday ? { weekday: 'long' } : {}),
  });
  return lang === 'bn' ? formatted : formatted;
}

export function formatNumberLocalized(value, lang = 'bn') {
  if (value === null || value === undefined || value === '') return '';
  const num = Number(value);
  if (Number.isNaN(num)) return String(value);
  return num.toLocaleString(lang === 'bn' ? 'bn-BD' : 'en-US');
}

export function getDeadlineInfo(deadlineDate, lang = 'bn') {
  if (!deadlineDate) {
    return {
      hasDate: false,
      formatted: '',
      daysLeft: null,
      status: 'unknown',
      label: lang === 'bn' ? 'বিস্তারিত ভেতরে' : 'See inside notice',
      shortLabel: lang === 'bn' ? 'তারিখ দেখুন' : 'View date',
    };
  }

  let target;
  const raw = String(deadlineDate).trim();
  if (/^\d{4}-\d{2}-\d{2}$/.test(raw)) {
    const [y, m, day] = raw.split('-').map(Number);
    target = new Date(Date.UTC(y, m - 1, day));
  } else {
    const parsed = parseDateCandidate(raw);
    if (parsed) {
      const [y, m, day] = parsed.split('-').map(Number);
      target = new Date(Date.UTC(y, m - 1, day));
    } else {
      const fallback = new Date(raw);
      if (Number.isNaN(fallback.getTime())) {
        return {
          hasDate: true,
          formatted: lang === 'bn' ? toBnDigits(raw) : toEnDigits(raw),
          daysLeft: null,
          status: 'open',
          label: lang === 'bn' ? toBnDigits(raw) : toEnDigits(raw),
          shortLabel: lang === 'bn' ? toBnDigits(raw) : toEnDigits(raw),
        };
      }
      target = new Date(
        Date.UTC(fallback.getFullYear(), fallback.getMonth(), fallback.getDate())
      );
    }
  }

  const now = new Date();
  const todayUtc = Date.UTC(
    now.getUTCFullYear(),
    now.getUTCMonth(),
    now.getUTCDate()
  );
  const diffDays = Math.round((target.getTime() - todayUtc) / 86400000);
  const formatted = formatDateLocalized(raw, lang, { short: false });

  if (diffDays < 0) {
    return {
      hasDate: true,
      formatted,
      daysLeft: diffDays,
      status: 'expired',
      label: lang === 'bn' ? 'সময়সীমা শেষ' : 'Deadline passed',
      shortLabel: lang === 'bn' ? 'শেষ' : 'Closed',
    };
  }
  if (diffDays === 0) {
    return {
      hasDate: true,
      formatted,
      daysLeft: 0,
      status: 'urgent',
      label: lang === 'bn' ? 'আজই শেষ দিন' : 'Ends today',
      shortLabel: lang === 'bn' ? 'আজ শেষ' : 'Today',
    };
  }
  if (diffDays <= 3) {
    const n = lang === 'bn' ? toBnDigits(diffDays) : String(diffDays);
    return {
      hasDate: true,
      formatted,
      daysLeft: diffDays,
      status: 'urgent',
      label: lang === 'bn' ? `আর ${n} দিন বাকি` : `${n}d remaining`,
      shortLabel: lang === 'bn' ? `${n} দিন বাকি` : `${n}d left`,
    };
  }
  if (diffDays <= 7) {
    const n = lang === 'bn' ? toBnDigits(diffDays) : String(diffDays);
    return {
      hasDate: true,
      formatted,
      daysLeft: diffDays,
      status: 'soon',
      label: lang === 'bn' ? `আর ${n} দিন বাকি` : `${n} days left`,
      shortLabel: lang === 'bn' ? `${n} দিন বাকি` : `${n}d left`,
    };
  }
  const n = lang === 'bn' ? toBnDigits(diffDays) : String(diffDays);
  return {
    hasDate: true,
    formatted,
    daysLeft: diffDays,
    status: 'open',
    label: lang === 'bn' ? `আর ${n} দিন বাকি` : `${n} days left`,
    shortLabel: lang === 'bn' ? `${n} দিন বাকি` : `${n}d left`,
  };
}
