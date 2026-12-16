# Project Overview — Gram Panchayat Digital Platform (GPDP)

**Organization:** TAVQEN Technologies  
**Scope:** Frontend Web Application (Next.js App Router)

## Purpose

The Gram Panchayat Digital Platform (GPDP) is a citizen-centric, role-based digital governance frontend designed to streamline Gram Panchayat operations, citizen service delivery, transparency, and administrative workflows.

## Scale & Rollout Model

- **User Roles:** 11 distinct user roles spanning citizens, elected representatives, Panchayat administrative staff, technical/audit roles, and supervisory authorities.
- **Feature Flows:** Approximately 110 role-wise feature flows.
- **Delivery Approach:** Incremental, module-by-module development. Each module is designed, implemented, and verified independently before moving to the next phase.

## Core Principles

1. **Hindi-first & English-ready:** All user-facing text is externalized into `messages/hi.json` (default) and `messages/en.json`.
2. **Mobile-first & Low-bandwidth friendly:** Built to work reliably on entry-level Android devices and constrained rural cellular networks.
3. **Accessible UI:** Semantic HTML, keyboard navigation, sufficient contrast, and ARIA-compliant Chakra UI v3 primitives.
4. **Frontend-only in initial phases:** No database, no backend API implementation, and no real auth/OTP/SMS provider in Phase 01; future API contracts will connect via `src/services/` and `src/mocks/` (MSW).
5. **Capacity Goal (1,000 Concurrent Users):** Architecture avoids unnecessary client bundles, server-side singletons across requests, and chatty polling. Actual concurrency/scalability claims will only be made after dedicated load testing in later phases.
