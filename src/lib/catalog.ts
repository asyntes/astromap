import raw from '@/data/objects.json';
import type { PlacedObject, SkyObject } from './types';
import { direction, distanceLyOf, logRadius } from './scale';
import { objectKey } from './display';

export const objects = raw as SkyObject[];

export const placedObjects: PlacedObject[] = objects.flatMap((object) => {
  if (typeof object.raDeg !== 'number' || typeof object.decDeg !== 'number') return [];
  const ly = distanceLyOf(object);
  if (ly == null) return [];
  const radius = logRadius(ly);
  const [x, y, z] = direction(object.raDeg, object.decDeg);
  return [
    {
      ...object,
      key: objectKey(object),
      ly,
      radius,
      position: [x * radius, y * radius, z * radius] as [number, number, number],
    },
  ];
});

export function findObject(id: string | null | undefined): PlacedObject | null {
  if (!id) return null;
  const query = id.toLowerCase();
  return (
    placedObjects.find(
      (object) =>
        object.key.toLowerCase() === query ||
        object.code.toLowerCase() === query ||
        object.slug?.toLowerCase() === query,
    ) ?? null
  );
}
