# Sky atlas dataset: Antonio's Seestar S50 Pro captures

The app serves the photographs from `public/images/` (paths in `objects.json` look like `/images/m45.jpg`). This note is the observing log behind that file.

Built on 15 Dec 2026 from the Notion database "Registro oggetti" (collection://42681ff0-b8b5-81c7-8f32-000b701f4272). Notion was only read, never modified.

## Files
- `objects.json`: array of 9 objects, sorted by capture date.
- `images/<slug>.jpg`: JPEG, long side at most 2048 px, quality 85, orientation kept as in the Notion attachment.
- `images/sole-macchie.jpg`: the second Sun photo attached in Notion (sunspot close-up).
- `raw_rows.json`, `pages_dump.json`: raw Notion query/fetch output (working files).
- `orig/`: full-resolution copies pulled from D: for NGC 7000 and M45 (working files).

## Selection
The database has 16 rows. Stato values found: Pubblicato 7, Fotografato 2, Da pianificare 7.
Included: **Pubblicato** and **Fotografato** (9 rows). Excluded as planned-only ("Da pianificare"): M2, M56, M71, M42, NGC 2264, WASP-12 b, HAT-P-32 b.
Note: "Pubblicato" means posted in the Seestar community. M15 and NGC 1499 are "Fotografato".

## Fields
- `raDeg`/`decDeg`: J2000 (ICRS) from SIMBAD. The SIMBAD web and TAP endpoints returned 404 on 15 Dec 2026, so the coordinates were read through the CDS Sesame name resolver, which queries SIMBAD (CfA mirror). The source URL for each object is in `coordinatesSource`. For the Sun they are computed apparent coordinates at the capture time (see `coordinatesNote`).
- `distanceLy`: the Notion "Distanza" value converted to light-years. `distanceText` keeps the Notion text verbatim. `distanceSourceUrl` points to the paper or catalogue cited in Notion. M45 has no citation in Notion, so the SIMBAD parallax is given as a cross-check.
- `distanceKm`/`distanceAu`: solar-system objects only. The Sun uses the mean distance, 1 au = 149,597,870.7 km.
- `lightTravelEra`: Notion "Epoca della luce", in Italian. `lightTravelEraEn` is the English line shown when the browser language is not Italian. The same pair exists for `integrationText` / `integrationTextEn`, `objectType` / `objectTypeIt`, `constellationEn`, and `categoryEn`.
- `captureStart`/`captureEnd`: Europe/Rome time (+01:00), converted from the Notion date property (stored in UTC) and checked against the notes.
- `integrationMinutes`: derived from the Notion integration text. For NGC 2244 it is the Siril restack (115 min). For NGC 1499 it is the acquired time (53.5 min).
- `mountMode`: Notion "Modalità".
- `status`: Notion "Stato".

## Images
The Notion connector (`get_file_content`) only returns 1024 px previews, and the signed download URLs refused access. So each Notion attachment was matched by pixel comparison (downscaled difference, also testing flips and rotations) to the full-resolution file with the same name:
| Object | Notion attachment | Full-res source used |
|---|---|---|
| Sole | sole_2026-11-28_1116_intero.jpg (+ sole_2026-11-28_1121_macchie.jpg) | /workspace/hubble/photos/ |
| M45 | M45_final.jpg | D:\Seestar S50 Pro\Deep Sky\M45\Photos\M45_final.jpg (the box copy in /workspace/m45 is an older, different file) |
| M27 | M27_final.jpg | /workspace/m27 (same MD5 as D:) |
| M33 | M33_final.jpg | /workspace/m33 (same MD5 as D:) |
| M57 | M57_v1_ringzoom.jpg | /workspace/m57 (not on D:) |
| M15 | M15_crop2x.jpg | /workspace/m15 (same MD5 as D:) |
| NGC 7000 | NGC7000_final_v1.jpg | D:\Seestar S50 Pro\Deep Sky\NGC 7000\Photos\ |
| NGC 1499 | NGC1499_final_v3a_crop_X.jpg | /workspace/ngc1499 (same MD5 as D:) |
| NGC 2244 | NGC2244_final_v2_HOO_X.jpg | /workspace/rosette-log (same MD5 as D:) |

All matches kept the same orientation as the Notion attachment.

## Gaps and caveats
- M57, M15 and NGC 1499: the image attached in Notion is a crop or zoom version, not the full field.
- M33: only the date is recorded, with no start or end time.
- Sun: no integration time recorded.
- NGC 1499: the integration of the 172 kept frames is not determined (only the 53.5 min acquired).
- M45: the distance has no citation in Notion.
- The Sun's RA/Dec change over time. Use `distanceAu`/`distanceKm` for placement, not the coordinates.
- Temporary copies of the D: files were made in `C:\Users\antonio.santese\skyatlas-tmp\` on aliensan, because CopyToBox cannot read D: directly. They were left there and not deleted.
