// not Record<string, unknown>: items typed with an interface aren't assignable to it.
// Not object: untyped items would lose their properties in the results
export type ItemToSearch = Record<string, any>;

export type Field = string | ReadonlyArray<string>;
