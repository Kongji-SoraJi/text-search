import { deepStrictEqual, ok } from 'node:assert';
import { describe, it } from 'node:test';
import { createSearch } from '../lib/createSearch';
import { SearchIndex } from '../lib/searchIndex';
import { tokenize } from '../lib/tokenize';

describe('symbols which count as letters or numbers', () => {
  it('should not hide the word after them', () => {
    deepStrictEqual(tokenize('①Install ➊next ❶Star ℹInfo'), ['①', 'install', '➊', 'next', '❶', 'star', 'ℹ', 'info']);
  });

  it('should not hide the word after any enclosed number', () => {
    const ranges = [
      [0x2460, 0x249B], [0x24EA, 0x24FF], [0x2776, 0x2793], // ① ⑴ ⒈ ⓪ ⓫ ⓵ ❶ ➀ ➊
      [0x3220, 0x3229], [0x3248, 0x324F], [0x3251, 0x325F], // ㈠ ㉈ ㉑
      [0x3280, 0x3289], [0x32B1, 0x32BF], [0x1F100, 0x1F10C] // ㊀ ㊱ 🄀 🄋 🄌
    ];

    for (const [first, last] of ranges) {
      for (let code = first; code <= last; code++) {
        const symbol = String.fromCodePoint(code);

        deepStrictEqual(tokenize(`${symbol}Install`), [symbol, 'install'], `U+${code.toString(16)}`);
      }
    }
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
    deepStrictEqual(tokenize('чехолiPhoneчехол2x_мирTest'), ['чехол', 'iphone', 'чехол2x_мир', 'test']);
    deepStrictEqual(tokenize('мир iPhone — чехолiPhone, мир'), ['мир', 'iphone', 'чехол', 'iphone', 'мир']);
  });

  it('should not split at an apostrophe letter or inside a Latin word', () => {
    deepStrictEqual(tokenize('здоровʼя Pokémon g̃uahu 25µm'), ['здоровʼя', 'pokémon', 'g̃uahu', '25µm']);
  });
});

describe('indexing speed', () => {
  // a ratio, because times differ between machines; the best of several runs, to ignore pauses
  function time(text: string) {
    let best = Infinity;

    for (let i = 0; i < 15; i++) {
      const start = performance.now();
      tokenize(text);
      best = Math.min(best, performance.now() - start);
    }

    return best;
  }

  it('should not depend much on one word or symbol of another alphabet', () => {
    const russian = 'чехол для телефона и планшета '.repeat(5000);
    const english = 'cover for a phone or a tablet '.repeat(5000);

    for (const text of [`${russian} iPhone`, `${english} —`]) {
      const ratio = time(text) / time(russian);
      ok(ratio < 2, `${ratio.toFixed(1)} times slower with "${text.slice(-6)}"`);
    }
  });
});

describe('a long text without spaces', () => {
  it('should be split into any number of words', () => {
    deepStrictEqual(tokenize('aб'.repeat(200000)).length, 400000);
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
