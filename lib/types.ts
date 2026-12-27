// not Record<string, unknown>: items typed with an interface aren't assignable to it
export type ItemToSearch = object;

export type Field = string | ReadonlyArray<string>;
