'use client';

import Link from 'next/link';
import { privacyContent, type PrivacyCopy } from '@/src/content/privacy';
import { L, useI18n } from '@/src/lib/i18n';

const LINK_PATTERN = /(https?:\/\/[^\s)]+|www\.garanteprivacy\.it|asyntes\.com)/g;

function LinkedText({ text }: { text: string }) {
  const parts = text.split(LINK_PATTERN);

  return (
    <>
      {parts.map((part, index) => {
        if (part.startsWith('http://') || part.startsWith('https://')) {
          return (
            <a key={`${part}-${index}`} href={part} target="_blank" rel="noopener noreferrer">
              {part}
            </a>
          );
        }
        if (part === 'www.garanteprivacy.it') {
          return (
            <a
              key={`${part}-${index}`}
              href="https://www.garanteprivacy.it"
              target="_blank"
              rel="noopener noreferrer"
            >
              {part}
            </a>
          );
        }
        if (part === 'asyntes.com') {
          return (
            <a key={`${part}-${index}`} href="https://asyntes.com" target="_blank" rel="noopener noreferrer">
              {part}
            </a>
          );
        }
        return <span key={`${part}-${index}`}>{part}</span>;
      })}
    </>
  );
}

function PrivacyBody({ copy }: { copy: PrivacyCopy }) {
  return (
    <>
      <h1 className="privacy-title">{copy.title}</h1>
      <p className="privacy-updated">{copy.updated}</p>
      <p className="privacy-intro">
        <LinkedText text={copy.intro} />
      </p>

      {copy.sections.map((section) => (
        <section key={section.title} className="privacy-section">
          <h2>{section.title}</h2>
          {section.paragraphs?.map((paragraph) => (
            <p key={paragraph}>
              <LinkedText text={paragraph} />
            </p>
          ))}
          {section.items && section.items.length > 0 && (
            <ul>
              {section.items.map((item) => (
                <li key={item}>
                  <LinkedText text={item} />
                </li>
              ))}
            </ul>
          )}
          {section.closing?.map((paragraph) => (
            <p key={paragraph} className="privacy-closing">
              <LinkedText text={paragraph} />
            </p>
          ))}
        </section>
      ))}
    </>
  );
}

export function PrivacyNotice() {
  const { locale, setLocale, t } = useI18n();

  return (
    <main className="privacy-page">
      <div className="privacy-shell">
        <div className="privacy-toolbar">
          <Link href="/" className="privacy-back">
            <L en={privacyContent.en.back} it={privacyContent.it.back} />
          </Link>
          <div className="privacy-lang" role="group" aria-label={t.language}>
            <button
              type="button"
              className="privacy-lang-btn"
              data-locale="it"
              aria-pressed={locale === 'it'}
              onClick={() => setLocale('it')}
            >
              IT
            </button>
            <span className="privacy-lang-sep" aria-hidden="true">
              /
            </span>
            <button
              type="button"
              className="privacy-lang-btn"
              data-locale="en"
              aria-pressed={locale === 'en'}
              onClick={() => setLocale('en')}
            >
              EN
            </button>
          </div>
        </div>

        <div className="loc loc-en" lang="en">
          <PrivacyBody copy={privacyContent.en} />
        </div>
        <div className="loc loc-it" lang="it">
          <PrivacyBody copy={privacyContent.it} />
        </div>
      </div>
    </main>
  );
}
