/** (10/12) Elenco máximo: 45 para os clubes humanos, 32 para a IA. */
import { describe, expect, it } from 'vitest';
import type { SeasonState } from '../src/contract';
import { MARKET, maxSquadOf } from '../src/transfers/index';

describe('elenco máximo', () => {
  it('humano 45, IA 32 (também em saves com a regra antiga gravada)', () => {
    const s = { humanClubIds: ['h'], market: { rules: { maxSquad: 32, minSquad: 18, overdraft: 0 } } } as unknown as SeasonState;
    expect(maxSquadOf(s, 'h')).toBe(45);
    expect(maxSquadOf(s, 'ia')).toBe(32);
    expect(MARKET.humanMaxSquad).toBe(45);
  });
});
