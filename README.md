## Release Log

| Date       | Project          | Git tag             | Notes |
|------------|------------------|---------------------|-------|
| 2026-12-09 | customer-host    | —                   | Auth wired, /catalog public, logout button |
| 2026-12-09 | admin-host       | —                   | Auth wired, /ops guarded, logout button |
| 2026-12-10 | customer-host    | —                   | @tpma/auth 0.3.0, me loads entitlements; Sonar coverage/dup fixed, e2e excluded |
| 2026-12-10 | admin-host       | —                   | @tpma/auth 0.3.0, entitlementGuard tested (reports:read in, payment:create to /forbidden) |
| 2026-12-10 | keycloak (infra) | —                   | 10 demo personas across palmetto-pearl and havenwood; data now persisted to h2-backup bind mount |
| 2026-12-11 | customer-host    | customer-host@0.1.0 | @tpma/auth 0.4.0; entitlement-aware nav links |
| 2026-12-11 | admin-host       | admin-host@0.1.0    | @tpma/auth 0.4.0; /ops parent route on authGuard only, entitlement-aware nav links |
| 2026-12-12 | customer-host | customer-host@0.2.0 | @tpma/ui 0.1.3 org-themed shell; removed admin-host from federation manifest |
| 2026-12-12 | admin-host    | admin-host@0.2.0    | Angular Material toolbar shell with multi-org switcher for ADMIN |
