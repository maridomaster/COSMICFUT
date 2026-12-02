/**
 * (02/12) ÍCONES — "regens" de lendas aposentadas. De tempos em tempos um garoto da base nasce como um ícone: o
 * nome, a nacionalidade, a posição e o potencial da lenda (Pelé 98, Ronaldo 96, Ronaldinho 95…). Cada ícone surge
 * no máximo UMA vez por carreira e SÓ na base de clubes do país dele (Lampard só na Inglaterra, Beckenbauer só na
 * Alemanha). A chance é pequena; a maioria dos garotos continua sendo comum.
 *
 *  - Base dos humanos: cada peneira (3 garotos às cegas) tem `academyChance` de um deles ser ícone do país do clube.
 *  - Resto do mundo: na virada do ano, cada país sorteia se nasce um ícone num clube da IA (chance pelo tamanho do
 *    banco que ainda falta, até `worldCountryMax`). Assim eles vão aparecendo aos poucos, temporada a temporada.
 *
 * Os já usados ficam em `world.icons` e `state.market.iconsUsed` (as duas listas se juntam na virada).
 */
import type { Player, Position } from '@cosmicfut/shared';
import type { SeasonState } from '../contract';
import { Rng } from '../rng';
import { marketValue, rollTraits } from './players';
import { ICONS_RAW } from './icons-data';

export interface IconDef {
  name: string;
  nationalityId: number;
  position: Position;
  potential: number;
}

export const ICON = {
  /** chance de uma peneira da base (humano) trazer um ícone do país do clube */
  academyChance: 0.03,
  /** por ano e país: chance por ícone ainda livre de nascer um na IA… */
  worldPerIcon: 0.012,
  /** …limitada a isto por país */
  worldCountryMax: 0.6,
  /** overall inicial do ícone (garoto): o potencial é o da lenda */
  ovr: [58, 68] as const,
  age: [17, 18] as const,
};

let cache: IconDef[] | null = null;
/** Todos os ícones do banco. */
export function allIcons(): IconDef[] {
  if (cache) return cache;
  const out: IconDef[] = [];
  for (const [nat, raw] of Object.entries(ICONS_RAW)) {
    for (const entry of raw.split(';')) {
      const [name, pos, pot] = entry.split('|');
      if (!name || !pos || !pot) continue;
      out.push({ name: name.trim(), nationalityId: Number(nat), position: pos as Position, potential: Number(pot) });
    }
  }
  cache = out;
  return out;
}

/** Ícones de um país que ainda não surgiram nesta carreira. */
export function freeIcons(nationalityId: number | undefined, used: ReadonlySet<string>): IconDef[] {
  if (nationalityId === undefined) return [];
  return allIcons().filter((i) => i.nationalityId === nationalityId && !used.has(i.name));
}

/** Nomes de ícones já usados que a temporada conhece (lista do mercado + garotos ainda na base de algum humano). */
export function usedIcons(state: SeasonState, extra: Iterable<string> = []): Set<string> {
  const s = new Set<string>(extra);
  for (const n of state.market?.iconsUsed ?? []) s.add(n);
  for (const a of Object.values(state.market?.academy ?? {})) for (const x of a.prospects) if (x.player.icon) s.add(x.player.name);
  return s;
}

/** Sorteia um ícone livre (os de potencial mais alto são um pouco mais raros). */
export function pickIcon(list: IconDef[], rng: Rng): IconDef | null {
  if (!list.length) return null;
  const i = rng.weightedIndex(list.map((x) => Math.max(1, 100 - x.potential)));
  return list[Math.max(0, i)];
}

/** Monta o garoto-ícone. */
export function makeIconPlayer(icon: IconDef, id: string, rng: Rng, rep = 2, wage = 1500): Player {
  const age = rng.int(ICON.age[0], ICON.age[1]);
  const overall = rng.int(ICON.ovr[0], ICON.ovr[1]);
  const potential = Math.max(icon.potential, overall + 3);
  return {
    id, name: icon.name, position: icon.position, age, nationalityId: icon.nationalityId,
    side: rng.chance(0.25) ? 'L' : 'R',
    traits: rollTraits(icon.position, rng),
    star: false, highlight: true, worldClass: false,
    overall, potential,
    wage,
    value: marketValue(age, overall, potential, rep),
    youth: true,
    tmId: null,
    icon: true,
  };
}
