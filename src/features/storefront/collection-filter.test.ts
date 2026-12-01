import { describe, expect, it } from 'vitest';
import { parseCollectionId, parseTypeIds } from './collection-filter';

const id = 'e1f79ca1-9a4a-4632-8fe6-9b7725f23bd0';
describe('collection links', () => {
  it('accepts only a single valid collection id', () => {
    expect(parseCollectionId(id)).toBe(id);
    expect(parseCollectionId([id])).toBeNull();
    expect(parseCollectionId('all')).toBeNull();
  });
  it('deduplicates types and discards malformed ids', () => {
    expect(parseTypeIds(`${id},invalid,${id}`)).toEqual([id]);
  });
});
