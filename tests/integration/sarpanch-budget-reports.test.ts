// @vitest-environment node
import { afterEach, beforeAll, describe, expect, it } from 'vitest';
import { API_ENDPOINTS } from '@/services/api/endpoints';
import { apiClient, configureApiAuthHooks } from '@/services/api/client';
import { resetIdentityMockDb } from '@/mocks/data/users';
import { getMockDb, resetMockDb } from '@/mocks/data/mock-db';
import { resetSarpanchMockDb } from '@/features/sarpanch/data/sarpanch-mock-db';

let activeSessionId: string | null = null;

function setActiveSession(sessionId: string | null) {
  activeSessionId = sessionId;
  configureApiAuthHooks({
    getToken: () => activeSessionId,
    getExtraHeaders: () => (activeSessionId ? { 'x-mock-session-id': activeSessionId } : null),
  });
}

async function loginSarpanch() {
  const res = await apiClient.post(API_ENDPOINTS.AUTH.STAFF_LOGIN, {
    identifier: 'sarpunch.umarwada@gmail.com',
    password: 'sarpunch@2026',
  });
  setActiveSession(res.data.data.sessionId);
  return res.data.data;
}

describe('Sarpanch Dynamic Budget, Tender, Expenditure & Reports', () => {
  beforeAll(() => {
    apiClient.defaults.adapter = 'fetch';
  });

  afterEach(() => {
    setActiveSession(null);
    resetIdentityMockDb();
    resetMockDb(false);
    resetSarpanchMockDb(false);
  });

  it('starts with zero dummy financial or report values and rejects unauthorized access', async () => {
    await expect(
      apiClient.get(API_ENDPOINTS.SARPANCH.BUDGET, {
        headers: { 'x-mock-user-id': 'anonymous' },
      }),
    ).rejects.toMatchObject({ status: 401 });

    // Citizen cannot access or mutate Sarpanch budget
    const citLogin = await apiClient.post(API_ENDPOINTS.AUTH.CITIZEN_PASSWORD_LOGIN, {
      identifier: 'citizen.umarwada@gmail.com',
      password: 'Citizen@123',
    });
    setActiveSession(citLogin.data.data.sessionId);
    await expect(
      apiClient.post(API_ENDPOINTS.SARPANCH.BUDGET_ALLOCATIONS, {
        title: 'Unauthorized Allocation',
        headId: 'bh-roads',
        proposedAmountLakhs: 10,
      }),
    ).rejects.toMatchObject({ status: 403 });

    await loginSarpanch();
    const budgetRes = await apiClient.get(API_ENDPOINTS.SARPANCH.BUDGET, {
      params: { fy: '2026-27', category: 'ALL' },
    });
    expect(budgetRes.data.data.sanctionedLakhs).toBe(0);
    expect(budgetRes.data.data.spentLakhs).toBe(0);
    expect(budgetRes.data.data.remainingLakhs).toBe(0);
    expect(budgetRes.data.data.utilizationPercent).toBe(0);

    const dashRes = await apiClient.get(API_ENDPOINTS.SARPANCH.DASHBOARD, {
      params: { period: 'nov-2026', ward: 'ALL' },
    });
    expect(dashRes.data.data.stats.openComplaints).toBe(0);
    expect(dashRes.data.data.stats.totalBudgetLakhs).toBe(0);

    const reportsRes = await apiClient.get(API_ENDPOINTS.SARPANCH.REPORTS, {
      params: { ward: 'ALL', module: 'COMPLAINTS', period: 'DEC-2026' },
    });
    expect(reportsRes.data.data.summary.previouslyOpen).toBe(0);
    expect(reportsRes.data.data.summary.newComplaints).toBe(0);
    expect(reportsRes.data.data.summary.resolved).toBe(0);
    expect(reportsRes.data.data.summary.currentlyOpen).toBe(0);
  });

  it('creates, approves, and tracks budgets, tenders, expenditures, overspending, and FY/head filters', async () => {
    await loginSarpanch();

    // 1. Propose budget allocation (must remain PROPOSED with 0 sanctioned until approved)
    const propRes = await apiClient.post(API_ENDPOINTS.SARPANCH.BUDGET_ALLOCATIONS, {
      financialYear: '2026-27',
      title: 'Ward 04 CC Road Construction',
      headId: 'bh-roads',
      fundingSource: '15th Finance Commission',
      proposedAmountLakhs: 10,
      wardNumber: '04',
    });
    expect(propRes.status).toBe(201);
    const budgetId = propRes.data.data.id;
    expect(propRes.data.data.status).toBe('PROPOSED');
    expect(propRes.data.data.sanctionedAmountLakhs).toBe(0);

    const beforeApproval = await apiClient.get(API_ENDPOINTS.SARPANCH.BUDGET, {
      params: { fy: '2026-27', category: 'ALL' },
    });
    expect(beforeApproval.data.data.sanctionedLakhs).toBe(0);

    // 2. Approve allocation -> updates sanctioned totals & Citizen Financial Transparency
    const approveRes = await apiClient.post(
      API_ENDPOINTS.SARPANCH.BUDGET_ALLOCATION_DECISION(budgetId),
      { decision: 'APPROVED', sanctionedAmountLakhs: 10 },
    );
    expect(approveRes.data.data.status).toBe('APPROVED');
    expect(approveRes.data.data.sanctionedAmountLakhs).toBe(10);
    expect(
      getMockDb().financialEntries.some((f) => f.id === `fin-bud-${budgetId}` && f.type === 'ALLOCATION'),
    ).toBe(true);

    // 3. Create tender linked to budget
    const tenderRes = await apiClient.post(API_ENDPOINTS.SARPANCH.BUDGET_TENDERS, {
      financialYear: '2026-27',
      title: 'CC Road Tender Package 1',
      workCategory: 'Roads',
      linkedBudgetId: budgetId,
      wardNumber: '04',
      estimatedCostLakhs: 9.5,
      contractorName: 'Balaghat Infra',
    });
    expect(tenderRes.status).toBe(201);
    const tenderId = tenderRes.data.data.id;

    // 4. Record expenditure (PENDING -> does not count toward spentLakhs; duplicate bill -> 409)
    const expRes = await apiClient.post(API_ENDPOINTS.SARPANCH.BUDGET_EXPENDITURES, {
      financialYear: '2026-27',
      budgetId,
      tenderId,
      description: 'First Running Bill',
      amountLakhs: 4,
      billRefNo: 'BILL-2026-001',
      transactionDate: '2026-12-20',
    });
    expect(expRes.status).toBe(201);
    const expId = expRes.data.data.id;

    await expect(
      apiClient.post(API_ENDPOINTS.SARPANCH.BUDGET_EXPENDITURES, {
        financialYear: '2026-27',
        budgetId,
        description: 'Duplicate Bill',
        amountLakhs: 2,
        billRefNo: 'BILL-2026-001',
        transactionDate: '2026-12-21',
      }),
    ).rejects.toMatchObject({ status: 409 });

    const beforeExpApprove = await apiClient.get(API_ENDPOINTS.SARPANCH.BUDGET, {
      params: { fy: '2026-27', category: 'ALL' },
    });
    expect(beforeExpApprove.data.data.spentLakhs).toBe(0);

    // 5. Approve expenditure -> spentLakhs=4, remainingLakhs=6, utilizationPercent=40
    await apiClient.post(API_ENDPOINTS.SARPANCH.BUDGET_EXPENDITURE_DECISION(expId), {
      decision: 'APPROVED',
    });
    const afterExpApprove = await apiClient.get(API_ENDPOINTS.SARPANCH.BUDGET, {
      params: { fy: '2026-27', category: 'bh-roads' },
    });
    expect(afterExpApprove.data.data.sanctionedLakhs).toBe(10);
    expect(afterExpApprove.data.data.spentLakhs).toBe(4);
    expect(afterExpApprove.data.data.remainingLakhs).toBe(6);
    expect(afterExpApprove.data.data.utilizationPercent).toBe(40);
    expect(afterExpApprove.data.data.isOverspent).toBe(false);

    // FY 2025-26 filter must remain isolated (0)
    const fy25 = await apiClient.get(API_ENDPOINTS.SARPANCH.BUDGET, {
      params: { fy: '2025-26', category: 'ALL' },
    });
    expect(fy25.data.data.sanctionedLakhs).toBe(0);

    // 6. Overspending condition (4 + 8 = 12 > 10)
    const exp2 = await apiClient.post(API_ENDPOINTS.SARPANCH.BUDGET_EXPENDITURES, {
      financialYear: '2026-27',
      budgetId,
      description: 'Final Bill With Extra Work',
      amountLakhs: 8,
      billRefNo: 'BILL-2026-002',
      transactionDate: '2026-12-25',
    });
    await apiClient.post(API_ENDPOINTS.SARPANCH.BUDGET_EXPENDITURE_DECISION(exp2.data.data.id), {
      decision: 'APPROVED',
    });
    const overspentRes = await apiClient.get(API_ENDPOINTS.SARPANCH.BUDGET, {
      params: { fy: '2026-27', category: 'ALL' },
    });
    expect(overspentRes.data.data.spentLakhs).toBe(12);
    expect(overspentRes.data.data.remainingLakhs).toBe(-2);
    expect(overspentRes.data.data.utilizationPercent).toBe(120);
    expect(overspentRes.data.data.isOverspent).toBe(true);
  });

  it('calculates previous open complaints and report rows dynamically from persisted complaints', async () => {
    const citLogin = await apiClient.post(API_ENDPOINTS.AUTH.CITIZEN_PASSWORD_LOGIN, {
      identifier: 'citizen.umarwada@gmail.com',
      password: 'Citizen@123',
    });
    setActiveSession(citLogin.data.data.sessionId);

    const c1 = await apiClient.post(API_ENDPOINTS.COMPLAINTS.CREATE, {
      title: 'Earlier unresolved complaint',
      description: 'Created in Nov 2026 and still unresolved in Dec 2026.',
      category: 'WATER',
      wardNumber: '04',
    });
    // Backdate complaint 1 to November 2026 so it counts as previouslyOpen in DEC-2026
    const db = getMockDb();
    const rec = db.complaints.find((c) => c.id === c1.data.data.id);
    if (rec) rec.createdAt = '2026-11-15T10:00:00.000Z';

    await loginSarpanch();
    const decReport = await apiClient.get(API_ENDPOINTS.SARPANCH.REPORTS, {
      params: { ward: '04', module: 'COMPLAINTS', period: 'DEC-2026' },
    });
    expect(decReport.data.data.summary.previouslyOpen).toBe(1);
    expect(decReport.data.data.summary.currentlyOpen).toBe(1);
    expect(decReport.data.data.tableRows).toHaveLength(1);
  });
});
