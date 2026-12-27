import { deepStrictEqual } from 'node:assert';
import { describe, it } from 'node:test';
import { createSearch } from '../lib/createSearch';
import { tokenize } from '../lib/tokenize';

describe('non-Latin text', () => {
  it('should split words written in other alphabets', () => {
    deepStrictEqual(tokenize('Война и мир'), ['война', 'и', 'мир']);
    deepStrictEqual(tokenize('Crème brûlée, déjà vu!'), ['crème', 'brûlée', 'déjà', 'vu']);
    deepStrictEqual(tokenize('東京 2020'), ['東京', '2020']);
  });

  it('should keep combining marks inside a word', () => {
    deepStrictEqual(tokenize('cafe\u0301 हिन्दी'), ['cafe\u0301', 'हिन्दी']);
  });

  it('should filter by a non-Latin query', () => {
    const list = [{ title: 'Война и мир' }, { title: 'Анна Каренина' }];

    deepStrictEqual(createSearch('title')(list)('мир'), [list[0]]);
  });
});

describe('missing and non-text fields', () => {
  const list: Record<string, unknown>[] = [
    { title: 'Alpha', tags: 'red' },
    { tags: 'green' },
    { title: 42, tags: 'blue' }
  ];

  it('should still search the fields that follow', () => {
    const search = createSearch(['title', 'tags'])(list);

    deepStrictEqual(search('green'), [list[1]]);
    deepStrictEqual(search('blue'), [list[2]]);
  });

  it('should order such items as if the field were empty, whatever the input order', () => {
    const expected = [list[2], list[1], list[0]];

    deepStrictEqual(createSearch(['title', 'tags'])(list)(''), expected);
    deepStrictEqual(createSearch(['title', 'tags'])(list.slice().reverse())(''), expected);
  });
});

describe('long fields', () => {
  it('should index a field with a very large number of words', () => {
    const list = [{ title: `${'word '.repeat(500_000)}needle` }];

    deepStrictEqual(createSearch('title')(list)('needle'), list);
  });
});

describe('changing the list', () => {
  it('should search the list as it was when indexed', () => {
    const list = [{ title: 'one' }, { title: 'two' }];
    const search = createSearch('title')(list);

    list.pop();
    list.unshift({ title: 'three' });

    deepStrictEqual(search('t').map(item => item.title), ['two']);
  });
});
