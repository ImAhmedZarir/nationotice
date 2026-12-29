import { Hind_Siliguri, Noto_Serif_Bengali } from 'next/font/google';
import './globals.css';
import { LanguageProvider } from './LanguageContext';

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

export const metadata = {
  title: 'NatioNotice | চাকরির বিজ্ঞপ্তি, নোটিস ও সময়সূচি',
  description:
    'NatioNotice — বাংলাদেশের সর্বশেষ সরকারি ও বেসরকারি চাকরির বিজ্ঞপ্তি, নোটিস, আবেদনের শেষ তারিখ ও পরীক্ষার সময়সূচি।',
};

export default function RootLayout({ children }) {
  return (
    <html
      lang="bn"
      className={`${hindSiliguri.variable} ${notoSerifBengali.variable}`}
      suppressHydrationWarning
    >
      <body>
        <LanguageProvider>{children}</LanguageProvider>
      </body>
    </html>
  );
}
