import { deepStrictEqual } from 'node:assert';
import { describe, it } from 'node:test';
import * as fc from 'fast-check';
import { tokenize } from '../lib/tokenize';

const hexChar = fc.constantFrom(...'0123456789abcdefABCDEF');

describe('tokenize', () => {
  it('should tokenize empty string and return an empty array', async () => {
    await fc.assert(
      fc.property(
        fc.constant(''),
        (input) => {
          const result = tokenize(input);
          deepStrictEqual(result, []);
        }
      )
    );
  });

  it('should tokenize strings with only special characters and return an empty array', async () => {
    await fc.assert(
      fc.property(
        fc.string({ unit: fc.stringMatching(/^\W+$/), minLength: 1 }),
        (input) => {
          const result = tokenize(input);
          deepStrictEqual(result, []);
        }
      )
    );
  });

  it('should tokenize strings with alpha-numeric characters', async () => {
    await fc.assert(
      fc.property(
        fc.string({ unit: fc.stringMatching(/^\w+$/), minLength: 1 }),
        (input) => {
          const result = tokenize(input);
          deepStrictEqual(result, [input.toLowerCase()]);
        }
      )
    );
  });

  it('should tokenize strings with multiple spaces', async () => {
    await fc.assert(
      fc.property(
        fc.string({ unit: fc.stringMatching(/^\w+$/), minLength: 1 }),
        (input) => {
          const inputWithSpaces = `   ${input}   `;
          const result = tokenize(inputWithSpaces);
          deepStrictEqual(result, [input.toLowerCase()]);
        }
      )
    );
  });

  it('should ignore quotes while tokenizing', async () => {
    await fc.assert(
      fc.property(
        fc.tuple(
          fc.string({ unit: hexChar, minLength: 1 }),
          fc.string({ unit: hexChar, minLength: 1 })
        ),
        fc.constantFrom('"', '\''),
        (tuple, delimiter) => {
          const result = tokenize(tuple.join(delimiter));
          deepStrictEqual(result, [tuple.join('').toLowerCase()]);
        }
      )
    );
  });

  it('should tokenize text', async () => {
    await fc.assert(
      fc.property(
        fc.lorem(),
        (input) => {
          const result = tokenize(input);
          deepStrictEqual(result, input.split(/\s+/));
        }
      )
    );
  });
});
