#tpma-hosts

**Getting started:** see [QUICKSTART.md](./QUICKSTART.md).

| Date       | Project            | Repo       | Git tag                | npm version | Notes |
|------------|--------------------|------------|------------------------|-------------|-------|
| 2026-12-09 | @tpma/auth         | tpma-libs  |                        | 0.1.2       | Logout, user synced on renew, offline_access warning silenced |
| 2026-12-09 | customer-host      | tpma-hosts |                        | —           | Auth wired, /catalog public, logout button |
| 2026-12-09 | admin-host         | tpma-hosts |                        | —           | Auth wired, /ops guarded, logout button |
| 2026-12-09 | property-catalog   | tpma-mfes  |                        | —           | Exposes ./Routes |
| 2026-12-09 | property-ops       | tpma-mfes  |                        | —           | Exposes ./Routes |
| 2026-12-10 | @tpma/auth         | tpma-libs  |                        | 0.3.0       | 0.2.0: bearer interceptor via secureRoutes; 0.3.0: entitlements signal, hasEntitlement, entitlementGuard; Sonar dup fixed |
| 2026-12-10 | tpma-api           | tpma-api   |                        | —           | New NestJS + Apollo API: jose JWT guard (issuer + tpma-api audience), health and me queries; Sonar passing |
| 2026-12-10 | customer-host      | tpma-hosts |                        | —           | @tpma/auth 0.3.0, me loads entitlements; Sonar coverage/dup fixed, e2e excluded |
| 2026-12-10 | admin-host         | tpma-hosts |                        | —           | @tpma/auth 0.3.0, entitlementGuard tested (reports:read in, payment:create to /forbidden) |
| 2026-12-10 | property-catalog   | tpma-mfes  |                        | —           | Sonar LCOV coverage config; repo made public |
| 2026-12-10 | property-ops       | tpma-mfes  |                        | —           | Sonar LCOV coverage config |
| 2026-12-10 | keycloak (infra)   | tpma-hosts |                        | —           | 10 demo personas across palmetto-pearl and havenwood; data now persisted to h2-backup bind mount |
| 2026-12-11 | @tpma/auth         | tpma-libs  | auth@0.4.0             | 0.4.0       | Multi-arg entitlementGuard, removed roleGuard |
| 2026-12-11 | property-catalog   | tpma-mfes  | property-catalog@0.1.0 | —           | @tpma/auth 0.4.0; guarded child routes /catalog/lease (lease:read) and /catalog/statements (statement:read) |
| 2026-12-11 | property-ops       | tpma-mfes  | property-ops@0.1.0     | —           | @tpma/auth 0.4.0; guarded child routes /ops (property:read), /ops/maintenance (maintenance:update), /ops/reports (reports:read) |
| 2026-12-11 | customer-host      | tpma-hosts | customer-host@0.1.0    | —           | @tpma/auth 0.4.0; entitlement-aware nav links |
| 2026-12-11 | admin-host         | tpma-hosts | admin-host@0.1.0       | —           | @tpma/auth 0.4.0; /ops parent route on authGuard only, entitlement-aware nav links |
| 2026-12-11 | tpma-api           | tpma-api   | api@0.1.0              | —           | Shared entitlements.ts, @RequireEntitlement() + EntitlementsGuard, reportsSummary verified for 401/403/200 |
| 2026-12-12 | @tpma/ui           | tpma-libs  | ui@0.1.3               | 0.1.3       | Published @tpma/ui (CSS colour tokens in themes.css, OrgThemeService, TpmaButton, TpmaBadge, TpmaCard) |
| 2026-12-12 | @tpma/flags        | tpma-libs  | flags@0.1.0            | 0.1.0       | Published @tpma/flags (FeatureFlagsService with HttpClient + graphql-ws live subscriptions) |
| 2026-12-12 | customer-host      | tpma-hosts | customer-host@0.2.0    | —           | Tailwind + @tpma/ui shell, org theming via OrgThemeService; wired @tpma/flags live subscription |
| 2026-12-12 | admin-host         | tpma-hosts | admin-host@0.2.0       | —           | Angular Material (~22.2.0) toolbar shell + multi-org switcher; wired @tpma/flags + Flags nav link |
| 2026-12-12 | keycloak (infra)   | tpma-hosts |                        | —           | Mounted ./themes; custom Flowbite + Tailwind v4 tpma-customer login theme assigned to tpma-customer-host |
| 2026-12-12 | property-catalog   | tpma-mfes  | property-catalog@0.2.0 | —           | TPMA landing + /catalog/:org live theme switching, /catalog/lease (Pay Rent), /catalog/statements; wired live @tpma/flags |
| 2026-12-12 | property-ops       | tpma-mfes  | property-ops@0.2.0     | —           | Angular Material /ops table, /ops/maintenance queue, /ops/reports live GraphQL check; added /ops/flags live slide toggles |
| 2026-12-12 | tpma-api           | tpma-api   | api@0.2.0              | —           | Added FlagsService + FlagsResolver (flags, guarded setFlag, org-filtered flagChanged over graphql-ws), flags:manage on MANAGER |
| 2026-12-15 | @tpma/ui           | tpma-libs  | ui@0.3.0               | 0.3.0       | Shared Tailwind v4 @theme colour tokens (styles/tailwind-theme.css) exported for per-remote styling |
| 2026-12-15 | @tpma/api-client   | tpma-libs  | api-client@0.1.0       | 0.1.0       | Published @tpma/api-client (TPMA_API_CONFIG token for GraphQL API URL) |
| 2026-12-15 | keycloak (infra)   | tpma-hosts | keycloak@0.1.0         | —           | Custom login themes and portal access rules tagged |
| 2026-12-15 | customer-host      | tpma-hosts | customer-host@0.4.2    | —           | Wired /account remote (account-portal), @tpma/ui 0.3.0 theme, TPMA_API_CONFIG |
| 2026-12-15 | admin-host         | tpma-hosts | admin-host@0.3.2       | —           | @tpma/flags live updates + TPMA_API_CONFIG |
| 2026-12-15 | account-portal     | tpma-mfes  | account-portal@0.1.2   | —           | New remote (port 4202): /account/lease, /account/stays, /account/statements backed by live Postgres GraphQL queries |
| 2026-12-15 | property-catalog   | tpma-mfes  | property-catalog@0.3.2 | —           | Per-remote Tailwind v4, live Postgres properties + detail page; moved account views out to account-portal |
| 2026-12-15 | property-ops       | tpma-mfes  | property-ops@0.3.2     | —           | Live Postgres data + flags management |
| 2026-12-15 | tpma-api           | tpma-api   | api@0.2.1              | —           | Postgres + Prisma 7.10.1 data model (Property, Lease, Stay, PropertyOwner, Organization, managementFeeBps) + GraphQL resolvers |
| 2026-12-16 | @tpma/auth         | tpma-libs  | auth@0.6.0             | 0.6.0       | Added refreshSession() (OIDC refresh + entitlements reload) and login(returnUrl?)/consumeReturnUrl() (PR/tag pending) |
| 2026-12-16 | tpma-api           | tpma-api   | api@0.3.0              | —           | Postgres btree_gist stay_no_overlapping_dates constraint, Property.cleaningFeeCents, bookedDates query, bookStay mutation, KeycloakAdminService auto-onboarding via tpma-api-admin (PR/tag pending) |
| 2026-12-16 | keycloak (infra)   | tpma-hosts |                        | —           | Self-registration enabled + Register link in login.ftl, flipped customer-portal-browser wall to deny admin-host access, created tpma-api-admin service-account client with kc-admin-api scope (realm export PR pending) |
| 2026-12-16 | customer-host      | tpma-hosts | customer-host@0.4.3    | —           | Installed @tpma/auth 0.6.0, registered short-term-booking remote (/book), hid My Account until user has entitlements (PR/tag pending) |
| 2026-12-16 | short-term-booking | tpma-mfes  | short-term-booking@0.1.0 | —           | New Native Federation remote (port 4203): /book/:propertyId date/guest picker, overlap check, live pricing, demo deposit, sign-in return URL, bookStay + refreshSession -> /account/stays (PR/tag pending) |
| 2026-12-16 | property-catalog   | tpma-mfes  |                        | —           | Added ratePeriod to catalog-api.service.ts and wired Book Stay button on nightly listings to /book/:propertyId (PR/tag pending) |
| 2026-12-16 | account-portal     | tpma-mfes  |                        | —           | Updated firstAllowedPage to honor consumeReturnUrl() and fall back to /catalog for role-less new users (PR/tag pending) |
