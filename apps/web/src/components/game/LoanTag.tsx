/**
 * (10/12) Jogador EMPRESTADO por outro clube: selo nas listas (Mercado, observados) e linha na ficha, com o clube dono
 * e a data de volta. Lê o contrato do mercado da temporada ativa (solo ou online).
 */
import { fmtDate } from '@/lib/format';
import { cn } from '@/lib/utils';
import { useSeason } from '@/store/season';
import { clubLabel } from './status';

export interface LoanInfo {
  /** clube dono do jogador */
  from: string;
  /** data de volta (ISO) */
  until?: string;
}

/** Empréstimo vigente do jogador (null se não está emprestado). `atClubId`: clube onde ele joga agora, se conhecido. */
export function useLoanOf(playerId: string, atClubId?: string | null): LoanInfo | null {
  // seletor devolve texto (estável para o zustand)
  const key = useSeason((s) => {
    const c = s.save?.season.market?.contracts[playerId];
    if (c?.kind !== 'loan' || !c.loanFrom || c.loanFrom === atClubId) return '';
    return `${c.loanFrom}|${c.loanUntil ?? ''}`;
  });
  if (!key) return null;
  const [from, until] = key.split('|');
  return { from, ...(until ? { until } : {}) };
}

export const loanText = (l: LoanInfo) =>
  `Emprestado pelo ${clubLabel(l.from)}${l.until ? ` até ${fmtDate(l.until, { day: '2-digit', month: 'short', year: 'numeric' })}` : ''}`;

/** Selo curto "EMPRESTADO" (com o clube dono e a volta no título). */
export function LoanTag({ loan, className }: { loan: LoanInfo; className?: string }) {
  return (
    <span
      className={cn('shrink-0 rounded bg-[#38bdf8]/15 px-1 text-[9px] font-bold tracking-wide text-[#38bdf8] uppercase', className)}
      title={loanText(loan)}
      data-testid="loan-tag"
    >
      Emprestado
    </span>
  );
}
