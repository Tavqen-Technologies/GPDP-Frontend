# Navigation Architecture — GPDP Frontend

## Configuration-Driven Navigation

All menus are defined centrally in `src/config/navigation.config.ts` (`ROLE_NAVIGATION_CONFIG`) and filtered dynamically by role and RBAC permissions via `getAllowedNavigation(role)` in `src/utils/permissions.ts`.

### Item Properties (`RoleNavigationItem`)

- `id`: Stable menu identifier
- `labelKey`: Translation key in `messages/hi.json` and `messages/en.json`
- `href`: Route constant from `ROUTES` (`src/config/routes.config.ts`)
- `requiredPermissions`: Permissions required to show the item
- `icon`: Icon key mapped by `NavIcon` (`src/components/layouts/shared/nav-icons.tsx`)
- `primaryNav`: Marks top-bar links in `CitizenLayout`
- `isUpcoming`: Prevents dead links for modules scheduled in Phase 02+ by rendering disabled upcoming items with a `"शीघ्र उपलब्ध"` / `"Upcoming"` badge instead of broken links

## Active State & Breadcrumbs

- `isNavItemActive(pathname, href, exactOnly?)` highlights active links consistently for root and nested paths.
- `getBreadcrumbsForPath(role, pathname)` generates localized breadcrumb trails passed to `<Breadcrumb />` inside `DashboardShell`.
- Open redirect protection uses `isSafeInternalPath()` and `sanitizeRedirectPath()` from `src/utils/routes.ts`.
