/**
 * (Base) Categorias de base: revelações periódicas (overall 60–82, potencial 75–95, topo raro, salário pequeno),
 * promover entra no elenco e atravessa a virada; dispensar tira da lista; tudo determinístico.
 */
import { describe, expect, it } from 'vitest';
import { Rng } from '../src/rng';
import { ACADEMY, academySlots, academyWage, nameBank, pickProspect, promoteProspect, releaseProspect, rollAcademyRatings, uniqueName } from '../src/season/academy';
import { careerSquads, createCareer, seasonOver, worldSquads } from '../src/season/career';
import { nextSeason } from '../src/season/rollover';
import { releasePlayer } from '../src/transfers/actions';
import { loadBase, loadData, loadPools, runCareer } from './career-helpers';

describe('base: sorteio', () => {
  it('overall 60–82 e potencial 75–95, com o topo raro e potencial sempre acima do overall', () => {
    const r = new Rng('academy-dist');
    const N = 20000;
    const ovr: number[] = [], pot: number[] = [];
    for (let i = 0; i < N; i++) {
      const x = rollAcademyRatings(r);
      expect(x.overall).toBeGreaterThanOrEqual(60);
      expect(x.overall).toBeLessThanOrEqual(82);
      expect(x.potential).toBeGreaterThanOrEqual(75);
      expect(x.potential).toBeLessThanOrEqual(95);
      expect(x.potential).toBeGreaterThanOrEqual(x.overall + ACADEMY.minGrowth);
      ovr.push(x.overall); pot.push(x.potential);
    }
    const share = (a: number[], f: (v: number) => boolean) => a.filter(f).length / N;
    const med = (a: number[]) => a.slice().sort((x, y) => x - y)[N >> 1];
    expect(med(ovr)).toBeLessThanOrEqual(66);
    expect(med(pot)).toBeLessThanOrEqual(84);
    expect(share(ovr, (v) => v >= 80)).toBeLessThan(0.06);
    expect(share(ovr, (v) => v === 82)).toBeLessThan(0.02);
    expect(share(pot, (v) => v >= 93)).toBeLessThan(0.07);
    // e acontece de vez em quando
    expect(share(ovr, (v) => v >= 80)).toBeGreaterThan(0);
    expect(share(pot, (v) => v === 95)).toBeGreaterThan(0);
  });

  it('salário sempre pequeno (no máximo € 3 mil por mês)', () => {
    expect(academyWage(60)).toBe(800);
    expect(academyWage(82)).toBe(3000);
  });
});

describe('base: carreira', () => {
  it('revela de tempos em tempos; promover entra no elenco e atravessa a virada; dispensar tira da lista', () => {
    const data = loadData();
    const base = loadBase();
    const pools = loadPools(data);
    const human = 'saopaulo-bra';
    const c = createCareer({ data, humanClubIds: [human], season: 2026, seed: 'base', squads: base });
    let { world, state } = runCareer(c.world, c.state, base, data, pools, { until: '2026-07-01' });
    const a = state.market!.academy![human];
    expect(a).toBeDefined();
    // ~6 meses: 3+ revelações (intervalo 30–60 dias), no máximo 6 esperando
    expect(a.seq).toBeGreaterThanOrEqual(3);
    expect(a.prospects.length).toBeGreaterThan(0);
    expect(academySlots(a)).toBeLessThanOrEqual(ACADEMY.maxProspects);
    expect(state.news.some((n) => n.clubId === human && n.text.startsWith('Base: chegou uma peneira'))).toBe(true);
    // (02/12) peneira às cegas: 3 garotos de posições diferentes; escolher 1 revela ele e manda os outros embora
    const draw = a.prospects.find((x) => x.draw)!;
    const group = a.prospects.filter((x) => x.draw === draw.draw);
    expect(group).toHaveLength(ACADEMY.drawSize);
    expect(new Set(group.map((x) => x.player.position)).size).toBe(ACADEMY.drawSize);
    expect(releaseProspect(state, human, draw.player.id).error).toMatch(/peneira/);
    const picked = pickProspect(state, human, draw.player.id);
    expect(picked.error).toBeUndefined();
    const after = picked.state.market!.academy![human].prospects;
    expect(after.filter((x) => group.some((g) => g.player.id === x.player.id)).map((x) => x.player.id)).toEqual([draw.player.id]);
    expect(after.find((x) => x.player.id === draw.player.id)!.draw).toBeUndefined();
    expect(pickProspect(picked.state, human, draw.player.id).error).toBeTruthy();
    for (const x of a.prospects) {
      expect(x.player.youth).toBe(true);
      expect(x.player.wage).toBeLessThanOrEqual(3000);
      expect(x.player.name.length).toBeGreaterThan(2);
      expect(x.expiresOn > state.date).toBe(true);
    }
    // determinismo: a mesma carreira revela os mesmos jogadores
    const c2 = createCareer({ data, humanClubIds: [human], season: 2026, seed: 'base', squads: base });
    const again = runCareer(c2.world, c2.state, base, data, pools, { until: '2026-07-01' });
    expect(again.state.market!.academy![human].prospects.map((x) => x.player)).toEqual(a.prospects.map((x) => x.player));

    const sq = () => careerSquads(state, worldSquads(world, base));
    // a ação "promover" num garoto da peneira é a escolha dele (o online usa o mesmo comando)
    if (a.prospects[0].draw) state = promoteProspect(state, sq(), human, a.prospects[0].player.id).state;
    const promoted = state.market!.academy![human].prospects.find((x) => !x.draw)!.player;
    // elenco cheio (limite da base): bloqueia; abre vaga dispensando o pior
    while (sq()(human).length >= ACADEMY.squadCap) {
      expect(promoteProspect(state, sq(), human, promoted.id).error).toMatch(/máximo/);
      const worst = sq()(human).slice().sort((x, y) => x.overall - y.overall)[0];
      state = releasePlayer(state, sq(), human, worst.id).state;
    }
    const r = promoteProspect(state, sq(), human, promoted.id);
    expect(r.error).toBeUndefined();
    state = r.state;
    expect(state.market!.academy![human].prospects.some((x) => x.player.id === promoted.id)).toBe(false);
    const inSquad = sq()(human).find((p) => p.id === promoted.id);
    expect(inSquad?.wage).toBe(promoted.wage);
    expect(promoteProspect(state, sq(), human, promoted.id).error).toBeTruthy();
    const left = state.market!.academy![human].prospects.find((x) => !x.draw);
    if (left) {
      const d = releaseProspect(state, human, left.player.id);
      expect(d.error).toBeUndefined();
      expect(d.state.market!.academy![human].prospects.some((x) => x.player.id === left.player.id)).toBe(false);
      state = d.state;
    }

    // virada do humano: o promovido continua no clube e a base continua
    ({ world, state } = runCareer(world, state, base, data, pools));
    expect(seasonOver(state)).toBe(true);
    const seqBefore = state.market!.academy![human].seq;
    const n = nextSeason(world, state, base, data, pools, {});
    expect(worldSquads(n.world, base)(human).some((p) => p.id === promoted.id)).toBe(true);
    expect(n.state.market!.academy![human].seq).toBe(seqBefore);
  }, 300_000);
});

describe('base: nomes', () => {
  const pl = (name: string, nationalityId = 29) => ({ id: name, name, nationalityId }) as never;

  it('nomes comuns da nacionalidade (aparecem 2+ vezes), duas palavras, sem repetir os usados', () => {
    const bank = nameBank(
      [pl('Lucas Silva'), pl('Lucas Santos'), pl('Lucas Oliveira'), pl('João Silva'), pl('João Santos'), pl('Pedro Raríssimo'), pl('Mikinha'), pl('Hans Müller', 4), pl('Hans Silva', 4)],
      29,
    );
    expect(bank.given).toEqual(['Lucas', 'João']);
    expect(bank.gw).toEqual([3, 2]);
    expect(bank.surnames).toEqual(['Santos', 'Silva']);
    const key = (n: string) => n.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
    const used = new Set<string>([key('Lucas Silva')]);
    const r = new Rng('nomes');
    for (let i = 0; i < 3; i++) {
      const n = uniqueName(bank, used, r);
      expect(n.split(' ')).toHaveLength(2);
      expect(used.has(key(n))).toBe(false);
      used.add(key(n));
    }
  });

  it('na carreira: um ano de revelações, nomes de duas palavras, todos diferentes entre si e do elenco', () => {
    const data = loadData();
    const base = loadBase();
    const pools = loadPools(data);
    const human = 'santos';
    const c = createCareer({ data, humanClubIds: [human], season: 2026, seed: 'nomes', squads: base });
    const { world, state } = runCareer(c.world, c.state, base, data, pools, { until: '2026-12-20' });
    const a = state.market!.academy![human];
    const names = [...(a.names ?? []), ...a.prospects.map((x) => x.player.name)];
    expect(names.length).toBeGreaterThanOrEqual(4);
    expect(new Set(names).size).toBe(names.length);
    const sq = careerSquads(state, worldSquads(world, base));
    const ids = new Set(a.prospects.map((x) => x.player.id));
    const squadNames = new Set(sq(human).filter((p) => !ids.has(p.id)).map((p) => p.name));
    for (const n of names) {
      expect(n.split(' ')).toHaveLength(2);
      expect(squadNames.has(n)).toBe(false);
    }
    // eslint-disable-next-line no-console
    console.log('NOMES DA BASE', names.join(', '));
  }, 300_000);
});
