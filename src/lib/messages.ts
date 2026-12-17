import type { Locale } from './locale';

export type Copy = {
  metaDescription: string;
  metaPrivacy: string;
  skip: string;
  objects: string;
  searchObjects: string;
  closeObjectList: string;
  noObjectsMatch: string;
  overview: string;
  starfield: string;
  catalogHint: string;
  aboutThisMap: string;
  footerCredit: string;
  sourceOnGitHub: string;
  closeDetails: string;
  closePanel: string;
  close: string;
  back: string;
  viewFullSize: string;
  viewFullSizeTouch: string;
  noPhotograph: string;
  type: string;
  constellation: string;
  distance: string;
  lightTravelEra: string;
  captured: string;
  totalIntegration: string;
  subExposure: string;
  filter: string;
  filterOn: string;
  filterOff: string;
  filterSolar: string;
  notRecorded: string;
  notApplicable: string;
  apparentPosition: string;
  earth: string;
  northCelestialPole: string;
  language: string;
  srIntro: string;
  photoAlt: string;
  photoAltWithCaption: string;
};

export const messages: Record<Locale, Copy> = {
  en: {
    metaDescription:
      'A 3D map of the deep-sky and solar-system objects Antonio Santese photographed from his backyard in southern Italy with a ZWO Seestar S50 Pro. Distances are on a logarithmic scale.',
    metaPrivacy: 'Privacy notice for astromap by Asyntes.',
    skip: 'Skip',
    objects: 'Objects',
    searchObjects: 'Search objects',
    closeObjectList: 'Close object list',
    noObjectsMatch: 'No objects match.',
    overview: 'Overview',
    starfield: 'Starfield',
    catalogHint: 'Drag to orbit. Scroll or pinch to zoom. Two fingers to pan.',
    aboutThisMap: 'About this map',
    footerCredit:
      'Photographed from my backyard in southern Italy with a ZWO Seestar S50 Pro. Distances use a logarithmic scale.',
    sourceOnGitHub: 'Source on GitHub',
    closeDetails: 'Close details',
    closePanel: 'Close panel',
    close: 'Close',
    back: 'Back',
    viewFullSize: 'Click to view full size',
    viewFullSizeTouch: 'Tap to enlarge',
    noPhotograph: 'No photograph attached.',
    type: 'Type',
    constellation: 'Constellation',
    distance: 'Distance',
    lightTravelEra: 'Light-travel era',
    captured: 'Captured',
    totalIntegration: 'Total integration',
    subExposure: 'Sub exposure',
    filter: 'Filter',
    filterOn: 'Light-pollution (LP) filter',
    filterOff: 'None',
    filterSolar: 'Solar filter',
    notRecorded: 'Not recorded',
    notApplicable: 'Not applicable',
    apparentPosition: 'apparent position when the photo was taken',
    earth: 'Earth',
    northCelestialPole: 'North celestial pole',
    language: 'Language',
    srIntro:
      'astromap by Asyntes. A three-dimensional map of deep-sky and solar-system objects photographed with a ZWO Seestar S50 Pro. Each object sits at its real right ascension, declination and distance. The radial scale is logarithmic. Drag to orbit, scroll or pinch to zoom, and use two fingers to pan.',
    photoAlt: '{name}, photographed with a ZWO Seestar S50 Pro',
    photoAltWithCaption: '{name}, {caption}, photographed with a ZWO Seestar S50 Pro',
  },
  it: {
    metaDescription:
      'Una mappa 3D degli oggetti del cielo profondo e del sistema solare che Antonio Santese ha fotografato dal suo giardino nel Sud Italia con uno ZWO Seestar S50 Pro. Le distanze sono su scala logaritmica.',
    metaPrivacy: 'Informativa privacy di astromap by Asyntes.',
    skip: 'Salta',
    objects: 'Oggetti',
    searchObjects: 'Cerca oggetti',
    closeObjectList: "Chiudi l'elenco degli oggetti",
    noObjectsMatch: 'Nessun oggetto corrisponde.',
    overview: 'Panoramica',
    starfield: 'Campo stellare',
    catalogHint: 'Trascina per orbitare. Scorri o pizzica per lo zoom. Due dita per spostare.',
    aboutThisMap: 'Informazioni su questa mappa',
    footerCredit:
      'Fotografato dal mio giardino nel Sud Italia con uno ZWO Seestar S50 Pro. Le distanze usano una scala logaritmica.',
    sourceOnGitHub: 'Codice sorgente su GitHub',
    closeDetails: 'Chiudi i dettagli',
    closePanel: 'Chiudi il pannello',
    close: 'Chiudi',
    back: 'Indietro',
    viewFullSize: 'Clicca per vedere a dimensione intera',
    viewFullSizeTouch: 'Tocca per ingrandire',
    noPhotograph: 'Nessuna fotografia allegata.',
    type: 'Tipo',
    constellation: 'Costellazione',
    distance: 'Distanza',
    lightTravelEra: 'Epoca della luce',
    captured: 'Riprese',
    totalIntegration: 'Integrazione totale',
    subExposure: 'Posa dei sub',
    filter: 'Filtro',
    filterOn: 'Anti-inquinamento luminoso (LP)',
    filterOff: 'Nessuno',
    filterSolar: 'Filtro solare',
    notRecorded: 'Non registrato',
    notApplicable: 'Non applicabile',
    apparentPosition: 'posizione apparente al momento dello scatto',
    earth: 'Terra',
    northCelestialPole: 'Polo nord celeste',
    language: 'Lingua',
    srIntro:
      'astromap by Asyntes. Una mappa tridimensionale degli oggetti del cielo profondo e del sistema solare fotografati con uno ZWO Seestar S50 Pro. Ogni oggetto è alla sua ascensione retta, declinazione e distanza reali. La scala radiale è logaritmica. Trascina per orbitare, scorri o pizzica per lo zoom e usa due dita per spostare.',
    photoAlt: '{name}, fotografia ripresa con uno ZWO Seestar S50 Pro',
    photoAltWithCaption: '{name}, {caption}, fotografia ripresa con uno ZWO Seestar S50 Pro',
  },
};

export function fill(template: string, params: Record<string, string>): string {
  return Object.entries(params).reduce((text, [key, value]) => text.replaceAll(`{${key}}`, value), template);
}
