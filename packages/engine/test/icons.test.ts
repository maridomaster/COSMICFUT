/**
 * (02/12) Ícones: regens de lendas que surgem na base só de clubes do país delas, uma vez por carreira, com chance pequena.
 */
import { afterEach, describe, expect, it } from 'vitest';
import { allIcons, ICON } from '../src/season/icons';
import { pickProspect } from '../src/season/academy';
import { createCareer, seasonOver, worldSquads } from '../src/season/career';
import { nextSeason } from '../src/season/rollover';
import { loadBase, loadData, loadPools, runCareer } from './career-helpers';

const saved = { ...ICON };
afterEach(() => Object.assign(ICON, saved));

describe('ícones: banco', () => {
  it('500+ lendas com nome único, posição válida e potencial alto', () => {
    const list = allIcons();
    expect(list.length).toBeGreaterThanOrEqual(500);
    expect(new Set(list.map((i) => i.name)).size).toBe(list.length);
    for (const i of list) {
      expect(['GK', 'FB', 'CB', 'MF', 'FW']).toContain(i.position);
      expect(i.potential).toBeGreaterThanOrEqual(84);
      expect(i.potential).toBeLessThanOrEqual(98);
    }
    expect(list.find((i) => i.name === 'Pelé')).toMatchObject({ nationalityId: 29, potential: 98 });
    expect(list.find((i) => i.name === 'Frank Lampard')?.nationalityId).toBe(97);
    expect(list.find((i) => i.name === 'Franz Beckenbauer')?.nationalityId).toBe(3);
  });
});

describe('ícones: carreira', () => {
  it('na base do humano: ícone só do país do clube; escolhido fica marcado como usado', () => {
    (ICON as { academyChance: number }).academyChance = 1;
    const data = loadData();
    const base = loadBase();
    const pools = loadPools(data);
    const human = 'arsenal';
    const c = createCareer({ data, humanClubIds: [human], season: 2026, seed: 'icone', squads: base });
    const { state } = runCareer(c.world, c.state, base, data, pools, { until: '2026-09-15' });
    const a = state.market!.academy![human];
    const icons = a.prospects.filter((x) => x.player.icon);
    expect(icons.length).toBeGreaterThan(0);
    for (const x of icons) {
      expect(x.player.nationalityId).toBe(97);
      expect(x.player.potential).toBeGreaterThanOrEqual(84);
      expect(x.draw).toBeTruthy();
    }
    // cada ícone aparece uma vez só
    expect(new Set(icons.map((x) => x.player.name)).size).toBe(icons.length);
    const r = pickProspect(state, human, icons[0].player.id);
    expect(r.error).toBeUndefined();
    expect(r.state.market!.iconsUsed).toContain(icons[0].player.name);
    expect(r.state.news.at(-1)!.text).toMatch(/ÍCONE/);
  }, 300_000);

  it('no mundo: nascem aos poucos na virada, em clubes do país da lenda', () => {
    const data = loadData();
    const base = loadBase();
    const pools = loadPools(data);
    const human = 'santos';
    const c = createCareer({ data, humanClubIds: [human], season: 2026, seed: 'icone-mundo', squads: base });
    let { world, state } = runCareer(c.world, c.state, base, data, pools);
    expect(seasonOver(state)).toBe(true);
    const n = nextSeason(world, state, base, data, pools, {});
    world = n.world;
    const used = world.icons ?? [];
    // aos poucos: alguns por ano, longe de todos
    expect(used.length).toBeGreaterThan(0);
    expect(used.length).toBeLessThan(25);
    const country = new Map(data.clubs.map((x) => [x.id, x.countryId]));
    const sq = worldSquads(world, base);
    let found = 0;
    for (const [pid, clubId] of Object.entries(world.players.club)) {
      const p = world.players.data[pid];
      if (!p?.icon || !clubId) continue;
      found++;
      // nasce num clube do país da lenda (o id guarda o clube de origem; depois pode ser negociado)
      const born = pid.split(':')[0];
      expect(p.nationalityId).toBe(country.get(born));
      expect(born).not.toBe(human);
      expect(sq(clubId).some((x) => x.id === pid)).toBe(true);
    }
    expect(found).toBe(used.length);
    // a próxima temporada já conhece os usados
    expect(n.state.market!.iconsUsed ?? []).toEqual(expect.arrayContaining(used));
  }, 600_000);
});
