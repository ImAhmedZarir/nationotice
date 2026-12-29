'use client';

import Link from 'next/link';
import { SiteTopBar, SiteFooter, BottomNav } from './components';
import { useLanguage } from './LanguageContext';

export default function NotFound() {
  const { t } = useLanguage();

  return (
    <>
      <SiteTopBar />
      <main className="wrap page-main" id="main-content">
        <div className="state-panel">
          <h3>{t.notFoundTitle}</h3>
          <p>{t.notFoundBody}</p>
          <div className="state-actions">
            <Link href="/" className="btn-primary">
              {t.backToFeed}
            </Link>
          </div>
        </div>
      </main>
      <SiteFooter />
      <BottomNav />
    </>
  );
}
