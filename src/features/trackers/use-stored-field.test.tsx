import { beforeEach, describe, expect, it } from '@jest/globals';
import { act, useEffect } from 'react';
import { createRoot } from 'test-renderer';

import { useStoredField } from './use-stored-field';

let seen = '';
let type: (next: string) => void = () => undefined;

function Probe({ stored }: { stored: number | null }) {
  const [value, setValue] = useStoredField(stored, (goal) => (goal === null ? '' : String(goal)));
  useEffect(() => {
    seen = value;
    type = setValue;
  });
  return null;
}

beforeEach(() => {
  (globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
});

describe('useStoredField', () => {
  it('tipkanje ostaje dok se spremljeno ne promijeni, a sync s računa osvježi polje', async () => {
    const root = createRoot();
    await act(async () => root.render(<Probe stored={null} />));
    expect(seen).toBe('');

    await act(async () => type('180'));
    await act(async () => root.render(<Probe stored={null} />));
    expect(seen).toBe('180');

    // Postavke računa stigle su dok je Profil otvoren.
    await act(async () => root.render(<Probe stored={2000} />));
    expect(seen).toBe('2000');

    await act(async () => type(''));
    expect(seen).toBe('');
    await act(async () => root.render(<Probe stored={null} />));
    expect(seen).toBe('');
  });
});
