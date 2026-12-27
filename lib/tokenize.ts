import { hasNonAscii, isString, toComparable } from './utils';

// Scripts written without spaces between words. A combining mark belongs to the character
// before it, so it continues a run but can't start one.
const NO_SPACES = [
  // scx: the characters both kana and kanji use, like the long vowel mark, are included
  '\\p{scx=Han}\\p{scx=Hiragana}\\p{scx=Katakana}',
  '\\p{sc=Hangul}\\p{sc=Thai}\\p{sc=Lao}\\p{sc=Khmer}\\p{sc=Myanmar}'
].join('');
const NO_SPACES_RUN = new RegExp(`(?!\\p{M})[${NO_SPACES}][${NO_SPACES}\\p{M}]*`, 'gu');

// the parts of an emoji that Unicode treats as combining marks
const EMOJI_MARKS = /[\uFE0E\uFE0F\u20E3]/g;

const WORD = /[\p{L}\p{N}_][\p{L}\p{M}\p{N}_]*/gu;

export function tokenize(value: string): string[] {
  if (!isString(value)) {
    return [];
  }

  let text = toComparable(value.replace(/["']/g, ''));

  if (hasNonAscii(text)) {
    text = text.replace(EMOJI_MARKS, ' ').replace(NO_SPACES_RUN, ' $& ');
  }

  return text.match(WORD) || [];
}
