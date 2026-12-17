export type ExtraImage = {
  path: string;
  caption?: string;
  captionIt?: string;
  notionFile?: string;
};

/**
 * One photographed object. Only the fields the map reads are required;
 * everything else in objects.json is ignored, so new notes can be added
 * without a code change.
 */
export type SkyObject = {
  code: string;
  slug?: string;
  catalogue?: string;
  commonName: string;
  /** English label shown on the map. Catalogue objects include their code, for example "M45 Pleiades". */
  displayName?: string;
  commonNameIt?: string;
  category?: string;
  categoryEn?: string;
  objectType?: string;
  objectTypeIt?: string;
  notionType?: string;
  constellation?: string | null;
  /** Cleaner Italian label when `constellation` still carries a bilingual note. */
  constellationIt?: string | null;
  constellationEn?: string | null;
  solarSystem?: boolean;
  raDeg: number;
  decDeg: number;
  distanceLy?: number | null;
  distanceKm?: number | null;
  distanceAu?: number | null;
  distanceText?: string | null;
  distanceNote?: string | null;
  lightTravelEra?: string | null;
  lightTravelEraEn?: string | null;
  /** Short phrase shown on the card. The long fields keep the parsec range and the uncertainty. */
  lightTravelEraCard?: string | null;
  lightTravelEraCardEn?: string | null;
  captureNote?: string | null;
  captureDates?: string[];
  integrationText?: string | null;
  integrationTextEn?: string | null;
  integrationMinutes?: number | null;
  /** Seestar light-pollution filter, recorded as "On" or "Off". */
  lpFilter?: string | null;
  image?: string;
  additionalImages?: ExtraImage[];
};

export type PlacedObject = SkyObject & {
  key: string;
  ly: number;
  radius: number;
  position: [number, number, number];
};
