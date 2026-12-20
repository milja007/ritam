import { describe, expect, it } from '@jest/globals';

import { derivedId } from './derived-id';

const SOURCE = '3f2b8c1e-5a77-4d7e-9c55-0b1f6a2d9e10';

describe('derivedId', () => {
  it('isti ulaz daje isti valjan UUID (Postgres stupac je `uuid`)', () => {
    const id = derivedId('moved', SOURCE);
    expect(derivedId('moved', SOURCE)).toBe(id);
    expect(id).toMatch(/^[0-9a-f]{8}-[0-9a-f]{4}-8[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/);
  });

  it('razlikuje namjenu i izvor; lanac premještanja ne vraća se na stari id', () => {
    const chain = [SOURCE];
    for (let step = 0; step < 50; step += 1) chain.push(derivedId('moved', chain[step] ?? ''));
    expect(new Set(chain).size).toBe(chain.length);
    expect(derivedId('drugo', SOURCE)).not.toBe(derivedId('moved', SOURCE));
  });

  it('nema sudara na 20 000 sličnih id-jeva', () => {
    const ids = new Set(Array.from({ length: 20_000 }, (_, index) => derivedId('moved', `id-${index}`)));
    expect(ids.size).toBe(20_000);
  });
});
