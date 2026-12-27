import { deepStrictEqual } from 'node:assert';
import { describe, it } from 'node:test';
import * as fc from 'fast-check';
import { createSearch } from '../lib/createSearch';

// a small alphabet makes the queries share prefixes and actually match
const text = fc.array(fc.constantFrom('a', 'b', 'ab', ' '), { maxLength: 8 }).map(parts => parts.join(''));

describe('a sequence of queries', () => {
  it('should give the same results as a new search for each query', async () => {
    await fc.assert(
      fc.property(
        fc.array(fc.record({ title: text, body: text }), { maxLength: 20 }),
        fc.array(text, { minLength: 2, maxLength: 8 }),
        (list, queries) => {
          const indexer = createSearch(['title', 'body']);
          const search = indexer(list);

          for (const query of queries) {
            deepStrictEqual(search(query), indexer(list)(query));
          }
        }
      ),
      { numRuns: 2000 }
    );
  });
});
