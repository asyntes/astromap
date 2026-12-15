export type ExtraImage = {
  path: string;
  caption?: string;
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
  objectType?: string;
  notionType?: string;
  constellation?: string | null;
  solarSystem?: boolean;
  raDeg: number;
  decDeg: number;
  distanceLy?: number | null;
  distanceKm?: number | null;
  distanceAu?: number | null;
  distanceText?: string | null;
  distanceNote?: string | null;
  lightTravelEra?: string | null;
  captureDates?: string[];
  integrationText?: string | null;
  integrationMinutes?: number | null;
  image?: string;
  additionalImages?: ExtraImage[];
};

export type PlacedObject = SkyObject & {
  key: string;
  ly: number;
  radius: number;
  position: [number, number, number];
};
