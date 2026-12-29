import { Hind_Siliguri, Noto_Serif_Bengali } from 'next/font/google';
import './globals.css';
import { LanguageProvider } from './LanguageContext';
import { buildWebsiteJsonLd, getSiteUrl, safeJsonLd } from '@/lib/seo';

const hindSiliguri = Hind_Siliguri({
  subsets: ['bengali', 'latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-body',
  display: 'swap',
});

const notoSerifBengali = Noto_Serif_Bengali({
  subsets: ['bengali', 'latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-display',
  display: 'swap',
});

const siteUrl = getSiteUrl();
const defaultTitle = 'NatioNotice – চাকরির বিজ্ঞপ্তি, নোটিস ও শেষ তারিখ';
const defaultDescription =
  'বাংলাদেশের সর্বশেষ সরকারি ও বেসরকারি চাকরির বিজ্ঞপ্তি, ব্যাংক, শিক্ষক ও এনজিও সার্কুলার, আবেদনের শেষ তারিখ এবং পরীক্ষার সময়সূচি এক সাথে পড়ুন NatioNotice-এ।';

export const viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#0b4f3a',
};

export const metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: defaultTitle,
    template: '%s | NatioNotice',
  },
  description: defaultDescription,
  keywords: [
    'NatioNotice',
    'BD job circular',
    'চাকরির বিজ্ঞপ্তি',
    'সরকারি চাকরির খবর',
    'ব্যাংক জব সার্কুলার',
    'চাকরির নোটিস',
    'আজকের চাকরির খবর',
    'Bangladesh job notice',
    'govt job circular Bangladesh',
    'exam notice BD',
  ],
  authors: [{ name: 'Ahmed Ishtiaque Zarir', url: 'https://ahmedzarir.dev' }],
  creator: 'Ahmed Ishtiaque Zarir',
  publisher: 'NatioNotice',
  alternates: {
    canonical: '/',
  },
  openGraph: {
    type: 'website',
    locale: 'bn_BD',
    alternateLocale: ['en_US'],
    url: siteUrl,
    siteName: 'NatioNotice',
    title: defaultTitle,
    description: defaultDescription,
  },
  twitter: {
    card: 'summary_large_image',
    title: defaultTitle,
    description: defaultDescription,
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
  ...(process.env.GOOGLE_SITE_VERIFICATION
    ? {
        verification: {
          google: process.env.GOOGLE_SITE_VERIFICATION,
        },
      }
    : {}),
};

export default function RootLayout({ children }) {
  const jsonLd = buildWebsiteJsonLd();

  return (
    <html
      lang="bn"
      className={`${hindSiliguri.variable} ${notoSerifBengali.variable}`}
      suppressHydrationWarning
    >
      <body>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: safeJsonLd(jsonLd) }}
        />
        <LanguageProvider>{children}</LanguageProvider>
      </body>
    </html>
  );
}
