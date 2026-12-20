import { describe, expect, it } from '@jest/globals';

import { formatEuro, formatKcal, parseBalanceCents, parseEuroCents, parseKcal } from './format';

describe('trackeri — unos i prikaz (korak 31b)', () => {
  it('euri u cente', () => {
    expect(parseEuroCents('12', 'hr')).toBe(1200);
    expect(parseEuroCents('12,5', 'hr')).toBe(1250);
    expect(parseEuroCents('12.05', 'hr')).toBe(1205);
    expect(parseEuroCents(' 1 250,00 € ', 'hr')).toBe(125000);
    expect(parseEuroCents('0', 'hr')).toBeNull();
    expect(parseEuroCents('12,555', 'hr')).toBeNull();
    expect(parseEuroCents('-5', 'hr')).toBeNull();
    expect(parseEuroCents('abc', 'hr')).toBeNull();
    expect(parseEuroCents('', 'hr')).toBeNull();
  });

  it('stanje smije biti 0 ili u minusu', () => {
    expect(parseBalanceCents('500,00', 'hr')).toBe(50000);
    expect(parseBalanceCents('0', 'hr')).toBe(0);
    expect(parseBalanceCents('0,00 €', 'hr')).toBe(0);
    expect(parseBalanceCents('-50,25', 'hr')).toBe(-5025);
    expect(parseBalanceCents('−0', 'hr')).toBe(0);
    expect(parseBalanceCents('--5', 'hr')).toBeNull();
    expect(parseBalanceCents('', 'hr')).toBeNull();
  });

  it('kalorije', () => {
    expect(parseKcal('650', 'hr')).toBe(650);
    expect(parseKcal('1 200', 'hr')).toBe(1200);
    expect(parseKcal('1.200', 'hr')).toBe(1200);
    expect(parseKcal('0', 'hr')).toBeNull();
    expect(parseKcal('10001', 'hr')).toBeNull();
    expect(parseKcal('6,5', 'hr')).toBeNull();
  });

  it('prima iznos onako kako ga app prikazuje', () => {
    expect(parseEuroCents('1.250,00', 'hr')).toBe(125000);
    expect(parseEuroCents('1.250', 'hr')).toBe(125000);
    expect(parseEuroCents('1,250.50', 'en')).toBe(125050);
    expect(parseBalanceCents('-1.250,00 €', 'hr')).toBe(-125000);
    expect(parseKcal('1,200', 'en')).toBe(1200);
    for (const language of ['hr', 'en']) {
      expect(parseEuroCents(formatEuro(125050, language), language)).toBe(125050);
      expect(parseKcal(formatKcal(2200, language), language)).toBe(2200);
    }
  });

  it('kriva oznaka tisućica je greška, ne tiho drugi broj', () => {
    expect(parseEuroCents('12,555', 'hr')).toBeNull();
    expect(parseEuroCents('12.555', 'en')).toBeNull();
    expect(parseEuroCents('1.25.000', 'hr')).toBeNull();
    expect(parseKcal('6.5', 'hr')).toBeNull();
    expect(parseKcal('120.5', 'en')).toBeNull();
  });

  it('prikaz na jeziku appa', () => {
    expect(formatEuro(1250, 'hr')).toMatch(/12,50/);
    expect(formatEuro(1250, 'en')).toMatch(/12\.50/);
    expect(formatKcal(2200, 'en')).toBe('2,200');
  });
});
