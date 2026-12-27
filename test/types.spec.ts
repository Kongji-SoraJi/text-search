import { deepStrictEqual } from 'node:assert';
import { describe, it } from 'node:test';
import { createSearch } from '../lib/createSearch';

interface MovieInterface {
  title: string;
  year?: number;
}

type MovieAlias = {
  title: string;
  year?: number;
};

// checked by the compiler before the tests run
describe('types', () => {
  it('should accept items typed with an interface or a type alias', () => {
    const interfaces: MovieInterface[] = [{ title: 'Alpha' }];
    const aliases: readonly MovieAlias[] = [{ title: 'Alpha' }];

    const found1: MovieInterface[] = createSearch('title')(interfaces)('alpha');
    const found2: MovieAlias[] = createSearch(['title'])(aliases)('alpha');

    deepStrictEqual(found1, interfaces);
    deepStrictEqual(found2, aliases);
  });

  it('should keep the properties of untyped items', () => {
    // as from JSON.parse() or response.json()
    const list: any = [{ title: 'Alpha' }];
    const title: string = createSearch('title')(list)('alpha')[0].title;

    deepStrictEqual(title, 'Alpha');
  });

  it('should reject what is not a list of objects', () => {
    const check = () => {
      const indexer = createSearch('title');

      // @ts-expect-error items must be objects
      indexer(['Alpha']);
      // @ts-expect-error items must be objects
      indexer([1, 2]);
      // @ts-expect-error items must not be empty
      indexer([{ title: 'Alpha' }, null]);
      // @ts-expect-error a list is expected
      indexer({ title: 'Alpha' });
      // @ts-expect-error a field is a string
      createSearch(1);
      // @ts-expect-error the type of the items is kept
      indexer([{ title: 'Alpha' }])('alpha')[0].name;
    };

    deepStrictEqual(typeof check, 'function');
  });
});
