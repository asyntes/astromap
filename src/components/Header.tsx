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
