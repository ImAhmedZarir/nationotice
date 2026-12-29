'use client';

import Link from 'next/link';
import { SiteTopBar, SiteFooter, BottomNav } from './components';
import { useLanguage } from './LanguageContext';

export default function GlobalError({ reset }) {
  const { t } = useLanguage();

  return (
    <>
      <SiteTopBar />
      <main className="wrap page-main" id="main-content">
        <div className="state-panel">
          <h3>{t.errorTitle}</h3>
          <p>{t.errorBody}</p>
          <div className="state-actions">
            <button type="button" className="btn-primary" onClick={() => reset()}>
              {t.retryBtn}
            </button>
            <Link href="/" className="btn-secondary">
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
