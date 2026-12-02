/** (18/11) Empréstimo com prazo (6 meses a 2 anos): o clube que recebe paga o salário inteiro. */
import { describe, expect, it } from 'vitest';
import { careerSquads, createCareer, worldSquads } from '../src/season/career';
import { applyTransfer, loanEndByMonths, setLoanListed } from '../src/transfers/actions';
import { loadBase, loadData } from './career-helpers';

describe('empréstimo com prazo', () => {
  const data = loadData();
  const base = loadBase();
  const human = 'santos';
  const c = createCareer({ data, humanClubIds: [human], season: 2026, seed: 'emprestimo', squads: base });
  const sq = careerSquads(c.state, worldSquads(c.world, base));
  const p = sq(human).slice().sort((a, b) => a.age - b.age)[0];

  it('lista de empréstimo guarda o prazo (múltiplo de 6, entre 6 e 24)', () => {
    let s = setLoanListed(c.state, p.id, true, 18);
    expect(s.market!.loanList).toContain(p.id);
    expect(s.market!.loanMonths?.[p.id]).toBe(18);
    s = setLoanListed(s, p.id, true, 40);
    expect(s.market!.loanMonths?.[p.id]).toBe(24);
    s = setLoanListed(s, p.id, false);
    expect(s.market!.loanList).not.toContain(p.id);
    expect(s.market!.loanMonths?.[p.id]).toBeUndefined();
  });

  it('volta na data combinada (nunca depois do contrato) e quem recebe paga 100%', () => {
    const s = JSON.parse(JSON.stringify(c.state)) as typeof c.state;
    const to = 'saopaulo-bra';
    const want = loanEndByMonths(s, p, human, 6);
    expect(want > s.date).toBe(true);
    expect(want <= '2026-07-31').toBe(true);
    applyTransfer(s, { player: p, fromClubId: human, toClubId: to, fee: 0, wage: p.wage, years: 1, kind: 'loan', loan: { wageShare: 100, months: 6 } });
    const k = s.market!.contracts[p.id];
    expect(k.kind).toBe('loan');
    expect(k.loanUntil).toBe(want);
    expect(k.wageShare).toBe(100);
    // 2 anos: limitado ao fim do contrato com o dono
    const long = loanEndByMonths(c.state, p, human, 24);
    expect(long >= want).toBe(true);
  });
});

describe('(01/12) volta de empréstimo avisa o técnico', () => {
  it('quando o prazo acaba, o jogador volta e chega um e-mail na caixa de entrada', async () => {
    const { coachDay } = await import('../src/season/coach');
    const { advanceDay } = await import('../src/season/season');
    const data = loadData();
    const base = loadBase();
    const human = 'santos';
    const c = createCareer({ data, humanClubIds: [human], season: 2026, seed: 'volta', squads: base, options: { coachCareer: true } });
    const w = worldSquads(c.world, base);
    let s = JSON.parse(JSON.stringify(c.state)) as typeof c.state;
    const p = careerSquads(s, w)(human).slice().sort((a, b) => a.age - b.age)[0];
    applyTransfer(s, { player: p, fromClubId: human, toClubId: 'saopaulo-bra', fee: 0, wage: p.wage, years: 1, kind: 'loan', loan: { wageShare: 100, months: 6 } });
    s.market!.contracts[p.id].loanUntil = '2026-01-05';
    while (s.date <= '2026-01-07') {
      const r = advanceDay(s, w, {}, { inPlace: true });
      s = r.state;
      coachDay(c.world, s, r.played, { data });
    }
    expect(s.market!.history.some((x) => x.kind === 'loan-return' && x.playerId === p.id && x.toClubId === human)).toBe(true);
    const mailMsg = c.world.coach!.inbox.find((m) => m.subject === `${p.name} voltou de empréstimo`);
    expect(mailMsg).toBeDefined();
    expect(mailMsg!.read).toBe(false);
  }, 300_000);
});

describe('(01/12) emprestado evolui 3× mais rápido', () => {
  it('mesmo jovem: emprestado ganha bem mais no mês, sem passar do potencial', async () => {
    const { advanceDay } = await import('../src/season/season');
    const data = loadData();
    const base = loadBase();
    const human = 'santos';
    const c = createCareer({ data, humanClubIds: [human], season: 2026, seed: 'evo-loan', squads: base });
    const w = worldSquads(c.world, base);
    const run = (loan: boolean) => {
      let s = JSON.parse(JSON.stringify(c.state)) as typeof c.state;
      const p = careerSquads(s, w)(human).filter((x) => x.age <= 21 && x.potential - x.overall >= 6).sort((a, b) => a.id < b.id ? -1 : 1)[0];
      if (loan) applyTransfer(s, { player: p, fromClubId: human, toClubId: 'saopaulo-bra', fee: 0, wage: p.wage, years: 1, kind: 'loan', loan: { wageShare: 100, months: 12 } });
      while (s.date < '2026-04-02') s = advanceDay(s, w, {}, { inPlace: true }).state;
      return { gain: (s.career!.evo[p.id] ?? p.overall) - p.overall, pot: p.potential, evo: s.career!.evo[p.id] ?? p.overall };
    };
    const home = run(false), away = run(true);
    expect(away.gain).toBeGreaterThan(home.gain * 2);
    expect(away.evo).toBeLessThanOrEqual(away.pot);
  }, 300_000);
});
