import { afterEach, beforeEach, expect, it, jest } from '@jest/globals';
import { act } from 'react';
import { createRoot } from 'test-renderer';

import { getDictationState, setSpeechModuleForTests, startDictation, useStopWhenCleared, type SpeechModule } from './dictation';

jest.mock('./haptics', () => ({ playHaptic: () => undefined }));

const listeners = new Map<string, (event?: unknown) => void>();
const speech: SpeechModule = {
  start: () => undefined,
  stop: () => undefined,
  abort: () => undefined,
  requestPermissionsAsync: () => Promise.resolve({ granted: true }),
  isRecognitionAvailable: () => true,
  addListener: (event, listener) => {
    listeners.set(event, listener as (event?: unknown) => void);
    return { remove: () => listeners.delete(event) };
  },
};

function Field({ value }: { value: string }) {
  useStopWhenCleared('plan', value);
  return null;
}

beforeEach(() => {
  (globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
  setSpeechModuleForTests(speech);
});
afterEach(() => setSpeechModuleForTests(null));

it('„Dodaj“ dok se sluša prekida diktiranje, pa zakašnjeli rezultat ne vraća tekst', async () => {
  const texts: string[] = [];
  const root = createRoot();
  await act(async () => root.render(<Field value="" />));
  await startDictation('plan', { base: '', language: 'hr', onText: (text) => texts.push(text) });
  listeners.get('start')?.();
  listeners.get('result')?.({ isFinal: false, results: [{ transcript: 'trening u šest' }] });
  // Prazno polje na početku diktiranja ne prekida slušanje.
  await act(async () => root.render(<Field value="Trening u šest" />));
  expect(getDictationState().status).toBe('listening');

  await act(async () => root.render(<Field value="" />));
  expect(getDictationState().status).toBe('idle');
  listeners.get('result')?.({ isFinal: true, results: [{ transcript: 'trening u šest' }] });
  expect(texts).toEqual(['Trening u šest']);
  await act(async () => root.unmount());
});
