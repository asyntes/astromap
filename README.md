# astromap

A 3D map of the deep-sky and solar-system objects I photographed from my backyard in southern Italy with a ZWO Seestar S50 Pro. Earth sits at the origin. Every object is placed at its real right ascension, declination and distance.

The distances run from 8.3 light-minutes (the Sun) to about 2.7 million light-years (M33), so the radial scale is logarithmic. The rings are labelled 100 ly, 1,000 ly, 10,000 ly and 1 Mly.

The interface follows [starmonitor](https://github.com/asyntes/starmonitor): black field, glass panels, and a grotesque sans (TeX Gyre Heros, the free extension of Nimbus Sans).

## Run locally

```bash
npm install
npm run dev
```

Open http://localhost:3000.

```bash
npm run build
npm start
```

`?intro=skip` skips the opening animation. `?object=m45` opens that object (slug, code, or catalogue name).

## Add an object

1. Put a JPEG in `public/images/`. Long side around 2048 px is enough.
2. Append an object to `data/objects.json`.

The map reads the file directly. No component changes are required. Fields it uses:

| Field | Role |
| --- | --- |
| `displayName` | English label on the map, in the list and in the panel. Catalogue objects include the code (`M45 Pleiades`). A single name, such as `Sun`, is shown on its own. If you omit it, a Messier or NGC `code` is prefixed to `commonName`; any other code is not shown |
| `commonName` / `commonNameIt` | Common name. Italian uses `commonNameIt` when it is set (`Sun` / `Sole`), still prefixed with a Messier or NGC code |
| `slug` | Stable id. Falls back to `code` |
| `raDeg`, `decDeg` | Direction, degrees, J2000 unless you note otherwise |
| `distanceLy` | Distance in light-years. Omit it for a solar-system body and set `distanceAu` or `distanceKm` instead, with `solarSystem: true` |
| `image` | Public path, for example `/images/m42.jpg` |
| `additionalImages` | Optional `{ "path": "/images/....jpg", "caption": "...", "captionIt": "..." }` |
| `objectType` / `objectTypeIt` | Panel line in English and Italian. A few English words (`galaxy`, `planetary`, `emission`, `globular`, `cluster`) also pick the marker colour |
| `constellation` / `constellationIt` / `constellationEn` | Italian source name, optional cleaner Italian label, and the English name |
| `lightTravelEra` / `lightTravelEraEn` | Light-travel era in Italian and English. Write both; the app does not translate this prose |
| `captureDates` | `YYYY-MM-DD` strings |
| `integrationText` / `integrationTextEn` | Integration line in Italian and English |
| `category` / `categoryEn` | Small heading in Italian and English (`Sistema solare` / `Solar system`) |

Anything else in the JSON is kept for the notes and ignored by the app. See `data/README.md` for how the current rows were measured.

## Deploy

Import the repository on Vercel. The framework preset is Next.js and the default build (`next build`) is enough. No environment variables are required.

The live site is [astromap.asyntes.com](https://astromap.asyntes.com). Canonical and Open Graph URLs use that host.

## Font

`public/fonts/` contains Latin subsets of TeX Gyre Heros (GUST Font License). See `public/fonts/NOTICE.txt`.

## License

The app is released under the [MIT License](LICENSE), copyright (c) 2026 Asyntes. The bundled TeX Gyre Heros files keep their own license.
