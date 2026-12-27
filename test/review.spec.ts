import { deepStrictEqual, ok } from 'node:assert';
import { describe, it } from 'node:test';
import { createSearch } from '../lib/createSearch';
import { SearchIndex } from '../lib/searchIndex';
import { tokenize } from '../lib/tokenize';

describe('symbols which count as letters or numbers', () => {
  it('should not hide the word after them', () => {
    deepStrictEqual(tokenize('①Install ➊next ❶Star ℹInfo'), ['①', 'install', '➊', 'next', '❶', 'star', 'ℹ', 'info']);
  });

  it('should keep a superscript inside a word', () => {
    deepStrictEqual(tokenize('100m² Nº5'), ['100m²', 'nº5']);
  });

  it('should split circled ideographs from the word after them', () => {
    deepStrictEqual(tokenize('㊀P30'), ['㊀', 'p30']);
  });
});

describe('Latin words attached to another alphabet', () => {
  it('should be words of their own', () => {
    deepStrictEqual(tokenize('בWhatsApp'), ['ב', 'whatsapp']);
    deepStrictEqual(tokenize('لـWhatsApp'), ['لـ', 'whatsapp']);
    deepStrictEqual(tokenize('чехолiPhone'), ['чехол', 'iphone']);
    deepStrictEqual(tokenize('iPhoneчехол'), ['iphone', 'чехол']);
    deepStrictEqual(tokenize('αTest'), ['α', 'test']);
  });

  it('should not split at an apostrophe letter or inside a Latin word', () => {
    deepStrictEqual(tokenize('здоровʼя Pokémon g̃uahu 25µm'), ['здоровʼя', 'pokémon', 'g̃uahu', '25µm']);
  });
});

describe('Greek final sigma', () => {
  it('should match while a word is typed in capitals', () => {
    const list = [{ title: 'Κόσμος και άλλα' }];
    const search = createSearch('title')(list);

    for (const query of ['ΚΌ', 'ΚΌΣ', 'ΚΌΣΜ', 'ΚΌΣΜΟΣ', 'κόσμος', 'κόσμοσ']) {
      deepStrictEqual(search(query), list, query);
    }
  });
});

describe('narrowing', () => {
  it('should look through the previous matches only, while a query is typed', () => {
    const list = Array.from({ length: 100 }, (_, i) => ({ title: i === 0 ? 'needle' : `hay${i}` }));
    const search = createSearch('title')(list);
    const original = SearchIndex.prototype.hasToken;
    let calls = 0;

    search('need');
    SearchIndex.prototype.hasToken = function (token: string) {
      calls += 1;
      return original.call(this, token);
    };

    try {
      search('needl');
    } finally {
      SearchIndex.prototype.hasToken = original;
    }

    ok(calls < 5, `${calls} items were checked`);
  });
});
