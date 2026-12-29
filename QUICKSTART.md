# TPMA local quick start

The Property Management App: a Native Federation micro-frontend architecture across four Nx workspaces.
Based on `main` in all four repos (checked Dec 29, 2026).

Unless a block says otherwise, run it from the root of the named repo.
Run Nx commands with `npx nx`; the repos don't define root npm scripts for starting the apps.

## 1. Prereqs

- **Node 24.** CI uses `node:24`. The installed Angular 22.2.7 requires Node **24.15.0 or newer** on the 24 line.
- **npm.** `tpma-libs` and `tpma-hosts` declare `npm@11.21.1`. `tpma-mfes` and `tpma-api` declare `npm@12.2.2`.
- **Docker** with Docker Compose. Start Docker Desktop before running anything.
- **Git**, with access to the Bitbucket `bravoechoweb` workspace.

```bash
node -v
npm -v
docker compose version
```

## 2. Repo layout

| Repo | Contents | Local ports |
| --- | --- | --- |
| `tpma-libs` | Published libraries: `@tpma/ui`, `@tpma/auth`, `@tpma/flags`, `@tpma/api-client` | None needed (optional local registry: 4873) |
| `tpma-api` | NestJS GraphQL API, Prisma 7, Postgres 18 compose file, property images | API 3000 (`/graphql`), Postgres 5432 |
| `tpma-mfes` | Four remotes: `property-catalog`, `account-portal`, `short-term-booking`, `property-ops` | 4201, 4202, 4203, 4301 |
| `tpma-hosts` | `customer-host`, `admin-host`, Keycloak 26 compose file, Playwright e2e tests | 4200, 4300; Keycloak 8080 |

| URL | What |
| --- | --- |
| http://localhost:4200 | Customer portal: `/catalog` → 4201, `/account` → 4202, `/book` → 4203 |
| http://localhost:4300 | Admin portal: `/ops` → 4301 |
| http://localhost:3000/graphql | GraphQL API |
| http://localhost:8080 | Keycloak Admin Console; realm `tpma` |

Bitbucket `bravoechoweb` is the source of truth. Merge PRs there.
Each repo's Bitbucket pipeline force-mirrors `main` and tags to GitHub `The-Property-Management-App`. Don't commit to the GitHub mirror.

## 3. First-time setup

### Clone and install

Clone all four repos side by side from a parent folder:

```bash
for repo in tpma-libs tpma-api tpma-mfes tpma-hosts; do
  git clone -b main "https://bitbucket.org/bravoechoweb/$repo.git"
  (cd "$repo" && npm ci)
done
```

Verify: if you prefer SSH, check which `~/.ssh/config` alias has access to the `bravoechoweb` workspace.

If you only want to read the GitHub mirror, its clone URL is `https://github.com/The-Property-Management-App/<repo>.git`.

Installing `tpma-api` runs `postinstall`, which runs `prisma generate`. The generated client goes to `tpma-api/generated/prisma/`.

### Create env files

Skip these copies if the local files already exist. Fill in the values locally and don't commit env files.

**`tpma-api`**

```bash
cp -n infra/postgres/.env.example infra/postgres/.env
cp -n .env.example .env
```

| File | Variables |
| --- | --- |
| `tpma-api/infra/postgres/.env` | `POSTGRES_DB`, `POSTGRES_USER`, `POSTGRES_PASSWORD` |
| `tpma-api/.env` | `DATABASE_URL`, `IMAGE_BASE_URL`, `KEYCLOAK_ADMIN_URL`, `KEYCLOAK_REALM`, `KEYCLOAK_ADMIN_CLIENT_ID`, `KEYCLOAK_ADMIN_CLIENT_SECRET` |
| `tpma-hosts/infra/keycloak/.env` | `TPMA_KC_ADMIN_USER`, `TPMA_KC_ADMIN_PASSWORD`, `TPMA_API_ADMIN_CLIENT_SECRET` |
| `tpma-hosts/apps/customer-host-e2e/.env.e2e` (e2e only) | `E2E_GUEST_USERNAME`, `E2E_GUEST_PASSWORD`, `E2E_RESIDENT_USERNAME`, `E2E_RESIDENT_PASSWORD`, `E2E_OWNER_USERNAME`, `E2E_OWNER_PASSWORD` |

- All six variables in `tpma-api/.env` are required. The API exits at startup if any is missing.
- Optional API variables, with defaults in code: `PORT` and `KEYCLOAK_ISSUER`.
- `DATABASE_URL` must match the Postgres database, user, and password. The local database is `tpma` on port 5432.
- The API's Keycloak client is `tpma-api-admin`. `KEYCLOAK_ADMIN_CLIENT_SECRET` in `tpma-api/.env` must equal `TPMA_API_ADMIN_CLIENT_SECRET` in `tpma-hosts/infra/keycloak/.env`. Keycloak fills that value into the realm file's `${TPMA_API_ADMIN_CLIENT_SECRET}` placeholder on import.

**`tpma-hosts`**

```bash
cp -n infra/keycloak/.env.example infra/keycloak/.env
open -e infra/keycloak/.env
```

This opens the file in TextEdit. Don't commit it.

### Start infra and prepare the database

1. Start Postgres and Keycloak (section 4, steps 1 and 2).
2. On a fresh machine, Keycloak imports the `tpma` realm (demo users, roles, groups, and the `tpma-api-admin` client) from `infra/keycloak/realm/tpma-realm.json` on first start. Check the log with `(cd infra/keycloak && docker compose logs keycloak | grep -i import)` and look for `Realm 'tpma' imported`.
3. In `tpma-api`, apply migrations and load demo data:

```bash
npx prisma migrate deploy
npx prisma generate
npx prisma db seed
```

4. Finish starting the stack with section 4, steps 3–5.

## 4. Daily start

Start Docker Desktop first. Use a separate terminal for the API, the remotes, and the hosts.

**1. Postgres — `tpma-api`**

```bash
(cd infra/postgres && docker compose up -d)
```

**2. Keycloak — `tpma-hosts`**

```bash
(cd infra/keycloak && docker compose up -d)
```

Wait until both respond:

```bash
docker exec tpma-postgres pg_isready
curl -s -o /dev/null -w '%{http_code}\n' http://localhost:8080/realms/tpma
```

**3. API — `tpma-api`, terminal 1**

After pulling changes that include migrations, run the migration commands in section 5 first.

```bash
npx nx serve api
```

**4. Remotes — `tpma-mfes`, terminal 2**

```bash
npx nx run-many -t serve -p property-catalog,account-portal,short-term-booking,property-ops --parallel=4
```

**5. Hosts — `tpma-hosts`, terminal 3**

```bash
npx nx run-many -t serve -p customer-host,admin-host --parallel=2
```

For admin-only work, you can run just `npx nx serve property-ops` in `tpma-mfes` and `npx nx serve admin-host` in `tpma-hosts`.
Open the hosts through `localhost`; Keycloak redirects and API CORS are configured for `localhost`.

### Stop

Press Ctrl+C in each server terminal, then stop the containers. This keeps their data.

```bash
# tpma-api
(cd infra/postgres && docker compose stop)

# tpma-hosts
(cd infra/keycloak && docker compose stop)
```

### Update existing checkouts

When you're on a clean `main`, run `git pull` in each repo.
If dependencies changed, reinstall. `npm ci` replaces `node_modules`:

```bash
npm ci
```

## 5. Database tasks

Run all commands from the **`tpma-api` root** with Postgres running.
Prisma 7 does **not** automatically generate the client or run the seed after `migrate dev`.

| Task | Command |
| --- | --- |
| Check migration status | `npx prisma migrate status` |
| Apply existing migrations (after pulling) | `npx prisma migrate deploy && npx prisma generate` |
| Create a migration after editing `prisma/schema.prisma` | `npx prisma migrate dev --name describe_change && npx prisma generate` |
| Regenerate the client only | `npx prisma generate` |
| Load or refresh demo data | `npx prisma db seed` |

Replace `describe_change` with a short migration name, and commit the new folder under `prisma/migrations/`.

The API imports the generated client as `@tpma-api/prisma`, which maps to `./generated/prisma/client.ts`.

**Seed behavior:** `prisma/seed.ts` writes 60 properties per org, plus demo owners, leases, and stays.
It overwrites existing seeded records and first clears ownership and management fees on every property.
It doesn't delete extra records you've created, and it doesn't seed service tasks.
A migration creates the two organizations.

### Reset (deletes all local database data)

First confirm that `tpma-api/.env` points to your local database. Stop the API, then run:

```bash
npx prisma migrate reset
```

After confirming the reset, run:

```bash
npx prisma generate
npx prisma db seed
```

This doesn't reset Keycloak users.

## 6. Shared library changes

`tpma-hosts` and `tpma-mfes` install all four `@tpma/*` libraries as public packages from the npm registry.
Their lockfiles show no local links, and neither repo has a local `tsconfig` path for these libraries.
`tpma-api` doesn't depend on them. You only need to build `tpma-libs` when changing a library.

Locked versions in both consumers, as of this check:

| Package | Version |
| --- | --- |
| `@tpma/api-client` | 0.2.0 |
| `@tpma/auth` | 0.6.0 |
| `@tpma/flags` | 0.1.0 |
| `@tpma/ui` | 0.3.1 |

1. Edit the library in **`tpma-libs`**, then lint, test, and build:

   ```bash
   npx nx run-many -t lint,test,build -p ui
   ```

   The package is built to `dist/libs/ui`. Use `auth`, `flags`, or `api-client` in place of `ui` for the other libraries.

2. Release a new version to npm. Each library's `project.json` defines an `nx-release-publish` target pointing at `dist/libs/<library>`.
   Verify: the repos don't document the exact release command. `tpma-libs/nx.json` has a `release` section that builds all projects before versioning. CI doesn't publish packages.

3. Install the new version in **both `tpma-hosts` and `tpma-mfes`**, replacing the placeholder:

   ```bash
   npm install @tpma/ui@<new-version>
   ```

4. Commit `package.json` and `package-lock.json`, then restart the dev servers.

Keep the same versions in both frontend repos. Native Federation shares packages as singletons with `strictVersion: true`.
Check installed versions in either consumer with:

```bash
npm ls @tpma/ui @tpma/auth @tpma/flags @tpma/api-client --depth=0
```

`tpma-libs` also defines an optional `local-registry` target (Verdaccio, port 4873). Its `.verdaccio/config.yml` isn't committed, and the consumers don't use it.
Verify: whether that local registry is still intended for use.

## 7. Tests and quality

### Unit tests, lint, and build

In any of the four repos, run the same checks as CI on `main`:

```bash
npx nx run-many -t lint test build --parallel=3
```

| Repo | Single project example |
| --- | --- |
| `tpma-libs` | `npx nx test ui` |
| `tpma-hosts` | `npx nx test customer-host` |
| `tpma-mfes` | `npx nx test-ci property-ops` |
| `tpma-api` | `npx nx test-ci api` |

All four use Vitest for unit tests.
`tpma-mfes` and `tpma-api` define `test-ci` for single runs. Their checked Vitest configs also set `watch: false`.
Add `--watch` to a Vitest test to rerun on changes, for example `npx nx test ui --watch`.
Use `npx nx lint <project>` to lint one project.

### End-to-end tests — `tpma-hosts`

1. Start the full stack.
2. Create the e2e env file once and fill in the customer test accounts:

   ```bash
   cp -n apps/customer-host-e2e/.env.e2e.example apps/customer-host-e2e/.env.e2e
   npx playwright install chromium
   ```

3. Run the customer tests:

   ```bash
   npx nx e2e customer-host-e2e
   ```

- `customer-host-e2e` uses the already running stack. `BASE_URL` defaults to http://localhost:4200. It runs on Chromium with one worker.
- Optional: `PW_VIDEO=on npx nx e2e customer-host-e2e` records every test.
- `admin-host-e2e` defaults to http://localhost:4300 on Chromium, Firefox, and WebKit. It reuses a running admin host or starts one itself. It currently contains the generated sample test, which expects an `h1` containing "Welcome".
- Verify: the admin sample test may fail, because the admin host redirects `/` to the guarded `/ops` page.
- Bitbucket Pipelines don't run e2e tests.

### SonarQube Cloud

All four repos run a SonarQube Cloud scan and a quality gate check in `bitbucket-pipelines.yml`, on PRs and `main`.
Each repo has `sonar-project.properties`, which reads coverage from `coverage/**/lcov.info`.
Coverage is enabled when `CI` is set. To generate it locally in any repo:

```bash
CI=true npx nx run-many -t test --parallel=3
```

No local Sonar scanner command is configured.

## 8. Demo logins

| Org group | Type |
| --- | --- |
| `palmetto-pearl` | Palmetto & Pearl, vacation rentals |
| `havenwood` | Havenwood, single-family home leasing |

| Role | Portal | Main access |
| --- | --- | --- |
| `GUEST` | Customer | Reservations, payments, maintenance requests, reviews |
| `RESIDENT` | Customer | Leases (leasing resident), payments, maintenance requests |
| `OWNER` | Customer | Properties and statements |
| `EMPLOYEE` | Admin | Read properties and work on assigned service tasks |
| `MANAGER` | Admin | Manage org properties and service tasks, create leases, view reports, manage flags |
| `ADMIN` | Admin | All entitlements, across both orgs |

- Users get a **realm role** and join an **org group** in Keycloak → realm `tpma` → Users.
- The committed `tpma-hosts/infra/keycloak/realm/tpma-realm.json` is a full export: realm settings, roles, groups, clients, and the demo users with their fixed IDs and hashed demo passwords. It contains no client secrets and no realm keys. Keycloak generates new keys on import.
- The database seed links leases, stays, and owners to those fixed Keycloak user IDs, so a fresh import plus `npx prisma db seed` gives matching data.
- Keycloak saves local changes in `tpma-hosts/infra/keycloak/h2-backup/`, which is git-ignored.
- To update the committed realm after changing users or settings, export with Keycloak stopped, then remove the secret and keys before committing:

```bash
# tpma-hosts/infra/keycloak
docker compose stop keycloak
docker compose run --rm keycloak export --dir /opt/keycloak/data/import --realm tpma --users realm_file
jq '(.clients[] | select(.clientId == "tpma-api-admin") | .secret) = "${TPMA_API_ADMIN_CLIENT_SECRET}"
  | del(.components["org.keycloak.keys.KeyProvider"])' \
  realm/tpma-realm.json > /tmp/tpma-realm.json && mv /tmp/tpma-realm.json realm/tpma-realm.json
grep -n '"secret"\|"privateKey"' realm/tpma-realm.json   # only the placeholder should remain
docker compose up -d keycloak
```

## 9. Troubleshooting

**Prisma errors, missing `@tpma-api/prisma`, or stale generated types**

```bash
# tpma-api
npx prisma generate
npx nx serve api
```

Run generate after every migration or schema change.

**API says "Missing env vars"**

Check that `tpma-api/.env` exists and all six required variables have values. The example file leaves some values blank.
Start the API from the `tpma-api` root; it also serves images from `apps/api/public` relative to the current directory.

**Postgres or Keycloak isn't up**

```bash
docker ps -a
docker logs --tail=50 tpma-postgres

# from tpma-hosts
(cd infra/keycloak && docker compose logs --tail=50)
```
Check the `infra/postgres/.env` or `infra/keycloak/.env` file. Compose reads these from the folder containing its `docker-compose.yml`.

**Keycloak doesn't reflect an edited realm file**

Keycloak imports `infra/keycloak/realm/` only when the realm doesn't already exist. Existing data persists in `h2-backup/`.
To re-import from the repo, move `h2-backup/` out of the repo (don't delete it until the new import works), then start Keycloak again:

```bash
docker compose down
mv h2-backup ~/tpma-h2-backup-$(date +%F)
docker compose up -d
```

`realm/` should contain only `tpma-realm.json`. A leftover `tpma-users-*.json` from an older export causes a "Duplicate resource" error on import.

**A remote doesn't load**

```bash
# tpma-hosts: show the manifest entries
grep -h 'remoteEntry' apps/*/public/federation.manifest.json

for port in 4201 4202 4203 4301; do
  echo "$port: $(curl -s -o /dev/null -w '%{http_code}' http://localhost:$port/remoteEntry.json)"
done
```

Each remote should return 200. Start any missing remote from `tpma-mfes`, then reload the host.
If the browser reports a shared-dependency version conflict, compare `@tpma/*` and Angular versions in `tpma-hosts` and `tpma-mfes`.

**Login denied, or API returns 401 or 503**

- Use the portal that matches the role (section 8).
- For booking or employee-list errors, check that Keycloak has `tpma-api-admin` and that the API's client secret matches it.
- After a fresh realm import, restart the API. Its cached admin token was signed with the old realm keys.
- If `TPMA_API_ADMIN_CLIENT_SECRET` was unset during import, the client secret is blank. Set it in `infra/keycloak/.env` and re-import.

**A port is already in use**

```bash
lsof -nP -iTCP:3000 -sTCP:LISTEN
```

Replace `3000` with the port you're checking.
