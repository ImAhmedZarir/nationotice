import './globals.css';

export const metadata = {
  title: 'National Notice | চাকরির নোটিস, সার্কুলার ও নিউজ',
  description:
    'National Notice — বাংলাদেশের সর্বশেষ সরকারি ও বেসরকারি চাকরির নোটিস, জব সার্কুলার ও নিউজ, আবেদনের শেষ তারিখ ও পরীক্ষার তথ্যসহ।',
};

export default function RootLayout({ children }) {
  return (
    <html lang="bn">
      <body>{children}</body>
    </html>
  );
}
