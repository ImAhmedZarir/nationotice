export default function manifest() {
  return {
    name: 'NatioNotice — চাকরির বিজ্ঞপ্তি, নোটিস ও সময়সূচি',
    short_name: 'NatioNotice',
    description:
      'বাংলাদেশের সরকারি ও বেসরকারি চাকরির বিজ্ঞপ্তি, নোটিস, আবেদনের শেষ তারিখ ও পরীক্ষার সময়সূচি।',
    start_url: '/',
    display: 'standalone',
    background_color: '#f6f5f0',
    theme_color: '#0b4f3a',
    lang: 'bn',
    icons: [
      {
        src: '/icon.svg',
        sizes: 'any',
        type: 'image/svg+xml',
      },
    ],
  };
}
