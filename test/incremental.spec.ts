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

  it('should not compare every word of two long queries', () => {
    const words = (prefix: string) => Array.from({ length: 2000 }, (_, i) => `${prefix}${i}`).join(' ');
    const search = createSearch('title')([{ title: 'hello' }, { title: words('b') }]);
    const { startsWith } = String.prototype;
    let calls = 0;

    deepStrictEqual(search(words('b')).length, 1);

    String.prototype.startsWith = function (...args) {
      calls++;
      return startsWith.apply(this, args);
    };

    try {
      // the words of the previous query are at the end, so finding each one takes the longest
      deepStrictEqual(search(`${words('a')} ${words('b')}`).length, 0);
    } finally {
      String.prototype.startsWith = startsWith;
    }

    // one pass over the words of both items is about 2,000 calls
    deepStrictEqual(calls < 20_000, true, `${calls} calls`);
  });
});
