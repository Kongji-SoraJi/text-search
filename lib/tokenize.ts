import { isString } from './utils';

export function tokenize(value: string): string[] {
  if (!isString(value)) {
    return [];
  }

  return value
    .toLowerCase()
    .replace(/["']/g, '')
    .split(/[^\p{L}\p{M}\p{N}_]+/u)
    .filter((part) => part.length > 0);
}
