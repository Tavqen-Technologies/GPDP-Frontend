import { APP_CONFIG } from '@/config/app.config';
import { API_ENDPOINTS } from '@/services/api/endpoints';
import { apiGet } from '@/services/api/request';
import type { PaginatedResponse } from '@/services/api/types';
import type { FinancialDocument, FinancialEntry, FinancialSummary } from '@/types';

const pCode = () => APP_CONFIG.activeVillage.code;

export const transparencyService = {
  getSummary: (fy: string) =>
    apiGet<FinancialSummary>(API_ENDPOINTS.PUBLIC.TRANSPARENCY_SUMMARY(pCode()), {
      params: { fy },
    }),

  getReceipts: (params: { fy: string; page?: number; limit?: number; search?: string }) =>
    apiGet<PaginatedResponse<FinancialEntry>>(API_ENDPOINTS.PUBLIC.TRANSPARENCY_RECEIPTS(pCode()), {
      params,
    }),

  getAllocations: (params: { fy: string; page?: number; limit?: number; search?: string }) =>
    apiGet<PaginatedResponse<FinancialEntry>>(
      API_ENDPOINTS.PUBLIC.TRANSPARENCY_ALLOCATIONS(pCode()),
      { params },
    ),

  getExpenditures: (params: {
    fy: string;
    page?: number;
    limit?: number;
    search?: string;
    entryType?: string;
  }) =>
    apiGet<PaginatedResponse<FinancialEntry>>(
      API_ENDPOINTS.PUBLIC.TRANSPARENCY_EXPENDITURES(pCode()),
      { params },
    ),

  getDocuments: (params: { fy: string; page?: number; limit?: number; search?: string }) =>
    apiGet<PaginatedResponse<FinancialDocument>>(
      API_ENDPOINTS.PUBLIC.TRANSPARENCY_DOCUMENTS(pCode()),
      { params },
    ),
};
