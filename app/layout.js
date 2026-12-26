export const metadata = {
  title: 'চাকরির নোটিস ও নিউজ',
  description: 'বাংলাদেশের চাকরির নোটিস, সার্কুলার ও নিউজ এগ্রিগেটর',
};

export default function RootLayout({ children }) {
  return (
    <html lang="bn">
      <body>{children}</body>
    </html>
  );
}
