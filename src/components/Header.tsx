'use client';

type HeaderProps = {
  catalogOpen: boolean;
  onToggleCatalog: () => void;
};

export function Header({ catalogOpen, onToggleCatalog }: HeaderProps) {
  return (
    <header className="app-header">
      <div className="header-content">
        <div className="header-left">
          <h1 className="main-title">astromap</h1>
          <p className="subtitle">
            by{' '}
            <a href="https://asyntes.com" target="_blank" rel="noopener noreferrer">
              asyntes
            </a>
          </p>
        </div>
        <div className="header-right">
          <button
            type="button"
            className={`text-link${catalogOpen ? ' is-active' : ''}`}
            aria-expanded={catalogOpen}
            onClick={onToggleCatalog}
          >
            Objects
          </button>
          <a className="text-link site-link" href="https://asyntes.com" target="_blank" rel="noopener noreferrer">
            Site
          </a>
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
          <a
            className="icon-link"
            href="https://x.com/asyntes"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="asyntes on X"
            title="asyntes on X"
          >
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path
                fill="currentColor"
                d="M14.7 3h2.8l-6.1 7 7.2 11h-5.6l-4.4-6.6L6.2 21H3.4l6.5-7.5L3 3h5.7l4 6.1L14.7 3Zm-1 16.2h1.6L7.4 4.7H5.7l8 14.5Z"
              />
            </svg>
          </a>
        </div>
      </div>
    </header>
  );
}
