# VEXSUL IAIP — PHASE 6B CERTIFICATE ORGANIZATION

### IMPLEMENTED
- Created local credential repository structure at `apps/simulation/certs/device` and `apps/simulation/certs/backend`.
- Securely copied the provided certificates and private keys from the `vexsul-iot-cert` and `vexsul-iot-cert-backend` external directories into the internal structure.
- Updated `.gitignore` to explicitly ignore the `apps/simulation/certs/` path.
- Updated `apps/simulation/src/publisher.ts` to construct certificate paths relative to its `__dirname`, pointing securely to `../certs/device/`.
- Updated `apps/api/.env` so `AWS_IOT_*_PATH` variables point strictly to `../simulation/certs/backend/` relative paths.

### VERIFIED
- **Git Ignore Security**: `git check-ignore` confirms that `device.pem.crt` and `private.pem.key` inside both `device/` and `backend/` directories are successfully ignored.
- **Local Application Configuration**: The publisher now executes against relative paths without relying on hardcoded `.env` paths.

### NOT VERIFIED
- **Backend AWS Connection & Downstream Processing**: Could not verify the end-to-end telemetry subscription and ingestion using the backend certificates because the provided backend certificates were exact duplicates of the device certificates.

### AWS STATE
- No changes made to AWS Things, Policies, or Certificates. The state remains exactly as before.

### GIT STATE
- **Branch**: `main`
- **Commit**: `bde48e0 chore: remove temporary redis and device test scripts`
- **Status**: Clean modifications on `.gitignore` and `HANDOVER.md`, with untracked `publisher.ts`.
- **Credential Safety**: No `.pem`, `.crt`, or `.key` files are tracked by Git.

### NEXT STEP
1. The backend certificates provided in `vexsul-iot-cert-backend` are functionally identical to the device certificates (identical SHA-256 hashes). Please generate and provide the distinct backend certificates (or download the correctly generated ones).
2. Once the correct backend certificates are dropped into `apps/simulation/certs/backend/`, run `npx ts-node apps/simulation/src/publisher.ts` and `npm run dev --workspace=apps/api` to verify the MQTT telemetry E2E pipeline.

PHASE 6B CERTIFICATE ORGANIZATION COMPLETE — WAITING FOR NEXT APPROVAL
