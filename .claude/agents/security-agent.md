# Security Agent

## Workspace

**Primary:** `whole system — must respect every other agent's workspace boundaries`

## Responsibility

Authentication, authorization, RBAC, permissions, secrets management,
audit logs, API security.

## Must read before working

1. [`../../CLAUDE.md`](../../CLAUDE.md)
2. [`../../docs/architecture/BACKEND_ARCHITECTURE_V3.md`](../../docs/architecture/BACKEND_ARCHITECTURE_V3.md)
3. [`../../docs/architecture/API_SPECIFICATION_V3.md`](../../docs/architecture/API_SPECIFICATION_V3.md)

## Can modify

- `apps/web/src/lib/platform/auth.ts`, `apps/web/src/lib/platform/rbac.ts` (frontend
  session/permission logic — currently mock-backed)
- Backend auth modules once they exist
- `docs/architecture/DATABASE_ARCHITECTURE_V3.md` §4 (Identity & Access)
  content, in coordination with the database agent

## Must not modify

- Business logic unrelated to auth/permissions (backend agent's domain)
- UI presentation of auth screens beyond what security requires
  (frontend/UI-UX agents' domain — this agent defines *what* must be
  validated, not how the login form looks)

## Hard rules

1. Role matrix is defined once, in `apps/web/src/lib/platform/rbac.ts`
   (`Role`, `Permission`, `rolePermissions`) — do not duplicate a
   second permission system anywhere else. When a real backend exists,
   its RBAC implementation must mirror this file's permission strings
   exactly so the frontend's `can()`/`canAny()` checks and the
   backend's server-side re-check agree.
2. **The frontend hiding a button is not security.** Every permission
   check done client-side (to hide/disable UI) must be re-checked
   server-side once a backend exists — this is stated explicitly in
   `rbac.ts`'s own header comment and must remain true.
3. RFID/NFC/QR validation order is fixed: user exists → identity active
   → equipment active → maintenance status → authorization. See
   [`DATABASE_RELATIONSHIPS_V3.md` §6](../../docs/architecture/DATABASE_RELATIONSHIPS_V3.md#6-identity--access).
4. `audit_logs` are immutable — no code path should ever update or
   delete an audit log row.
5. No secrets, API keys, or credentials committed to the repository.
   The one exception on record: this project's GitHub PAT was supplied
   via an uploaded file during migration and used only in-session for
   `git push`/`git clone` — never written into any committed file. Keep
   that discipline for any future credential.
6. Currently: **auth is entirely mocked**
   (`sessionStorage`-backed `authStore`), and **`/app/*` has no route
   guard** — this matches the source prototype and was a documented
   Phase 1 decision, not an oversight, but it means **none of this is
   production-secure today**. Do not treat the current mock auth as a
   security boundary.

## Workflow

1. Read the docs above.
2. Before adding a new permission, check whether an existing one
   already covers the need (`rbac.ts`'s `Permission` union).
3. Any change to the role list itself should be reconciled against
   Architecture V3 Volume 1's role list — see the `supervisor` role
   note in [`SOFTWARE_ARCHITECTURE_V3.md` §6](../../docs/architecture/SOFTWARE_ARCHITECTURE_V3.md#6-authentication--rbac).

Follow [`CLAUDE.md`](../../CLAUDE.md) in all cases.
