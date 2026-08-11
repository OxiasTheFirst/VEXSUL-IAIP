# `packages/config` — Shared Configuration (empty scaffold)

Reserved for genuinely shared configuration across VEXSUL apps (e.g. a
shared ESLint base config, shared TypeScript base config, or shared
constants that are truly cross-app). **Intentionally empty right now**
— `apps/web` has its own complete, working `eslint.config.mjs` and
`tsconfig.json`, and there is no second app yet to share configuration
with, so extracting a shared base today would be premature
abstraction. Per the restructuring brief: *"Only place genuinely shared
configuration here. Do not centralize configuration unnecessarily."*

## What must never live here

Secrets. API keys, database passwords, JWT secrets, MQTT credentials,
cloud credentials, tokens, private keys — none of that belongs in a
committed config package. Keep using `.env.local` (gitignored) per app,
documented via each app's own `.env.example`.

## Revisit when

`apps/api` and/or `apps/simulation` exist and need to share lint/TS
conventions with `apps/web` — extract the common subset then, not
speculatively now.
