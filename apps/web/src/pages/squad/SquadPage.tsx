import { useCallback, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowDown, ArrowUp, ArrowUpDown, Crown, FilterX, Search, Target, Undo2, Users } from 'lucide-react';
import type { Country, Player, Position, Trait } from '@cosmicfut/shared';
import { useCurrentClub } from '@/app/ClubContext';
import { useCountryMap, useTraitMap } from '@/data/hooks';
import { summarizeSquad } from '@/data/derive';
import { fmtDate, fmtMoney, POSITION_META, POSITION_ORDER } from '@/lib/format';
import { STATUS_META, statusOf, type LineupStatus } from '@/lib/lineup';
import { EASE_OUT, fadeUp, staggerContainer } from '@/lib/motion';
import { cn, normalizeSearch } from '@/lib/utils';
import { useGame } from '@/store/game';
import { Card } from '@/components/ui/card';
import { Input, NativeSelect } from '@/components/ui/input';
import { DualRange } from '@/components/ui/range';
import { Button } from '@/components/ui/button';
import { DeclineArrow, Flag, OvrBadge, PositionChip, potentialClass } from '@/components/game/bits';
import { MoraleChip } from '@/components/game/chips';
import { PageHeader } from '@/components/ui/page-header';
import { useFitHeight } from '@/lib/useFitHeight';
import { useSeason, useWorld } from '@/store/season';
import { PlayerFlags, StatusChip, TraitChips } from '@/components/game/player';
import { PlayerDrawer } from '@/components/game/PlayerDrawer';
import { AvailabilityBadges, useHumanStatus, type PlayerStatus } from '@/components/game/status';
import { StaminaBar } from '@/components/game/StaminaBar';
import { contractInfo, contractTone, ContractRenew, ForSaleBadge, ListForSaleButton, LoanListBadge, LoanOfferButton, monthsLabel, useLoanListed, useTransferListed } from '@/components/game/market';
import { ClubMini, useClubMeta } from '@/pages/market/common';
import { useMarketActions } from '@/pages/market/actions';
import { loansOf, playerCareer, type SeasonState } from '@cosmicfut/engine';
import { ensureBundles, squadOf } from '@/data/squads';
import { clubLabel } from '@/components/game/status';
import { humanSeasonLabel } from '@/season/view';

type SortKey = 'position' | 'name' | 'age' | 'nationality' | 'overall' | 'potential' | 'games' | 'goals' | 'assists' | 'traits' | 'wage' | 'value' | 'contract' | 'status';
type Dir = 'asc' | 'desc';

const COLUMNS: { key: SortKey; label: string; defaultDir: Dir; className?: string; align?: 'right' }[] = [
  { key: 'position', label: 'Pos', defaultDir: 'asc' },
  { key: 'name', label: 'Jogador', defaultDir: 'asc' },
  { key: 'age', label: 'Id.', defaultDir: 'asc', className: 'hidden md:flex', align: 'right' },
  { key: 'nationality', label: 'Nac', defaultDir: 'asc', className: 'hidden md:flex' },
  { key: 'overall', label: 'OVR', defaultDir: 'desc' },
  { key: 'potential', label: 'Pot', defaultDir: 'desc', className: 'hidden md:flex', align: 'right' },
  // (25/11) números da temporada (todas as competições)
  { key: 'games', label: 'J', defaultDir: 'desc', className: 'hidden lg:flex', align: 'right' },
  { key: 'goals', label: 'G', defaultDir: 'desc', className: 'hidden lg:flex', align: 'right' },
  { key: 'assists', label: 'A', defaultDir: 'desc', className: 'hidden lg:flex', align: 'right' },
  { key: 'traits', label: 'Características', defaultDir: 'desc', className: 'hidden xl:flex' },
  { key: 'wage', label: 'Salário', defaultDir: 'desc', className: 'hidden lg:flex', align: 'right' },
  { key: 'value', label: 'Valor', defaultDir: 'desc', className: 'hidden lg:flex', align: 'right' },
  { key: 'contract', label: 'Contrato', defaultDir: 'asc', className: 'hidden lg:flex', align: 'right' },
  { key: 'status', label: 'Status', defaultDir: 'asc' },
];

/** Grid compartilhado por cabeçalho e linhas (colunas somem por breakpoint). */
const GRID =
  'grid-cols-[4.25rem_minmax(0,1fr)_2.25rem_3.25rem] ' +
  'md:grid-cols-[4.25rem_minmax(0,1fr)_2.5rem_2rem_3.25rem_2.25rem_5.5rem] ' +
  'lg:grid-cols-[4.25rem_minmax(0,1fr)_2.5rem_2rem_3.25rem_2.25rem_1.75rem_1.75rem_1.75rem_4.75rem_4.75rem_5rem_5.5rem] ' +
  'xl:grid-cols-[4.25rem_minmax(0,1fr)_2.5rem_2rem_3.25rem_2.25rem_1.75rem_1.75rem_1.75rem_11rem_4.75rem_4.75rem_5rem_5.5rem]';

const STATUS_ORDER: LineupStatus[] = ['starter', 'bench', 'out'];

export function SquadPage() {
  const { bundle } = useCurrentClub();
  const players = bundle.players;
  const lineup = useGame((s) => s.lineup);
  const countries = useCountryMap();
  const traits = useTraitMap();
  const summary = useMemo(() => summarizeSquad(players), [players]);
  const statusMap = useHumanStatus();
  const listed = useTransferListed();
  const loanListed = useLoanListed();
  const season = useSeason((s) => s.save?.season);
  // (19/11) fim do contrato de cada jogador (null = emprestado ao clube)
  // (25/11) jogos, gols e assistências na temporada do clube (todas as competições), das linhas de carreira
  const world = useWorld();
  const seasonStats = useMemo(() => {
    const out = new Map<string, { games: number; goals: number; assists: number }>();
    if (!season) return out;
    const label = humanSeasonLabel(season);
    for (const p of players) {
      const rows = playerCareer(world, season, p.id).filter((r) => r.clubId === bundle.club.id && r.season === label);
      out.set(p.id, { games: rows.reduce((a, r) => a + r.games, 0), goals: rows.reduce((a, r) => a + r.goals, 0), assists: rows.reduce((a, r) => a + r.assists, 0) });
    }
    return out;
  }, [players, season, world, bundle.club.id]);
  const contracts = useMemo(() => new Map(players.map((p) => [p.id, season ? contractInfo(season, p, bundle.club.id) : null])), [players, season, bundle.club.id]);
  const outCount = [...statusMap.values()].filter((s) => s.injury || s.suspension).length;
  const morale = useSeason((s) => s.save?.season.clubs[bundle.club.id]?.morale);
  const tableRef = useRef<HTMLDivElement>(null);
  useFitHeight(tableRef, { bottom: 18 });

  const bounds = useMemo(() => {
    const ovr = players.map((p) => p.overall);
    const age = players.map((p) => p.age);
    return {
      ovr: [Math.min(...ovr), Math.max(...ovr)] as [number, number],
      age: [Math.min(...age), Math.max(...age)] as [number, number],
    };
  }, [players]);

  const [query, setQuery] = useState('');
  const [positions, setPositions] = useState<Set<Position>>(new Set());
  const [statuses, setStatuses] = useState<Set<LineupStatus>>(new Set());
  const [ovr, setOvr] = useState<[number, number]>(bounds.ovr);
  const [age, setAge] = useState<[number, number]>(bounds.age);
  const [sort, setSort] = useState<{ key: SortKey; dir: Dir }>({ key: 'position', dir: 'asc' });
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const filtersActive =
    query !== '' || positions.size > 0 || statuses.size > 0 || ovr[0] !== bounds.ovr[0] || ovr[1] !== bounds.ovr[1] || age[0] !== bounds.age[0] || age[1] !== bounds.age[1];

  const clearFilters = () => {
    setQuery('');
    setPositions(new Set());
    setStatuses(new Set());
    setOvr(bounds.ovr);
    setAge(bounds.age);
  };

  const rows = useMemo(() => {
    const q = normalizeSearch(query);
    const filtered = players.filter(
      (p) =>
        (!q || normalizeSearch(p.name).includes(q)) &&
        (positions.size === 0 || positions.has(p.position)) &&
        (statuses.size === 0 || statuses.has(statusOf(lineup, p.id))) &&
        p.overall >= ovr[0] &&
        p.overall <= ovr[1] &&
        p.age >= age[0] &&
        p.age <= age[1],
    );
    return sortPlayers(filtered, sort.key, sort.dir, { lineup, countries, traits, contracts, seasonStats });
  }, [players, query, positions, statuses, ovr, age, sort, lineup, countries, traits, contracts, seasonStats]);

  const toggleSort = (key: SortKey) =>
    setSort((s) => (s.key === key ? { key, dir: s.dir === 'asc' ? 'desc' : 'asc' } : { key, dir: COLUMNS.find((c) => c.key === key)!.defaultDir }));

  const toggleIn = <T,>(set: Set<T>, v: T) => {
    const n = new Set(set);
    if (n.has(v)) n.delete(v);
    else n.add(v);
    return n;
  };

  const selected = selectedId ? (players.find((p) => p.id === selectedId) ?? null) : null;
  // (02/12) jogador emprestado aberto pelo quadro "Emprestados" (está no elenco do clube que recebeu)
  const [loanedId, setLoanedId] = useState<string | null>(null);
  const [, bumpLoaned] = useState(0);
  const openLoaned = useCallback((id: string) => {
    const holder = useSeason.getState().save?.season.market?.moves[id];
    if (!holder) return;
    void ensureBundles([holder]).then(() => { setLoanedId(id); bumpLoaned((n) => n + 1); });
  }, []);
  const loaned = useMemo(() => {
    const holder = loanedId ? season?.market?.moves[loanedId] : undefined;
    if (!loanedId || !holder) return null;
    const live = squadOf(holder).find((p) => p.id === loanedId);
    if (live) return live;
    // elenco do clube ainda não montado: a foto do mercado com o overall corrente
    const snap = season?.market?.players[loanedId];
    const evo = season?.career?.evo[loanedId];
    return snap ? { ...snap, overall: evo !== undefined ? Math.round(evo) : snap.overall } : null;
  }, [loanedId, season]);
  const closeDrawer = useCallback(() => setSelectedId(null), []);
  const byId = useMemo(() => new Map(players.map((p) => [p.id, p])), [players]);
  const captain = lineup?.captainId ? byId.get(lineup.captainId) : undefined;
  const penalty = lineup?.penaltyTakerId ? byId.get(lineup.penaltyTakerId) : undefined;

  return (
    // (Atualização 41) Elenco compacto: cabeçalho de 1 linha com os números do elenco em chips, filtros numa barra só e
    // tabela densa (linhas de 36px, 1 linha por jogador) que rola por dentro no desktop, com cabeçalho fixo.
    <motion.div initial="hidden" animate="show" variants={staggerContainer(0.05)} className="space-y-3">
      <motion.div variants={fadeUp}>
        <PageHeader
          title="Elenco"
          eyebrow="Gestão"
          meta={`${players.length} jogadores${outCount ? ` · ${outCount} indisponíve${outCount > 1 ? 'is' : 'l'}` : ''}`}
          description="Clique em um jogador para ver o card completo (atributos, contrato, colocar à venda). Passe o mouse para ver características e detalhes."
          actions={
            <div className="flex items-center gap-1.5 max-sm:-mx-3 max-sm:w-[calc(100%+1.5rem)] max-sm:overflow-x-auto max-sm:px-3 sm:flex-wrap" style={{ scrollbarWidth: 'none' }}>
              <Kpi label="OVR médio" value={summary.avgOverall.toFixed(1)} />
              <Kpi label="Idade" value={summary.avgAge.toFixed(1)} />
              <Kpi label="Folha/mês" value={fmtMoney(summary.wageBill)} />
              <Kpi label="Valor" value={fmtMoney(summary.squadValue)} />
              {morale !== undefined && <MoraleChip value={morale} label className="h-7 px-2 whitespace-nowrap" />}
            </div>
          }
        />
      </motion.div>

      {/* Filtros: uma barra só */}
      <motion.div variants={fadeUp}>
        <Card className="px-3 py-2">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
            <div className="relative w-full sm:w-52">
              <Search className="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-fg-subtle" />
              <Input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Buscar por nome…" className="h-8 pl-8 text-[13px]" aria-label="Buscar jogador" />
            </div>
            <div className="flex flex-wrap gap-1" role="group" aria-label="Filtrar por posição">
              {POSITION_ORDER.map((pos) => {
                const on = positions.has(pos);
                const meta = POSITION_META[pos];
                return (
                  <button
                    key={pos}
                    type="button"
                    aria-pressed={on}
                    title={meta.label}
                    onClick={() => setPositions((s) => toggleIn(s, pos))}
                    className={cn('h-7 rounded-md px-2 text-[11px] font-bold tracking-wider transition-colors', on ? '' : 'text-fg-muted hover:text-fg')}
                    style={{
                      color: on ? meta.color : undefined,
                      background: on ? `color-mix(in oklab, ${meta.color} 16%, transparent)` : 'var(--color-surface-2)',
                      boxShadow: `inset 0 0 0 1px ${on ? `color-mix(in oklab, ${meta.color} 55%, transparent)` : 'var(--color-line)'}`,
                    }}
                  >
                    {meta.short}
                  </button>
                );
              })}
            </div>
            <div className="flex flex-wrap gap-1" role="group" aria-label="Filtrar por situação">
              {STATUS_ORDER.map((st) => {
                const on = statuses.has(st);
                const meta = STATUS_META[st];
                return (
                  <button
                    key={st}
                    type="button"
                    aria-pressed={on}
                    onClick={() => setStatuses((s) => toggleIn(s, st))}
                    className={cn('h-7 rounded-md px-2 text-[11px] font-semibold transition-colors', on ? '' : 'text-fg-muted hover:text-fg')}
                    style={{
                      color: on ? meta.color : undefined,
                      background: on ? `color-mix(in oklab, ${meta.color} 14%, transparent)` : 'var(--color-surface-2)',
                      boxShadow: `inset 0 0 0 1px ${on ? `color-mix(in oklab, ${meta.color} 45%, transparent)` : 'var(--color-line)'}`,
                    }}
                  >
                    {meta.label}
                  </button>
                );
              })}
            </div>
            <DualRange label="Overall" min={bounds.ovr[0]} max={bounds.ovr[1]} value={ovr} onChange={setOvr} className="w-[calc(50%-0.4rem)] sm:w-36" />
            <DualRange label="Idade" min={bounds.age[0]} max={bounds.age[1]} value={age} onChange={setAge} className="w-[calc(50%-0.4rem)] sm:w-36" />
            <div className="ml-auto flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-fg-muted">
              <span>
                <span className="tabular font-bold text-fg">{rows.length}</span>/{players.length}
              </span>
              {captain && (
                <span className="flex items-center gap-1" title={`Capitão: ${captain.name}`}>
                  <Crown className="size-3.5 text-club-accent" /> <span className="max-w-[8rem] truncate">{captain.name}</span>
                </span>
              )}
              {penalty && (
                <span className="flex items-center gap-1" title={`Batedor de pênalti: ${penalty.name}`}>
                  <Target className="size-3.5 text-club-accent" /> <span className="max-w-[8rem] truncate">{penalty.name}</span>
                </span>
              )}
              {/* ordenação no mobile (no desktop: cabeçalhos clicáveis) */}
              <div className="flex items-center gap-1.5 md:hidden">
                <NativeSelect
                  aria-label="Ordenar por"
                  value={sort.key}
                  onChange={(e) => {
                    const key = e.target.value as SortKey;
                    setSort({ key, dir: COLUMNS.find((c) => c.key === key)!.defaultDir });
                  }}
                  className="w-32 [&_select]:h-7 [&_select]:text-xs"
                >
                  {COLUMNS.map((c) => (
                    <option key={c.key} value={c.key}>
                      {c.label}
                    </option>
                  ))}
                </NativeSelect>
                <Button
                  variant="outline"
                  size="sm"
                  className="w-7 px-0"
                  aria-label={sort.dir === 'asc' ? 'Crescente' : 'Decrescente'}
                  onClick={() => setSort((s) => ({ ...s, dir: s.dir === 'asc' ? 'desc' : 'asc' }))}
                >
                  {sort.dir === 'asc' ? <ArrowUp /> : <ArrowDown />}
                </Button>
              </div>
              {filtersActive && (
                <Button variant="ghost" size="sm" onClick={clearFilters}>
                  <FilterX /> Limpar
                </Button>
              )}
            </div>
          </div>
        </Card>
      </motion.div>

      {/* Tabela */}
      <LoanedOut clubId={bundle.club.id} onOpen={openLoaned} />

      <motion.div variants={fadeUp}>
        <Card className="overflow-hidden px-1.5 sm:px-2">
          <div ref={tableRef} className="scrollbar-thin overflow-y-auto" data-testid="squad-table">
            <div
              role="row"
              className={cn('cf-label sticky top-0 z-[1] hidden items-center gap-2 border-b border-line bg-surface px-2 py-1.5 md:grid', GRID)}
            >
              {COLUMNS.map((c) => {
                const active = sort.key === c.key;
                return (
                  <button
                    key={c.key}
                    type="button"
                    role="columnheader"
                    aria-sort={active ? (sort.dir === 'asc' ? 'ascending' : 'descending') : 'none'}
                    onClick={() => toggleSort(c.key)}
                    className={cn(
                      'group flex items-center gap-0.5 uppercase transition-colors hover:text-fg',
                      c.align === 'right' && 'justify-end',
                      active && 'text-club-accent',
                      c.className,
                    )}
                  >
                    <span className="whitespace-nowrap">{c.label}</span>
                    {active ? (
                      sort.dir === 'asc' ? <ArrowUp className="size-3 shrink-0" /> : <ArrowDown className="size-3 shrink-0" />
                    ) : (
                      <ArrowUpDown className="hidden size-3 shrink-0 opacity-60 group-hover:inline" />
                    )}
                  </button>
                );
              })}
            </div>
            {rows.length === 0 ? (
              <div className="grid place-items-center gap-2 py-10 text-center text-sm text-fg-muted">
                <Users className="size-6 text-fg-subtle" />
                Nenhum jogador com esses filtros.
                <Button variant="outline" size="sm" onClick={clearFilters}>
                  Limpar filtros
                </Button>
              </div>
            ) : (
              <ul className="divide-y divide-line/40 py-0.5">
                <AnimatePresence initial={false} mode="popLayout">
                  {rows.map((p, i) => (
                    <SquadRow
                      key={p.id}
                      player={p}
                      index={i}
                      status={statusOf(lineup, p.id)}
                      country={countries.get(p.nationalityId)}
                      traits={traits}
                      availability={statusMap.get(p.id)}
                      forSale={listed.has(p.id)}
                      contract={contracts.get(p.id)}
                      stats={seasonStats.get(p.id)}
                      loanMonths={loanListed.ids.has(p.id) ? (loanListed.months[p.id] ?? 0) : undefined}
                      onOpen={() => setSelectedId(p.id)}
                    />
                  ))}
                </AnimatePresence>
              </ul>
            )}
          </div>
        </Card>
      </motion.div>

      <PlayerDrawer
        player={selected}
        onClose={closeDrawer}
        countries={countries}
        traits={traits}
        actions={selected ? (
          <div className="flex flex-wrap items-center gap-2">
            <ListForSaleButton playerId={selected.id} />
            <LoanOfferButton playerId={selected.id} />
            <ContractRenew player={selected} clubId={bundle.club.id} />
          </div>
        ) : undefined}
      />
      <PlayerDrawer
        player={loaned}
        onClose={() => setLoanedId(null)}
        countries={countries}
        traits={traits}
        actions={loaned && season ? (
          <>
            <LoanInfo season={season} clubId={bundle.club.id} player={loaned} />
            <ContractRenew player={loaned} clubId={bundle.club.id} />
          </>
        ) : undefined}
      />
    </motion.div>
  );
}

/** Número-chave compacto do cabeçalho (rótulo 10px + valor 13px numa pílula de 28px). */
function Kpi({ label, value }: { label: string; value: string }) {
  return (
    <span className="inline-flex h-7 shrink-0 items-center gap-1.5 rounded-md border border-line bg-surface-2/60 px-2 whitespace-nowrap">
      <span className="cf-label">{label}</span>
      <span className="tabular text-[13px] font-bold text-fg">{value}</span>
    </span>
  );
}

function SquadRow({
  player: p,
  index,
  status,
  country,
  traits,
  availability,
  forSale,
  loanMonths,
  contract,
  stats,
  onOpen,
}: {
  player: Player;
  index: number;
  status: LineupStatus;
  country: Country | undefined;
  traits: Map<number, Trait>;
  availability?: PlayerStatus;
  forSale?: boolean;
  /** na lista de empréstimo (duração pedida; 0 = sem prazo) */
  loanMonths?: number;
  contract?: { end: string; months: number } | null;
  stats?: { games: number; goals: number; assists: number };
  onOpen: () => void;
}) {
  const delay = Math.min(index, 18) * 0.012;
  const traitText = p.traits.map((t) => traits.get(t)?.label).filter(Boolean).join(' · ');
  // detalhes secundários no tooltip (antes: 2ª linha de cada jogador)
  const tip = [`${p.name} — ${p.age} anos · ${country?.name ?? '—'} · ${p.side === 'L' ? 'canhoto' : 'destro'}`, `Overall ${p.overall} · potencial ${p.potential}`, traitText && `Características: ${traitText}`, `Salário ${fmtMoney(p.wage)}/mês · valor ${fmtMoney(p.value)}`]
    .filter(Boolean)
    .join('\n');
  return (
    <motion.li
      layout="position"
      initial={{ opacity: 0, y: 4 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.98 }}
      transition={{ duration: 0.25, delay, ease: EASE_OUT, layout: { duration: 0.3, ease: EASE_OUT } }}
    >
      <button
        type="button"
        onClick={onOpen}
        title={tip}
        className={cn('cf-row grid w-full cursor-pointer items-center gap-2 px-2 py-1 text-left transition-colors focus-visible:bg-surface-2/70 focus-visible:outline-none md:h-9 md:py-0', GRID)}
      >
        <PositionChip position={p.position} foot={p.side} />
        <div className="min-w-0">
          <div className="flex min-w-0 items-center gap-1.5">
            <span className="truncate text-body font-semibold">{p.name}</span>
            <PlayerFlags player={p} />
            <AvailabilityBadges status={availability} />
            {forSale && <ForSaleBadge />}
            {loanMonths !== undefined && <LoanListBadge months={loanMonths || undefined} />}
            <StaminaBar value={availability?.fitness ?? 100} className="ml-auto hidden w-12 shrink-0 md:inline-flex" />
          </div>
          {/* mobile: idade, país e stamina numa 2ª linha curta */}
          <div className="mt-0.5 flex items-center gap-1.5 text-[11px] text-fg-muted md:hidden">
            <Flag country={country} /> <span className="tabular">{p.age}a</span> · pot <span className={potentialClass(p.age, p.overall, p.potential, '')}>{p.potential}</span><DeclineArrow age={p.age} className="ml-0.5" />
            <StaminaBar value={availability?.fitness ?? 100} className="w-12 shrink-0" />
          </div>
        </div>
        <span className="tabular hidden text-right text-[13px] md:block">{p.age}</span>
        <span className="hidden md:flex">
          <Flag country={country} />
        </span>
        <span className="flex justify-end md:justify-start">
          <OvrBadge value={p.overall} size="sm" />
        </span>
        <span className={cn('tabular hidden text-right text-[13px] md:block', potentialClass(p.age, p.overall, p.potential))}>{p.potential}<DeclineArrow age={p.age} className="ml-0.5" /></span>
        <span className="tabular hidden text-right text-[13px] text-fg-muted lg:block" data-testid="squad-games">{stats?.games ?? 0}</span>
        <span className={cn('tabular hidden text-right text-[13px] lg:block', stats?.goals ? 'font-semibold' : 'text-fg-subtle')}>{stats?.goals ?? 0}</span>
        <span className={cn('tabular hidden text-right text-[13px] lg:block', stats?.assists ? 'font-semibold' : 'text-fg-subtle')}>{stats?.assists ?? 0}</span>
        <TraitChips player={p} traits={traits} className="hidden flex-nowrap overflow-hidden xl:flex" />
        <span className="tabular hidden text-right text-[13px] text-fg-muted lg:block">{fmtMoney(p.wage)}</span>
        <span className="tabular hidden text-right text-[13px] text-fg-muted lg:block">{fmtMoney(p.value)}</span>
        <span className={cn('tabular hidden text-right text-[12px] lg:block', contract ? contractTone(contract.months) : 'text-fg-subtle')} title={contract ? `Contrato até ${fmtDate(contract.end)} (${monthsLabel(contract.months)})` : 'Emprestado ao seu clube'} data-testid="squad-contract">
          {contract ? fmtDate(contract.end, { month: 'short', year: 'numeric' }).replace(' de ', '/').replace('.', '') : 'empr.'}
        </span>
        <span className="flex justify-end md:justify-start">
          <StatusChip status={status} compact className="md:hidden" />
          <StatusChip status={status} className="hidden md:inline-flex" />
        </span>
      </button>
    </motion.li>
  );
}
function sortPlayers(
  players: Player[],
  key: SortKey,
  dir: Dir,
  ctx: { lineup: ReturnType<typeof useGame.getState>['lineup']; countries: Map<number, Country>; traits: Map<number, Trait>; contracts: Map<string, { end: string; months: number } | null>; seasonStats: Map<string, { games: number; goals: number; assists: number }> },
): Player[] {
  const m = dir === 'asc' ? 1 : -1;
  const statusRank = (p: Player) => {
    const s = statusOf(ctx.lineup, p.id);
    if (s === 'starter') return ctx.lineup!.starters.indexOf(p.id);
    if (s === 'bench') return 100 + ctx.lineup!.bench.indexOf(p.id);
    return 1000;
  };
  const val = (p: Player): number | string => {
    switch (key) {
      case 'position':
        return POSITION_ORDER.indexOf(p.position);
      case 'name':
        return p.name;
      case 'age':
        return p.age;
      case 'nationality':
        return ctx.countries.get(p.nationalityId)?.name ?? '';
      case 'overall':
        return p.overall;
      case 'potential':
        return p.potential;
      case 'traits':
        return p.traits.length;
      case 'wage':
        return p.wage;
      case 'value':
        return p.value;
      case 'games':
        return ctx.seasonStats.get(p.id)?.games ?? 0;
      case 'goals':
        return ctx.seasonStats.get(p.id)?.goals ?? 0;
      case 'assists':
        return ctx.seasonStats.get(p.id)?.assists ?? 0;
      case 'contract':
        return ctx.contracts.get(p.id)?.months ?? 999;
      case 'status':
        return statusRank(p);
    }
  };
  return [...players].sort((a, b) => {
    const va = val(a);
    const vb = val(b);
    const d = typeof va === 'string' ? va.localeCompare(vb as string, 'pt-BR') : va - (vb as number);
    return d * m || b.overall - a.overall || a.name.localeCompare(b.name, 'pt-BR');
  });
}

/** (19/11) Seus jogadores emprestados a outros clubes e quando voltam (some se não houver nenhum). */
function LoanedOut({ clubId, onOpen }: { clubId: string; onOpen: (id: string) => void }) {
  const season = useSeason((s) => s.save?.season);
  const clubMeta = useClubMeta();
  const m = season?.market;
  const out = useMemo(
    () => (season ? loansOf(season, clubId).outgoing : [])
      .map((id) => ({ id, c: m!.contracts[id], name: m!.players[id]?.name ?? id, holder: m!.moves[id] }))
      .sort((a, b) => (a.c.loanUntil ?? '').localeCompare(b.c.loanUntil ?? '')),
    [season, clubId, m],
  );
  if (!out.length) return null;
  return (
    <motion.div variants={fadeUp}>
      <Card className="px-3 py-2" data-testid="loaned-out">
        <div className="mb-1 text-[11px] font-semibold tracking-wider text-fg-muted uppercase">Emprestados ({out.length})</div>
        <ul className="flex flex-wrap gap-x-4 gap-y-1 text-sm">
          {out.map(({ id, c, name, holder }) => (
            <li key={id} className="flex min-w-0 items-center gap-1.5" data-testid="loaned-out-row">
              {/* (02/12) clicar abre a ficha com a evolução no empréstimo e o contrato */}
              <button type="button" onClick={() => onOpen(id)} className="cursor-pointer truncate font-semibold underline-offset-2 hover:text-club-accent hover:underline" title={`Ver evolução e contrato de ${name}`}>
                {name}
              </button>
              <span className="text-fg-subtle">→</span>
              {holder ? <ClubMini id={holder} meta={clubMeta} withName className="max-w-[10rem] text-[12px]" /> : null}
              <span className="text-[11px] whitespace-nowrap text-fg-muted">volta em {c.loanUntil ? fmtDate(c.loanUntil) : '—'}</span>
            </li>
          ))}
        </ul>
      </Card>
    </motion.div>
  );
}

/** (02/12) Empréstimo de um jogador seu: evolução desde que saiu e o contrato (com você e com quem o recebeu). */
function LoanInfo({ season, clubId, player }: { season: SeasonState; clubId: string; player: Player }) {
  const m = season.market;
  const k = m?.contracts[player.id];
  const holder = m?.moves[player.id];
  // overall na saída: o registro do empréstimo (ou a foto do mercado)
  const out = m?.history.find((r) => r.playerId === player.id && r.kind === 'loan' && r.fromClubId === clubId);
  const ovr0 = out?.overall ?? m?.players[player.id]?.overall ?? player.overall;
  const since = out?.date ?? k?.since;
  const gain = player.overall - ovr0;
  const own = contractInfo(season, player, clubId);
  const actions = useMarketActions();
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  // (17/12) chamar de volta a qualquer momento
  const recall = () => {
    setBusy(true);
    void actions.recall(player.id).then((r) => {
      setBusy(false);
      setMsg(r.error ? { ok: false, text: r.error } : { ok: true, text: `${player.name} voltou para o elenco.` });
    });
  };
  return (
    <div className="basis-full space-y-2 text-xs" data-testid="loan-info">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
        <span className="text-fg-muted">Saiu{since ? ` em ${fmtDate(since)}` : ''} com</span>
        <b className="tabular">{ovr0}</b>
        <span className="text-fg-subtle">→ hoje</span>
        <b className="tabular">{player.overall}</b>
        <span className={cn('tabular font-bold', gain > 0 ? 'text-success' : gain < 0 ? 'text-danger' : 'text-fg-muted')}>{gain > 0 ? `+${gain}` : gain}</span>
        <span className="text-fg-subtle">· potencial {player.potential}</span>
      </div>
      <div className="grid grid-cols-1 gap-1 rounded-xl border border-line bg-surface-2/40 p-2.5 sm:grid-cols-2">
        <div><span className="text-fg-muted">Emprestado ao </span><b>{holder ? clubLabel(holder) : '—'}</b></div>
        <div><span className="text-fg-muted">Volta em </span><b>{k?.loanUntil ? fmtDate(k.loanUntil) : '—'}</b></div>
        <div><span className="text-fg-muted">Contrato com você até </span><b className={own ? contractTone(own.months) : ''}>{own ? fmtDate(own.end) : '—'}</b>{own && <span className="text-fg-subtle"> ({monthsLabel(own.months)})</span>}</div>
        <div><span className="text-fg-muted">Salário </span><b>{fmtMoney(player.wage)}/mês</b><span className="text-fg-subtle"> · {k?.wageShare ?? 100}% pago por eles</span></div>
        {k?.purchaseOption !== undefined && <div className="sm:col-span-2"><span className="text-fg-muted">Opção de compra: </span><b>{fmtMoney(k.purchaseOption)}</b></div>}
      </div>
      {msg && <p className={cn('font-semibold', msg.ok ? 'text-success' : 'text-danger')} role="status">{msg.text}</p>}
      {!msg?.ok && (
        <Button size="sm" variant="outline" disabled={busy || !!actions.blocked} onClick={recall} data-testid="loan-recall">
          <Undo2 /> Chamar de volta agora
        </Button>
      )}
    </div>
  );
}
