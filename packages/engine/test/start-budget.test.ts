/** (02/12) Arsenal começa a carreira com orçamento de transferências de € 270 mi. */
import { describe, expect, it } from 'vitest';
import { createCareer } from '../src/season/career';
import { loadBase, loadData } from './career-helpers';

describe('orçamento inicial fixo', () => {
  it('Arsenal: € 270 mi de transferências no início da carreira', () => {
    const c = createCareer({ data: loadData(), humanClubIds: ['arsenal'], season: 2026, seed: 'orc', squads: loadBase() });
    expect(c.state.clubs.arsenal.budget?.transfer).toBe(270_000_000);
    expect(c.state.clubs.arsenal.budget?.baseTransfer).toBe(270_000_000);
  }, 120_000);
});
