'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

type HeaderProps = {
  catalogOpen?: boolean;
  onToggleCatalog?: () => void;
  variant?: 'overlay' | 'solid';
};

export function Header({ catalogOpen = false, onToggleCatalog, variant = 'overlay' }: HeaderProps) {
  const pathname = usePathname();
  const onPrivacy = pathname === '/privacy';

  return (
    <header className={`app-header${variant === 'solid' ? ' app-header-solid' : ''}`}>
      <div className="header-content">
        <div className="header-left">
          <Link href="/" className="title-link">
            <h1 className="main-title">astromap</h1>
          </Link>
          <p className="subtitle">
            by{' '}
            <a href="https://asyntes.com" target="_blank" rel="noopener noreferrer">
              Asyntes
            </a>
          </p>
        </div>
        <div className="header-right">
          {onToggleCatalog && (
            <button
              type="button"
              className={`text-link objects-header-toggle${catalogOpen ? ' is-active' : ''}`}
              aria-expanded={catalogOpen}
              onClick={onToggleCatalog}
            >
              Objects
            </button>
          )}
          <Link
            href="/privacy"
            className={`text-link${onPrivacy ? ' is-active' : ''}`}
            aria-current={onPrivacy ? 'page' : undefined}
          >
            Privacy
          </Link>
          <a
            className="icon-link"
            href="https://github.com/asyntes/astromap"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Source on GitHub"
            title="Source on GitHub"
          >
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path
                fill="currentColor"
                d="M12 0C5.37 0 0 5.37 0 12c0 5.3 3.44 9.8 8.21 11.39.6.11.82-.26.82-.58v-2.03c-3.34.73-4.04-1.61-4.04-1.61-.55-1.39-1.33-1.76-1.33-1.76-1.09-.74.08-.73.08-.73 1.2.08 1.84 1.24 1.84 1.24 1.07 1.83 2.81 1.3 3.49 1 .11-.78.42-1.3.76-1.6-2.67-.3-5.47-1.33-5.47-5.93 0-1.31.47-2.38 1.24-3.22-.13-.3-.54-1.52.12-3.18 0 0 1.01-.32 3.3 1.23a11.5 11.5 0 0 1 6.01 0c2.29-1.55 3.3-1.23 3.3-1.23.66 1.66.25 2.88.12 3.18.77.84 1.23 1.91 1.23 3.22 0 4.61-2.81 5.62-5.49 5.92.43.37.81 1.1.81 2.22v3.29c0 .32.22.7.82.58A12 12 0 0 0 24 12c0-6.63-5.37-12-12-12Z"
              />
            </svg>
          </a>
        </div>
      </div>
    </header>
  );
}
