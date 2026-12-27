import { hasNonAscii, isString, toComparable } from './utils';

// Scripts written without spaces between words. A combining mark belongs to the character
// before it, so it continues a run but can't start one.
const NO_SPACES = [
  // scx: the characters both kana and kanji use, like the long vowel mark, are included
  '\\p{scx=Han}\\p{scx=Hiragana}\\p{scx=Katakana}',
  '\\p{sc=Hangul}\\p{sc=Thai}\\p{sc=Lao}\\p{sc=Khmer}\\p{sc=Myanmar}'
].join('');
const NO_SPACES_RUN = new RegExp(`(?!\\p{M})[${NO_SPACES}][${NO_SPACES}\\p{M}]*`, 'gu');

// no character before Thai needs the replacement above, which saves time on other alphabets
const MAY_HAVE_NO_SPACES = /[\u0E00-\uFFFF]/;

// symbols which Unicode counts as letters or numbers, like ① ❶ and ℹ
const SYMBOLS = /[\u2139\u2460-\u24FF\u2776-\u2793]|\ud83c[\udd00-\udd0c]/g;

// Latin words attached to another alphabet, as in בWhatsApp. No lookbehind: old browsers
const OTHER = '[\\p{sc=Cyrillic}\\p{sc=Greek}\\p{sc=Hebrew}\\p{sc=Arabic}]';
const HAS_LATIN = /\p{sc=Latin}/u;
// a tatweel joins a Hebrew or Arabic prefix to the word, and belongs to the prefix
const OTHER_THEN_LATIN = new RegExp(`((?=\\p{L})${OTHER}[\\p{M}\\u0640]*)(?=(?=\\p{L})\\p{sc=Latin})`, 'gu');
const LATIN_THEN_OTHER = new RegExp(`((?=\\p{L})\\p{sc=Latin}\\p{M}*)(?=(?=\\p{L})${OTHER})`, 'gu');

// the parts of an emoji that Unicode treats as combining marks
const EMOJI_MARKS = /[\uFE0E\uFE0F\u20E3]/g;

const WORD = /[\p{L}\p{N}_][\p{L}\p{M}\p{N}_]*/gu;

export function tokenize(value: string): string[] {
  if (!isString(value)) {
    return [];
  }

  let text = toComparable(value.replace(/["']/g, ''));

  if (hasNonAscii(text)) {
    text = text.replace(EMOJI_MARKS, ' ').replace(SYMBOLS, ' $& ');

    if (MAY_HAVE_NO_SPACES.test(text)) {
      text = text.replace(NO_SPACES_RUN, ' $& ');
    }

    if (HAS_LATIN.test(text)) {
      text = text.replace(OTHER_THEN_LATIN, '$1 ').replace(LATIN_THEN_OTHER, '$1 ');
    }
  }

  return text.match(WORD) || [];
}
