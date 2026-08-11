// apps/api has no implementation yet — see docs/architecture/BACKEND_ARCHITECTURE_V3.md.
// The backend framework itself (FastAPI vs. NestJS) is an unresolved conflict
// documented there; do not scaffold framework-specific code here until that
// conflict is resolved by a human decision-maker (see CLAUDE.md "Conflict Rule").
console.log(
  "[@vexsul/api] Not implemented yet.\n" +
    "See ../../docs/architecture/BACKEND_ARCHITECTURE_V3.md — the backend\n" +
    "framework (FastAPI vs. NestJS) must be decided before any code is\n" +
    "written here. This script exists so `npm run dev:api` / `build:api`\n" +
    "from the repo root fail honestly-informative rather than with a\n" +
    "generic 'missing script' error.",
);
process.exit(0);
