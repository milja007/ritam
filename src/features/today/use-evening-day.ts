import { useState } from 'react';

/**
 * Dan večernjeg upita na ekranu Dan. Dok upit nije otvoren, to je tekući dan upita (`current`,
 * prije 04:00 jučer). Čim se otvori — dodirom kartice ili obavijesti (`requested`) — dan ostaje isti
 * do zatvaranja, pa ponoć ili 04:00 ne zamijene pitanja i ne odbace već unesene odgovore.
 */
export function useEveningDay(current: string, requested: boolean) {
  const [openFor, setOpenFor] = useState<string | null>(null);
  // Usklađivanje stanja u renderu (bez efekta): zahtjev iz obavijesti zamrzne dan.
  if (requested && openFor === null) setOpenFor(current);
  return {
    date: openFor ?? current,
    isOpen: openFor !== null || requested,
    open: () => setOpenFor(current),
    close: () => setOpenFor(null),
  };
}
