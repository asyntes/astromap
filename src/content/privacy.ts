export type PrivacyLocale = 'it' | 'en';

export type PrivacySection = {
  title: string;
  paragraphs?: string[];
  items?: string[];
  closing?: string[];
};

export type PrivacyCopy = {
  title: string;
  updated: string;
  back: string;
  intro: string;
  sections: PrivacySection[];
};

export const privacyContent: Record<PrivacyLocale, PrivacyCopy> = {
  it: {
    title: 'Informativa sulla privacy',
    updated: 'Ultimo aggiornamento: 15 dicembre 2026',
    back: 'Torna alla mappa',
    intro:
      'astromap (https://astromap.asyntes.com) è una mappa 3D degli oggetti del cielo profondo e del Sole fotografati da Antonio Santese (Asyntes) dal giardino di casa, nel Sud Italia, con uno ZWO Seestar S50 Pro. Questa informativa, ai sensi degli articoli 13 e 14 del Regolamento (UE) 2016/679 (“GDPR”), descrive quali dati personali possono essere trattati quando si visita il sito e con quali modalità. Il sito non richiede registrazione, non dispone di account utente, non include moduli di contatto e non effettua profilazione commerciale.',
    sections: [
      {
        title: 'Titolare del trattamento',
        paragraphs: [
          'Il titolare del trattamento è Antonio Santese, che opera con il nome Asyntes, con sede in Italia.',
          'Sito del titolare: https://asyntes.com',
          'Repository del progetto: https://github.com/asyntes/astromap',
          'Per domande su questa informativa o per esercitare i diritti previsti dal GDPR è possibile contattare il titolare tramite il sito asyntes.com oppure aprendo una segnalazione sul repository GitHub del progetto.',
        ],
      },
      {
        title: 'Quali dati sono trattati',
        paragraphs: [
          'astromap non raccoglie anagrafiche, indirizzi e-mail, credenziali, pagamenti né la posizione GPS del dispositivo.',
          'Il catalogo degli oggetti, le fotografie e i caratteri tipografici sono file statici ospitati sullo stesso sito. Il browser non contatta altri servizi per caricare la mappa, i font o le immagini.',
          'Possono essere trattati, in modo automatico e nei limiti di quanto necessario al funzionamento del servizio:',
        ],
        items: [
          'dati tecnici di navigazione (indirizzo IP, user agent, data e ora della richiesta, URL richiesto, codice di risposta), registrati dal fornitore di hosting per erogare, proteggere e diagnosticare il sito.',
        ],
        closing: [
          'Il sito non usa strumenti di analisi del traffico, non scrive dati in localStorage o sessionStorage e non imposta cookie di prima parte.',
        ],
      },
      {
        title: 'Finalità e base giuridica',
        paragraphs: ['I dati indicati sopra sono trattati esclusivamente per:'],
        items: [
          'erogare la mappa 3D richiesta dall’utente (art. 6, par. 1, lett. b) GDPR e, in subordine, art. 6, par. 1, lett. f) GDPR);',
          'garantire sicurezza, stabilità e diagnosi tecniche del sito (art. 6, par. 1, lett. f) GDPR — legittimo interesse del titolare).',
        ],
        closing: [
          'Non vengono svolte attività di marketing, profilazione, osservazione del comportamento dell’utente o vendita di dati a terzi.',
        ],
      },
      {
        title: 'Destinatari',
        paragraphs: ['Oltre al titolare, possono trattare dati tecnici:'],
        items: [
          'Vercel Inc., fornitore di hosting e rete di distribuzione dei contenuti del sito, in qualità di responsabile del trattamento.',
        ],
        closing: [
          'I link verso asyntes.com e GitHub sono normali collegamenti: il browser contatta quei siti solo se si sceglie di aprirli. I dati non sono oggetto di diffusione e non sono comunicati a terzi per finalità commerciali.',
        ],
      },
      {
        title: 'Trasferimenti extra-UE',
        paragraphs: [
          'Vercel può trattare dati tecnici negli Stati Uniti o in altri Paesi extra SEE.',
          'Il trasferimento avviene sulla base delle Clausole Contrattuali Standard e delle misure descritte nella relativa documentazione privacy.',
          'Informativa privacy di Vercel: https://vercel.com/legal/privacy-policy',
        ],
      },
      {
        title: 'Conservazione',
        paragraphs: [
          'Il sito non memorizza dati personali in database propri, né in cookie o archivi locali dell’applicazione.',
          'I log tecnici sono conservati dal fornitore di hosting per il tempo strettamente necessario alle finalità di sicurezza e operatività, secondo le rispettive politiche.',
        ],
      },
      {
        title: 'Cookie e tracciamento',
        paragraphs: [
          'astromap non utilizza cookie di profilazione, cookie analitici di prima parte, pixel pubblicitari, fingerprinting o altri strumenti di tracciamento del comportamento.',
          'Non è presente un banner cookie perché il sito non installa cookie che richiedono il consenso ai sensi della normativa ePrivacy.',
          'Eventuali cookie strettamente tecnici eventualmente impostati dall’infrastruttura di hosting sono limitati al funzionamento della rete di distribuzione dei contenuti.',
        ],
      },
      {
        title: 'Diritti dell’interessato',
        paragraphs: [
          'L’interessato può esercitare, nei limiti previsti dalla legge, i diritti di cui agli articoli 15-22 del GDPR: accesso, rettifica, cancellazione, limitazione, opposizione, portabilità, nonché revoca del consenso ove il trattamento si basi sul consenso. Nel caso di astromap il trattamento non si basa sul consenso.',
          'È inoltre possibile proporre reclamo al Garante per la protezione dei dati personali (www.garanteprivacy.it).',
        ],
      },
      {
        title: 'Minori',
        paragraphs: [
          'Il sito non è destinato alla raccolta di dati di minori e non richiede informazioni identificative. I contenuti sono una visualizzazione di fotografie e di dati astronomici pubblicati dal titolare.',
        ],
      },
      {
        title: 'Aggiornamenti',
        paragraphs: [
          'Questa informativa può essere aggiornata in caso di modifiche al sito, ai servizi utilizzati o alla normativa applicabile. La data di ultimo aggiornamento è indicata in cima alla pagina. Si invita a consultare periodicamente questa pagina.',
        ],
      },
    ],
  },
  en: {
    title: 'Privacy notice',
    updated: 'Last updated: 15 December 2026',
    back: 'Back to the map',
    intro:
      'astromap (https://astromap.asyntes.com) is a 3D map of the deep-sky objects and the Sun photographed by Antonio Santese (Asyntes) from his backyard in southern Italy with a ZWO Seestar S50 Pro. This notice, pursuant to Articles 13 and 14 of Regulation (EU) 2016/679 (“GDPR”), explains which personal data may be processed when you visit the site and how that processing takes place. The site does not require registration, has no user accounts, includes no contact forms, and does not carry out commercial profiling.',
    sections: [
      {
        title: 'Data controller',
        paragraphs: [
          'The data controller is Antonio Santese, operating as Asyntes, based in Italy.',
          'Controller website: https://asyntes.com',
          'Project repository: https://github.com/asyntes/astromap',
          'For questions about this notice or to exercise GDPR rights, you can contact the controller via asyntes.com or by opening an issue on the project’s GitHub repository.',
        ],
      },
      {
        title: 'What data is processed',
        paragraphs: [
          'astromap does not collect identity details, email addresses, credentials, payments, or the device’s GPS location.',
          'The object catalogue, the photographs and the typefaces are static files hosted on this same site. The browser does not contact other services to load the map, the fonts or the images.',
          'The following may be processed automatically, and only as needed to operate the service:',
        ],
        items: [
          'technical browsing data (IP address, user agent, date and time of the request, requested URL, response code), recorded by the hosting provider to deliver, protect, and diagnose the site.',
        ],
        closing: [
          'The site does not use traffic-analytics tools, does not write data to localStorage or sessionStorage, and does not set first-party cookies.',
        ],
      },
      {
        title: 'Purposes and legal bases',
        paragraphs: ['The data described above is processed only to:'],
        items: [
          'provide the 3D map you request (GDPR Art. 6(1)(b) and, subsidiarily, Art. 6(1)(f));',
          'keep the site secure, stable, and diagnosable (GDPR Art. 6(1)(f) — legitimate interest of the controller).',
        ],
        closing: [
          'There is no marketing, profiling, behavioural observation, or sale of data to third parties.',
        ],
      },
      {
        title: 'Recipients',
        paragraphs: ['In addition to the controller, technical data may be processed by:'],
        items: [
          'Vercel Inc., the site’s hosting and content-delivery provider, acting as a processor.',
        ],
        closing: [
          'Links to asyntes.com and GitHub are ordinary links: the browser contacts those sites only if you choose to open them. Data is not disclosed to the public and is not shared with third parties for commercial purposes.',
        ],
      },
      {
        title: 'Transfers outside the EU',
        paragraphs: [
          'Vercel may process technical data in the United States or other countries outside the EEA.',
          'The transfer relies on Standard Contractual Clauses and the safeguards described in Vercel’s privacy documentation.',
          'Vercel privacy policy: https://vercel.com/legal/privacy-policy',
        ],
      },
      {
        title: 'Retention',
        paragraphs: [
          'The site does not store personal data in its own databases, cookies, or application-level local storage.',
          'Technical logs are retained by the hosting provider for no longer than needed for security and operations, according to that provider’s policies.',
        ],
      },
      {
        title: 'Cookies and tracking',
        paragraphs: [
          'astromap does not use profiling cookies, first-party analytics cookies, advertising pixels, fingerprinting, or other behavioural tracking tools.',
          'There is no cookie banner because the site does not set cookies that require consent under ePrivacy rules.',
          'Any strictly technical cookies that the hosting infrastructure may set are limited to operating the content-delivery network.',
        ],
      },
      {
        title: 'Your rights',
        paragraphs: [
          'You may exercise, within the limits of the law, the rights in GDPR Articles 15–22: access, rectification, erasure, restriction, objection, portability, and withdrawal of consent where processing is based on consent. astromap’s processing is not based on consent.',
          'You may also lodge a complaint with the Italian Data Protection Authority (www.garanteprivacy.it).',
        ],
      },
      {
        title: 'Children',
        paragraphs: [
          'The site is not intended to collect children’s data and does not ask for identifying information. Its content is a visualisation of photographs and astronomical data published by the controller.',
        ],
      },
      {
        title: 'Updates',
        paragraphs: [
          'This notice may be updated if the site, the services it uses, or applicable law change. The last-updated date is shown at the top of this page. Please review this page periodically.',
        ],
      },
    ],
  },
};
