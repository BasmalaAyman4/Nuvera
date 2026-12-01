import { z } from 'zod';

export function parseCollectionId(value: string | string[] | undefined) {
  return z.uuid().safeParse(value).data ?? null;
}

export function parseTypeIds(value: string | string[] | undefined): string[] {
  if (!value) return [];
  const values = (Array.isArray(value) ? value.join(',') : value).split(',');
  return [
    ...new Set(
      values
        .map((id) => id.trim())
        .filter((id) => z.uuid().safeParse(id).success),
    ),
  ].slice(0, 100);
}
