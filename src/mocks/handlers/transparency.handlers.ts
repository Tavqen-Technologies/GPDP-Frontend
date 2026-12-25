import { http } from 'msw';
import type { FinancialEntry, FinancialSummary } from '@/types';
import { getMockDb } from '../data/mock-db';
import { applySimulationMode, resolveSimulationMode } from '../fixtures/simulation';
import {
  apiPattern,
  applyListQuery,
  emptyPaginatedResponse,
  getRouteParam,
  jsonOk,
} from '../utils/mock-helpers';

/**
 * Exact integer-paise decimal string math so currency totals never suffer floating-point drift.
 */
export function parseDecimalToPaise(value: string): bigint {
  const cleaned = value.trim();
  const negative = cleaned.startsWith('-');
  const unsigned = negative ? cleaned.slice(1) : cleaned;
  const [wholePart = '0', fracPart = '0'] = unsigned.split('.');
  const paddedFrac = (fracPart + '00').slice(0, 2);
  const paise = BigInt(wholePart || '0') * BigInt(100) + BigInt(paddedFrac || '0');
  return negative ? -paise : paise;
}

export function formatPaiseToDecimal(paise: bigint): string {
  const negative = paise < BigInt(0);
  const abs = negative ? -paise : paise;
  const whole = abs / BigInt(100);
  const frac = (abs % BigInt(100)).toString().padStart(2, '0');
  return `${negative ? '-' : ''}${whole.toString()}.${frac}`;
}

export function sumDecimalStrings(values: readonly string[]): string {
  let total = BigInt(0);
  for (const val of values) {
    total += parseDecimalToPaise(val);
  }
  return formatPaiseToDecimal(total);
}

export function subtractDecimalStrings(a: string, b: string): string {
  const diff = parseDecimalToPaise(a) - parseDecimalToPaise(b);
  return formatPaiseToDecimal(diff);
}

function buildSummaryForYear(entries: readonly FinancialEntry[], financialYear: string): FinancialSummary {
  const fyEntries = entries.filter((e) => e.financialYear === financialYear);
  const receipts = fyEntries.filter((e) => e.type === 'RECEIPT');
  const allocations = fyEntries.filter((e) => e.type === 'ALLOCATION');
  // Expenditure includes reversals (which store negative decimal strings like "-35000.00")
  const expenditures = fyEntries.filter((e) => e.type === 'EXPENDITURE' || e.type === 'REVERSAL');

  const totalReceivedDecimal = sumDecimalStrings(receipts.map((r) => r.amountDecimal));
  const totalAllocatedDecimal = sumDecimalStrings(allocations.map((a) => a.amountDecimal));
  const totalExpenditureDecimal = sumDecimalStrings(expenditures.map((e) => e.amountDecimal));

  const receivedPaise = parseDecimalToPaise(totalReceivedDecimal);
  const allocatedPaise = parseDecimalToPaise(totalAllocatedDecimal);
  const spentPaise = parseDecimalToPaise(totalExpenditureDecimal);
  const unallocatedPaise = receivedPaise > allocatedPaise ? receivedPaise - allocatedPaise : BigInt(0);
  const availablePaise = receivedPaise - spentPaise;

  const utilizationPercent =
    receivedPaise > BigInt(0)
      ? Math.min(100, Math.round(Number((spentPaise * BigInt(100)) / receivedPaise)))
      : 0;

  // Group category breakdown
  const catMap = new Map<string, { label: FinancialEntry['category']; alloc: bigint; spent: bigint }>();
  for (const entry of [...allocations, ...expenditures]) {
    const key = entry.category.en;
    const prev = catMap.get(key) ?? { label: entry.category, alloc: BigInt(0), spent: BigInt(0) };
    const p = parseDecimalToPaise(entry.amountDecimal);
    if (entry.type === 'ALLOCATION') prev.alloc += p;
    else prev.spent += p;
    catMap.set(key, prev);
  }

  const categoryBreakdown = Array.from(catMap.values()).map((c) => {
    const denom = c.alloc > BigInt(0) ? c.alloc : receivedPaise;
    const pct = denom > BigInt(0) ? Math.min(100, Math.round(Number((c.spent * BigInt(100)) / denom))) : 0;
    return {
      category: c.label,
      allocatedDecimal: formatPaiseToDecimal(c.alloc),
      spentDecimal: formatPaiseToDecimal(c.spent),
      percent: pct,
    };
  });

  // Project-wise financial summary
  const projMap = new Map<
    string,
    { projectId: string; workCode: string; projectName: NonNullable<FinancialEntry['projectName']>; alloc: bigint; spent: bigint }
  >();
  for (const entry of [...allocations, ...expenditures]) {
    if (!entry.projectId || !entry.projectName) continue;
    const prev = projMap.get(entry.projectId) ?? {
      projectId: entry.projectId,
      workCode: entry.projectCode ?? entry.projectId,
      projectName: entry.projectName,
      alloc: BigInt(0),
      spent: BigInt(0),
    };
    const p = parseDecimalToPaise(entry.amountDecimal);
    if (entry.type === 'ALLOCATION') prev.alloc += p;
    else prev.spent += p;
    projMap.set(entry.projectId, prev);
  }

  const projectExpenditureBreakdown = Array.from(projMap.values()).map((proj) => ({
    projectId: proj.projectId,
    workCode: proj.workCode,
    projectName: proj.projectName,
    allocatedDecimal: formatPaiseToDecimal(proj.alloc),
    spentDecimal: formatPaiseToDecimal(proj.spent),
    utilizationPercent:
      proj.alloc > BigInt(0) ? Math.min(100, Math.round(Number((proj.spent * BigInt(100)) / proj.alloc))) : 0,
  }));

  const quarterBuckets: Array<{ label: { hi: string; en: string }; rec: bigint; spent: bigint }> = [
    { label: { hi: 'Q1 (अप्रैल–जून)', en: 'Q1 (Apr–Jun)' }, rec: BigInt(0), spent: BigInt(0) },
    { label: { hi: 'Q2 (जुलाई–सित.)', en: 'Q2 (Jul–Sep)' }, rec: BigInt(0), spent: BigInt(0) },
    { label: { hi: 'Q3 (अक्टू.–दिस.)', en: 'Q3 (Oct–Dec)' }, rec: BigInt(0), spent: BigInt(0) },
    { label: { hi: 'Q4 (जन.–मार्च)', en: 'Q4 (Jan–Mar)' }, rec: BigInt(0), spent: BigInt(0) },
  ];
  for (const entry of fyEntries) {
    const month = new Date(entry.entryDate).getUTCMonth() + 1;
    const qIdx = month >= 4 && month <= 6 ? 0 : month >= 7 && month <= 9 ? 1 : month >= 10 && month <= 12 ? 2 : 3;
    const amt = parseDecimalToPaise(entry.amountDecimal);
    if (entry.type === 'RECEIPT') quarterBuckets[qIdx]!.rec += amt;
    if (entry.type === 'EXPENDITURE' || entry.type === 'REVERSAL') quarterBuckets[qIdx]!.spent += amt;
  }

  return {
    financialYear,
    totalReceivedDecimal,
    totalAllocatedDecimal,
    totalExpenditureDecimal,
    unallocatedFundsDecimal: formatPaiseToDecimal(unallocatedPaise),
    availableBalanceDecimal: formatPaiseToDecimal(availablePaise),
    utilizationPercent,
    isSystemRecordedOnly: true,
    receivedVsSpentSeries: quarterBuckets.map((q) => ({
      quarterLabel: q.label,
      receivedDecimal: formatPaiseToDecimal(q.rec),
      spentDecimal: formatPaiseToDecimal(q.spent),
    })),
    categoryBreakdown,
    projectExpenditureBreakdown,
  };
}

export const transparencyHandlers = [
  http.get(apiPattern('/public/p/:code/transparency/summary'), async ({ request }) => {
    const simulated = await applySimulationMode(resolveSimulationMode(request.url));
    if (simulated) return simulated;

    const url = new URL(request.url);
    const fy = url.searchParams.get('fy') || '2025-26';
    const db = getMockDb();
    return jsonOk(buildSummaryForYear(db.financialEntries, fy));
  }),

  http.get(apiPattern('/public/p/:code/transparency/receipts'), async ({ request }) => {
    const mode = resolveSimulationMode(request.url);
    const simulated = await applySimulationMode(mode);
    if (simulated) return simulated;
    if (mode === 'empty') return jsonOk(emptyPaginatedResponse());

    const db = getMockDb();
    const result = applyListQuery(
      db.financialEntries.filter((e) => e.type === 'RECEIPT'),
      request.url,
      {
        getSearchText: (e) => `${e.entryNumber} ${e.source.hi} ${e.source.en} ${e.purpose.hi} ${e.purpose.en}`,
        filterPredicate: (e, params) => {
          const fy = params.get('fy');
          if (fy && e.financialYear !== fy) return false;
          return true;
        },
        getSortValue: (e) => e.entryDate,
      },
    );
    return jsonOk(result);
  }),

  http.get(apiPattern('/public/p/:code/transparency/allocations'), async ({ request }) => {
    const mode = resolveSimulationMode(request.url);
    const simulated = await applySimulationMode(mode);
    if (simulated) return simulated;
    if (mode === 'empty') return jsonOk(emptyPaginatedResponse());

    const db = getMockDb();
    const result = applyListQuery(
      db.financialEntries.filter((e) => e.type === 'ALLOCATION'),
      request.url,
      {
        getSearchText: (e) =>
          `${e.entryNumber} ${e.purpose.hi} ${e.purpose.en} ${e.projectCode ?? ''} ${e.category.en}`,
        filterPredicate: (e, params) => {
          const fy = params.get('fy');
          if (fy && e.financialYear !== fy) return false;
          return true;
        },
        getSortValue: (e) => e.entryDate,
      },
    );
    return jsonOk(result);
  }),

  http.get(apiPattern('/public/p/:code/transparency/expenditures'), async ({ request }) => {
    const mode = resolveSimulationMode(request.url);
    const simulated = await applySimulationMode(mode);
    if (simulated) return simulated;
    if (mode === 'empty') return jsonOk(emptyPaginatedResponse());

    const db = getMockDb();
    const result = applyListQuery(
      db.financialEntries.filter((e) => e.type === 'EXPENDITURE' || e.type === 'REVERSAL'),
      request.url,
      {
        getSearchText: (e) =>
          `${e.entryNumber} ${e.purpose.hi} ${e.purpose.en} ${e.projectCode ?? ''} ${e.reversesEntryNumber ?? ''}`,
        filterPredicate: (e, params) => {
          const fy = params.get('fy');
          if (fy && e.financialYear !== fy) return false;
          const type = params.get('entryType');
          if (type && e.type !== type) return false;
          return true;
        },
        getSortValue: (e) => e.entryDate,
      },
    );
    return jsonOk(result);
  }),

  http.get(apiPattern('/public/p/:code/transparency/documents'), async ({ request }) => {
    const mode = resolveSimulationMode(request.url);
    const simulated = await applySimulationMode(mode);
    if (simulated) return simulated;
    if (mode === 'empty') return jsonOk(emptyPaginatedResponse());

    const db = getMockDb();
    const result = applyListQuery(db.financialDocuments, request.url, {
      getSearchText: (d) => `${d.title.hi} ${d.title.en} ${d.category.hi} ${d.category.en}`,
      filterPredicate: (d, params) => {
        const fy = params.get('fy');
        if (fy && d.financialYear !== fy) return false;
        return true;
      },
      getSortValue: (d) => d.publishedAt,
    });
    return jsonOk(result);
  }),

  http.get(apiPattern('/public/p/:code/transparency/works/:workId'), async ({ params, request }) => {
    const simulated = await applySimulationMode(resolveSimulationMode(request.url));
    if (simulated) return simulated;

    const workId = getRouteParam(params, 'workId', 1);
    const db = getMockDb();
    const entries = db.financialEntries.filter((e) => e.projectId === workId);
    const allocatedDecimal = sumDecimalStrings(
      entries.filter((e) => e.type === 'ALLOCATION').map((e) => e.amountDecimal),
    );
    const expenditureDecimal = sumDecimalStrings(
      entries.filter((e) => e.type === 'EXPENDITURE' || e.type === 'REVERSAL').map((e) => e.amountDecimal),
    );
    return jsonOk({
      projectId: workId,
      allocatedDecimal,
      expenditureDecimal,
      balanceDecimal: subtractDecimalStrings(allocatedDecimal, expenditureDecimal),
      entries,
    });
  }),
];
