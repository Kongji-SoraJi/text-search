# text-search

## Overview

This code contains a simple search library that allows you to create a search function
to find items in a list based on specific fields and perform a ranked search based
on a query string.

Prepare your data as a list of objects, where each object represents an item you want
to search through. Each object should have properties corresponding to the fields you
want to use for search.

The search function will return a list of items that match the query, sorted by relevance.
The relevance is determined based on the position of the query tokens in the display field.

The display field is the one that relevance is measured in. If no display field
is provided, the first field specified in the field parameter is used instead.
Items with equal relevance are ordered by the values of the searched fields,
in the order the fields are listed.

A word matches when it starts with a word of the query, and every word of the query
has to match. Words can be written in any alphabet. A field that is missing or isn't
a string is treated as empty.

The list is indexed once, when you pass it in. If you add, remove or change items,
create the search function again.

## Example

```ts
import { createSearch } from '@mistakster/text-search';

const indexer = createSearch('title'); // ['title', 'description']

const search = indexer([
  {
    title: 'Star Wars: Episode IV - A New Hope',
    description: `Luke Skywalker joins forces with a Jedi Knight,
      a cocky pilot, a Wookiee and two droids to save the galaxy from
      the Empire's world-destroying battle station, while also attempting
      to rescue Princess Leia from the mysterious Darth Vader.`
  },
  {
    title: 'Star Wars: Episode V - The Empire Strikes Back',
    description: `After the Rebels are brutally overpowered by
      the Empire on the ice planet Hoth, Luke Skywalker begins Jedi
      training with Yoda, while his friends are pursued by Darth Vader
      and a bounty hunter named Boba Fett all over the galaxy.`
  },
  {
    title: 'Star Wars: Episode VI - Return of the Jedi',
    description: `After a daring mission to rescue Han Solo from Jabba the Hutt,
      the Rebels dispatch to Endor to destroy the second Death Star. Meanwhile,
      Luke struggles to help Darth Vader back from the dark side without falling
      into the Emperor's trap.`
  }
]);

const results = search('Jedi');
```

## History

### 3.0.0

- Searching is faster, especially while a query is being typed.
- Words in non-Latin alphabets and with accented letters are now indexed and searched.
  Before, they were split apart or dropped.
- A missing or non-string field no longer hides the fields listed after it.
- Very long texts no longer crash indexing.
- **Breaking:** the search works on the list as it was when indexed. Items removed
  from your array afterwards are still returned.
