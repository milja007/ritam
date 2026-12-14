import { describe, expect, it, jest } from '@jest/globals';

jest.mock('expo-widgets', () => ({
  createWidget: (_name: string, layout: unknown) => layout,
}));

/**
 * Widget se crta u izoliranom runtimeu `expo-widgets`: direktiva `'widget'` pretvara funkciju u
 * izvorni kod koji runtime izvodi s globalnim komponentama i modifikatorima `@expo/ui`. Zato test
 * provjerava taj kod, a ne render. Datoteka se traži s nastavkom jer jest-expo inače uzme iOS inačicu.
 */
function androidLayoutSource(): string {
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const module = require('./ritam-day.tsx') as { default: unknown };
  return String(module.default);
}

describe('Android widget „Ritam — Dan“', () => {
  it('dodir bilo gdje na widgetu otvara Ritam na Danu (pitanje 95)', () => {
    const source = androidLayoutSource();
    const root = /return\s*(?:\/\*#__PURE__\*\/)?_jsxs?\(Column,\{modifiers:\[([^\]]*)\]/.exec(source);
    expect(root).not.toBeNull();
    expect(root?.[1]).toContain("openURL('ritam:///')");
  });

  it('openURL je globalni modifikator u runtimeu widgeta (expo-widgets ≥ 58.0.33)', () => {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const modifiers = require('@expo/ui/jetpack-compose/modifiers') as {
      openURL: (url: string) => Record<string, unknown>;
    };
    expect(modifiers.openURL('ritam:///')).toEqual({ $type: 'openURL', url: 'ritam:///' });
  });
});
