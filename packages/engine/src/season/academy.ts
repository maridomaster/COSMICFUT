/**
 * (Base) Categorias de base dos clubes HUMANOS: de tempos em tempos (30–60 dias) a base revela um jogador, que o
 * técnico PROMOVE ao elenco principal (contrato de 3 anos, salário pequeno) ou DISPENSA. Sem decisão em 120 dias, ele
 * deixa o clube. Até 6 revelados esperando.
 *
 *  - Overall 60–82 e potencial 75–95, independentes e com cauda: overall = 60 + 22·u^2,6 e potencial = 75 + 20·v^2,4
 *    (u, v uniformes) — metade dos revelados tem overall ≤ 65 e potencial ≤ 83; overall 80+ sai em ~4% e potencial
 *    93+ em ~4%. O potencial fica sempre pelo menos 3 acima do overall.
 *  - Salário sempre pequeno: € 800 + € 100 por ponto acima de 60 (no máximo € 3 mil por mês).
 *  - Nome: DUAS palavras (primeiro nome + sobrenome) comuns da nacionalidade do elenco, pelo quanto aparecem entre os
 *    jogadores desse país (Lucas Silva, João Santos…); nunca repete um revelado anterior nem alguém do elenco.
 *
 *  - (02/12) Peneira às cegas: cada revelação chega como 3 garotos mostrando só a POSIÇÃO; o técnico escolhe 1 (loteria:
 *    tem que dar sorte de vir bom) e os outros 2 vão embora. Só o escolhido mostra overall, potencial e o resto.
 *
 * O estado fica em `state.market.academy` (vai junto no patch online do mercado e atravessa a virada). Tudo
 * determinístico (semente = clube + data + contador).
 */
import type { Player, Position } from '@cosmicfut/shared';
import type { AcademyProspect, AcademyState, SeasonState } from '../contract';
import { Rng } from '../rng';
import { marketValue, rollTraits } from './players';
import { addDays } from './schedule';
import { contractEndsSeason, type MarketResult } from '../transfers/actions';
import { ICON, freeIcons, makeIconPlayer, pickIcon, usedIcons } from './icons';

export const ACADEMY = {
  /** primeira revelação: entre 10 e 25 dias depois de a base começar */
  firstDays: [10, 25] as const,
  /** intervalo entre revelações (dias) */
  gapDays: [30, 60] as const,
  /** revelados esperando decisão, no máximo */
  maxProspects: 6,
  /** dias até o revelado sem decisão deixar o clube */
  expireDays: 120,
  ovr: [60, 82] as const,
  /** (23/11) potencial comum 75–90 (cauda íngreme); 90+ só na "joia" rara (antes 75–95: 1 em 8 saía 90+) */
  pot: [75, 90] as const,
  /** chance de joia (potencial 89–95, o topo ainda mais raro) */
  gemChance: 0.01,
  gem: [89, 95] as const,
  /** expoentes da cauda (maior = topo mais raro) */
  ovrCurve: 2.6,
  potCurve: 2.4,
  gemCurve: 2,
  /** o potencial fica pelo menos isto acima do overall */
  minGrowth: 3,
  age: [17, 19] as const,
  /** salário mensal: base + por ponto de overall acima do mínimo */
  wageBase: 800,
  wagePerPoint: 100,
  contractYears: 3,
  /**
   * elenco máximo para promover. Maior que o do mercado (32): os elencos reais passam disso (Santos 37, São Paulo 40)
   * e a base ficaria inútil nos clubes grandes
   */
  squadCap: 45,
  /** (02/12) garotos por peneira (o técnico escolhe 1 às cegas, só vendo a posição) */
  drawSize: 3,
  /** nomes já revelados guardados por clube (para nunca repetir) */
  namesKept: 300,
} as const;

const POSITIONS: Position[] = ['GK', 'FB', 'FB', 'CB', 'CB', 'MF', 'MF', 'MF', 'FW', 'FW'];

/** Salário do revelado (sempre pequeno). */
export function academyWage(overall: number): number {
  return Math.round((ACADEMY.wageBase + Math.max(0, overall - ACADEMY.ovr[0]) * ACADEMY.wagePerPoint) / 100) * 100;
}

/** Overall e potencial sorteados (cauda: o topo é raro). */
export function rollAcademyRatings(rng: Rng): { overall: number; potential: number } {
  const [o0, o1] = ACADEMY.ovr;
  const [p0, p1] = ACADEMY.pot;
  const overall = o0 + Math.round((o1 - o0) * Math.pow(rng.next(), ACADEMY.ovrCurve));
  let potential = p0 + Math.round((p1 - p0) * Math.pow(rng.next(), ACADEMY.potCurve));
  const [g0, g1] = ACADEMY.gem;
  if (rng.chance(ACADEMY.gemChance)) potential = g0 + Math.round((g1 - g0) * Math.pow(rng.next(), ACADEMY.gemCurve));
  potential = Math.min(Math.max(p1, potential), Math.max(potential, overall + ACADEMY.minGrowth));
  return { overall, potential };
}

/** Nacionalidade mais comum do elenco. */
export function mainNationality(squad: readonly Player[], fallbackNat = 29): number {
  const count = new Map<number, number>();
  for (const p of squad) count.set(p.nationalityId, (count.get(p.nationalityId) ?? 0) + 1);
  let nat = fallbackNat, best = -1;
  for (const [n, c] of count) if (c > best || (c === best && n < nat)) { nat = n; best = c; }
  return nat;
}

/**
 * Banco de nomes de uma nacionalidade: primeiros nomes e sobrenomes COMUNS dos jogadores desse país no jogo, com o
 * peso de quantas vezes aparecem (Lucas, João, Silva, Santos… saem mais). Só palavras que aparecem 2+ vezes — tira
 * apelidos e nomes raros.
 */
export interface NameBank {
  given: string[];
  gw: number[];
  surnames: string[];
  sw: number[];
}

const norm = (n: string) => n.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();
const WORD = /^\p{Lu}[\p{L}'-]*$/u;

/** Monta o banco a partir dos jogadores (de todos os clubes) da nacionalidade (`-1` = todas). */
export function nameBank(players: Iterable<Player>, nationalityId: number, minCount = 2): NameBank {
  const g = new Map<string, number>(), sn = new Map<string, number>();
  for (const p of players) {
    if (!p.name || (nationalityId >= 0 && p.nationalityId !== nationalityId)) continue;
    const w = p.name.trim().split(/\s+/);
    if (w.length < 2) continue;
    if (WORD.test(w[0]) && w[0].length >= 3) g.set(w[0], (g.get(w[0]) ?? 0) + 1);
    const last = w[w.length - 1];
    if (WORD.test(last) && last.length >= 3) sn.set(last, (sn.get(last) ?? 0) + 1);
  }
  const pick = (m: Map<string, number>) => [...m.entries()].filter(([, c]) => c >= minCount).sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : 1));
  const G = pick(g), S = pick(sn);
  return { given: G.map((x) => x[0]), gw: G.map((x) => x[1]), surnames: S.map((x) => x[0]), sw: S.map((x) => x[1]) };
}

/**
 * Nome com DUAS palavras (primeiro nome + sobrenome), sorteados pelo quanto são comuns na nacionalidade. Nunca
 * repete um nome de `used` (revelados da base e o elenco do clube).
 */
export function uniqueName(bank: NameBank, used: ReadonlySet<string>, rng: Rng): string {
  const free = (n: string) => !used.has(norm(n));
  const pickW = (names: string[], w: number[]) => names[Math.max(0, rng.weightedIndex(w))];
  if (bank.given.length && bank.surnames.length) {
    for (let i = 0; i < 200; i++) {
      const g = pickW(bank.given, bank.gw);
      const s = pickW(bank.surnames, bank.sw);
      const n = `${g} ${s}`;
      if (g !== s && free(n)) return n;
    }
  }
  // banco pequeno: combinações em ordem até achar uma livre
  const G = bank.given.length ? bank.given : ['Lucas'];
  const S = bank.surnames.length ? bank.surnames : ['Silva'];
  for (const g of G) for (const s of S) if (g !== s && free(`${g} ${s}`)) return `${g} ${s}`;
  return `${G[0]} ${S[0]}`;
}

/** Gera o revelado (determinístico pela semente do `rng`). */
export function generateProspect(id: string, name: string, nationalityId: number, rng: Rng, rep = 2, pos?: Position): Player {
  const { overall, potential } = rollAcademyRatings(rng);
  const age = rng.int(ACADEMY.age[0], ACADEMY.age[1]);
  const position = pos ?? rng.pick(POSITIONS);
  const traits = rollTraits(position, rng);
  return {
    id, name, position, age, nationalityId,
    side: rng.chance(0.25) ? 'L' : 'R',
    traits, star: false, highlight: potential >= 90, worldClass: false,
    overall, potential,
    wage: academyWage(overall),
    value: marketValue(age, overall, potential, rep),
    youth: true,
    tmId: null,
  };
}

const compact = (iso: string) => iso.replace(/-/g, '');

const POS_PT: Record<Position, string> = { GK: 'goleiro', FB: 'lateral', CB: 'zagueiro', MF: 'meia', FW: 'atacante' };

/** Vagas ocupadas na base: cada revelado conta 1; cada peneira pendente (3 garotos) conta 1. */
export function academySlots(a: Pick<AcademyState, 'prospects'>): number {
  const draws = new Set<string>();
  let n = 0;
  for (const x of a.prospects) {
    if (!x.draw) n++;
    else if (!draws.has(x.draw)) { draws.add(x.draw); n++; }
  }
  return n;
}

/**
 * Dia da base (chamado por `advanceDay`, com o mercado já copiado): começa a base dos humanos, tira os revelados
 * vencidos e revela um jogador quando chega a data. Muta `state.market.academy`; devolve as notícias.
 */
export function academyDay(state: SeasonState, squads: (clubId: string) => readonly Player[]): { text: string; clubId: string }[] {
  const m = state.market;
  if (!m || !state.career) return [];
  const date = state.date;
  const out: { text: string; clubId: string }[] = [];
  // banco de nomes: montado só em dia de revelação (todos os clubes da temporada), uma vez por nacionalidade
  const banks = new Map<number, NameBank>();
  const bankOf = (nat: number) => {
    let b = banks.get(nat);
    if (!b) {
      const all: Player[] = [];
      for (const c of Object.keys(state.clubs)) for (const p of squads(c)) all.push(p);
      for (const p of Object.values(m.players)) all.push(p);
      b = nameBank(all, nat);
      // país com poucos nomes no jogo: usa nomes de todas as nacionalidades
      if (b.given.length < 10 || b.surnames.length < 10) b = nameBank(all, -1);
      banks.set(nat, b);
    }
    return b;
  };
  for (const clubId of state.humanClubIds) {
    const all = (m.academy ??= {});
    let a: AcademyState | undefined = all[clubId];
    if (!a) {
      const r = new Rng(`academy:${clubId}:${date}:start`);
      a = all[clubId] = { next: addDays(date, r.int(ACADEMY.firstDays[0], ACADEMY.firstDays[1])), seq: 0, prospects: [] };
    }
    // vencidos
    const gone = a.prospects.filter((x) => x.expiresOn <= date);
    if (gone.length) {
      a.prospects = a.prospects.filter((x) => x.expiresOn > date);
      const draws = new Set<string>();
      for (const g of gone) {
        if (!g.draw) out.push({ clubId, text: `Base: ${g.player.name} ficou sem espaço e deixou o clube.` });
        else if (!draws.has(g.draw)) { draws.add(g.draw); out.push({ clubId, text: 'Base: a peneira terminou sem escolha e os garotos foram embora.' }); }
      }
    }
    if (date < a.next) continue;
    const r = new Rng(`academy:${clubId}:${date}:${a.seq}`);
    a.next = addDays(date, r.int(ACADEMY.gapDays[0], ACADEMY.gapDays[1]));
    if (academySlots(a) >= ACADEMY.maxProspects) continue;
    const rep = state.clubInfo?.[clubId]?.reputation ?? 2;
    const nat = mainNationality(squads(clubId));
    // nomes já usados pela base (de qualquer clube humano): revelados atuais e anteriores, e o elenco do clube
    const used = new Set<string>(squads(clubId).map((x) => norm(x.name)));
    for (const x of Object.values(m.academy)) {
      for (const y of x.prospects) used.add(norm(y.player.name));
      for (const n of x.names ?? []) used.add(norm(n));
    }
    // peneira: 3 garotos de posições diferentes, às cegas (só a posição aparece até a escolha)
    const draw = `${compact(date)}-${a.seq + 1}`;
    const free = [...new Set(POSITIONS)];
    const positions: Position[] = [];
    for (let i = 0; i < ACADEMY.drawSize; i++) {
      const left = POSITIONS.filter((x) => free.includes(x));
      const pos = left.length ? r.pick(left) : r.pick(POSITIONS);
      positions.push(pos);
      if (free.includes(pos)) free.splice(free.indexOf(pos), 1);
    }
    // (02/12) ÍCONE: rara chance de um dos 3 ser o regen de uma lenda do país do clube (sorteio à parte)
    const ri = new Rng(`academy-icon:${clubId}:${date}:${a.seq}`);
    const country = state.clubInfo?.[clubId]?.countryId;
    const icon = ri.chance(ICON.academyChance) ? pickIcon(freeIcons(country, usedIcons(state)), ri) : null;
    const iconSlot = icon ? ri.int(0, positions.length - 1) : -1;
    if (icon && !positions.includes(icon.position)) positions[iconSlot] = icon.position;
    const slot = icon ? (positions.includes(icon.position) ? positions.indexOf(icon.position) : iconSlot) : -1;
    positions.forEach((pos, k) => {
      a.seq++;
      // mesmo formato dos juniores gerados (`:g<n>-<n>`): a virada os guarda como jogadores do mundo, não da base de dados
      const id = `${clubId}:g${compact(date)}-${a.seq}`;
      const p = icon && k === slot
        ? makeIconPlayer(icon, id, ri, rep, academyWage(ACADEMY.ovr[1]))
        : generateProspect(id, uniqueName(bankOf(nat), used, r), nat, r, rep, pos);
      used.add(norm(p.name));
      a.prospects.push({ player: p, revealedOn: date, expiresOn: addDays(date, ACADEMY.expireDays), draw });
    });
    out.push({
      clubId,
      text: `Base: chegou uma peneira com ${ACADEMY.drawSize} garotos (${positions.map((x) => POS_PT[x]).join(', ')}). Escolha um às cegas no menu Base — tem que dar sorte de vir bom!`,
    });
  }
  return out;
}

const clone = <T,>(v: T): T => JSON.parse(JSON.stringify(v)) as T;

function findProspect(state: SeasonState, clubId: string, playerId: string): AcademyProspect | undefined {
  return state.market?.academy?.[clubId]?.prospects.find((x) => x.player.id === playerId);
}

/**
 * (02/12) Escolhe 1 garoto da peneira às cegas: ele é revelado (fica na base para promover ou dispensar) e os outros
 * da mesma peneira vão embora.
 */
export function pickProspect(input: SeasonState, clubId: string, playerId: string): MarketResult {
  const x = findProspect(input, clubId, playerId);
  if (!x) return { state: input, error: 'Jogador não está na base.' };
  if (!x.draw) return { state: input, error: 'Esse jogador já foi revelado.' };
  const state = clone(input);
  const a = state.market!.academy![clubId];
  const draw = x.draw;
  a.prospects = a.prospects.filter((y) => y.draw !== draw || y.player.id === playerId);
  const me = a.prospects.find((y) => y.player.id === playerId)!;
  delete me.draw;
  const p = me.player;
  a.names = [...(a.names ?? []), p.name].slice(-ACADEMY.namesKept);
  if (p.icon) state.market!.iconsUsed = [...new Set([...(state.market!.iconsUsed ?? []), p.name])];
  state.news.push({
    date: state.date, clubId,
    text: p.icon
      ? `Base: VOCÊ TIROU UM ÍCONE! ${p.name} (${p.age} anos), overall ${p.overall} e potencial ${p.potential}. Promova no menu Base.`
      : `Base: você escolheu ${p.name} (${p.age} anos), overall ${p.overall} e potencial ${p.potential}${p.potential >= 90 ? ' — uma joia!' : ''}. Promova ou dispense no menu Base.`,
  });
  return { state };
}

/**
 * Promove o revelado ao elenco principal (contrato de 3 anos, salário pequeno). Se ele ainda está numa peneira às
 * cegas, a ação é a ESCOLHA dele (`pickProspect`) — assim o online usa o mesmo comando.
 */
export function promoteProspect(input: SeasonState, squads: (clubId: string) => readonly Player[], clubId: string, playerId: string): MarketResult {
  if (!input.market) return { state: input, error: 'Mercado não inicializado.' };
  const found = findProspect(input, clubId, playerId);
  if (!found) return { state: input, error: 'Jogador não está na base.' };
  if (found.draw) return pickProspect(input, clubId, playerId);
  if (squads(clubId).length >= ACADEMY.squadCap) return { state: input, error: `O elenco já tem ${ACADEMY.squadCap} jogadores (máximo para promover da base). Venda ou dispense alguém para abrir vaga.` };
  const state = clone(input);
  const m = state.market!;
  const a = m.academy![clubId];
  const x = a.prospects.find((y) => y.player.id === playerId)!;
  a.prospects = a.prospects.filter((y) => y.player.id !== playerId);
  const p: Player = { ...x.player };
  m.players[p.id] = p;
  m.moves[p.id] = clubId;
  m.contracts[p.id] = { wage: p.wage, endsSeason: contractEndsSeason(state, clubId, ACADEMY.contractYears), since: state.date, fee: 0, kind: 'free' };
  state.news.push({ date: state.date, clubId, text: `${p.name} foi promovido da base ao elenco principal.` });
  return { state };
}

/** Dispensa o revelado (sai da base, sem custo). */
export function releaseProspect(input: SeasonState, clubId: string, playerId: string): MarketResult {
  const found = findProspect(input, clubId, playerId);
  if (!found) return { state: input, error: 'Jogador não está na base.' };
  if (found.draw) return { state: input, error: 'Escolha um garoto da peneira primeiro.' };
  const state = clone(input);
  const a = state.market!.academy![clubId];
  a.prospects = a.prospects.filter((y) => y.player.id !== playerId);
  return { state };
}
