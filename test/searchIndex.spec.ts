import { deepStrictEqual } from 'node:assert';
import { describe, it } from 'node:test';
import * as fc from 'fast-check';
import { SearchIndex } from '../lib/searchIndex';

const hexChar = fc.constantFrom(...'0123456789abcdefABCDEF');

describe('SearchIndex', () => {
  it('should compare two equal indexes', async () => {
    await fc.assert(
      fc.property(
        fc.record({
          title: fc.string({ unit: hexChar }),
          description: fc.string({ unit: hexChar })
        }),
        (obj) => {
          const index1 = new SearchIndex(obj, ['title', 'description']);
          const index2 = new SearchIndex({ ...obj }, ['title', 'description']);

          deepStrictEqual(index1.compareWith(index2), 0);
        }
      )
    );
  });

  it('should compare two indexes with first value longer than second', async () => {
    await fc.assert(
      fc.property(
        fc.record({
          title: fc.string({ unit: hexChar }),
          description: fc.string({ unit: hexChar })
        }),
        fc.string({ unit: hexChar, minLength: 1 }),
        (obj, delta) => {
          const obj2 = {
            ...obj,
            title: obj.title + delta
          };

          const index1 = new SearchIndex(obj, ['title', 'description']);
          const index2 = new SearchIndex(obj2, ['title', 'description']);

          deepStrictEqual(index1.compareWith(index2), -1);
          deepStrictEqual(index2.compareWith(index1), 1);
        }
      )
    );
  });

  it('should compare two indexes with second value longer than second', async () => {
    await fc.assert(
      fc.property(
        fc.record({
          title: fc.string({ unit: hexChar }),
          description: fc.string({ unit: hexChar })
        }),
        fc.string({ unit: hexChar, minLength: 1 }),
        (obj, delta) => {
          const obj2 = {
            ...obj,
            description: obj.description + delta
          };

          const index1 = new SearchIndex(obj, ['title', 'description']);
          const index2 = new SearchIndex(obj2, ['title', 'description']);

          deepStrictEqual(index1.compareWith(index2), -1);
          deepStrictEqual(index2.compareWith(index1), 1);
        }
      )
    );
  });
});
