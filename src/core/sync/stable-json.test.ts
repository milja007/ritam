import { describe, expect, it } from '@jest/globals';

import { sameJson, stableJson } from './stable-json';

describe('stableJson', () => {
  it('redoslijed ključeva ne mijenja tekst, ni u ugniježđenim objektima', () => {
    expect(stableJson({ b: 1, a: { d: [{ y: 1, x: 2 }], c: null } })).toBe('{"a":{"c":null,"d":[{"x":2,"y":1}]},"b":1}');
    expect(sameJson({ rule: 'x', count: 2 }, { count: 2, rule: 'x' })).toBe(true);
  });

  it('razlikuje vrijednosti i redoslijed nizova', () => {
    expect(sameJson({ a: 1 }, { a: 2 })).toBe(false);
    expect(sameJson([1, 2], [2, 1])).toBe(false);
    expect(sameJson({ a: null }, {})).toBe(false);
  });

  it('`undefined` ispada kao u JSON.stringify', () => {
    expect(sameJson({ a: 1, b: undefined }, { a: 1 })).toBe(true);
    expect(sameJson(undefined, null)).toBe(true);
  });
});
