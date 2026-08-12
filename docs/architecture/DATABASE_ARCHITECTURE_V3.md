# VEXSUL — Database Architecture (V3)

Status: **Consolidated index of the supplied database architecture
material** — Architecture V3 Volume 2 (`.docx`) plus 7 diagram PDFs
(Core Platform, Industrial Assets, Operations, Identity & Access,
Business Intelligence, Simulation Engine, Documents & File Management).

> **This document is an interpretation, not a replacement.** Per the
> supplied instructions: *"the original diagrams remain the detailed
> reference."* There is **no single VEXSUL Master DBML file** — do not
> assume one exists. See
> [`../database/DATABASE_DOCUMENT_INDEX.md`](../database/DATABASE_DOCUMENT_INDEX.md)
> for exactly which source document backs every table below.

No Prisma schema, migrations, or client exist yet, and none are
created by this document. This is documentation only. **ORM: Prisma**
is confirmed per the resolved [backend framework decision](BACKEND_ARCHITECTURE_V3.md)
— this schema will be expressed as a Prisma `schema.prisma` in
`packages/database/` when Phase 4 implementation starts, not
SQLAlchemy models (an earlier, now-superseded candidate).

## Technology (Volume 2 §2)

PostgreSQL · UUID primary keys · JSONB for extensible metadata ·
indexed foreign keys · soft deletes where applicable.

## Module map

Per `VEXSUL_MASTER_DATABASE_RELATIONSHIP.docx`, every module depends on
Core Platform:

```
Core Platform
      |
      v
Industrial Assets
      |
      v
Operations
      |
      v
Identity & Access
      |
      v
Business Intelligence
      |
      v
Simulation Engine
      |
      v
Document Management
```

---

## 1. Core Platform

*Source: `VEXSUL_Database_Architecture_V3_Diagram_1___Core_Platform.pdf`*

The root of the entire system — multi-company, multi-site,
authentication, authorization, RBAC, user identity.

| Table | Key fields | Notes |
|---|---|---|
| `companies` | `id, name, code, email, phone, website, industry, country, state, city, address, logo_url, subscription_plan, status(company_status), metadata(json), created_at, updated_at, deleted_at, created_by, updated_by` | Root tenant entity. Soft-deletable. |
| `sites` | `id, company_id, name, code, description, country, state, city, address, latitude, longitude, is_active, metadata(json), created_at, updated_at, deleted_at, created_by, updated_by` | 1 company to many sites. |
| `roles` | `id, name, description, is_system, created_at, updated_at` | |
| `permissions` | `id, module, action, name, description` | |
| `role_permissions` | `role_id, permission_id` | Many-to-many join table. |
| `users` | `id, company_id, site_id, role_id, employee_number, first_name, last_name, email, phone, password_hash, avatar_url, job_title, department, last_login, status(user_status), metadata(json), created_at, updated_at, deleted_at, created_by, updated_by` | |

**Enums:** `company_status {active, inactive, suspended}` ·
`user_status {active, inactive, suspended}`

**Relationship chain (Volume 2 §5 / Master doc §1):**
`Company -> Sites -> Users -> Role -> Permissions` (1:N at each arrow,
`role_permissions` is the N:N join). Every operational module must
inherit `company_id`, `site_id`, `created_by`, `updated_by` — user or
company information must never be duplicated into other tables.

---

## 2. Industrial Assets

*Source: `VEXSUL_DATABASE_ARCHITECTURE_V3_Diagram_2___Industrial_Assets.pdf`*

Every physical machine VEXSUL manages, plus the IoT devices and
telemetry attached to it.

| Table | Key fields | Notes |
|---|---|---|
| `equipment_categories` | `id, name, description, icon, color, created_at` | |
| `equipment` | `id, category_id, asset_code, serial_number, manufacturer, model, manufacture_year, purchase_date, installation_date, warranty_expiry, current_location, operational_status(equipment_status), health_status(equipment_health), runtime_hours, battery_level, fuel_level, image_url, notes, created_at, updated_at` | **The central entity** — everything concerning a machine connects here. |
| `equipment_passports` | `id, equipment_id, passport_number, digital_identity, lifecycle_stage, maintenance_score, compliance_status, inspection_status, firmware_version, software_version, last_service_date, next_service_date, created_at, updated_at` | **1:1 with equipment.** Every QR/RFID/NFC/document/inspection/maintenance record ultimately resolves back to this. |
| `device_types` | `id, name, protocol(communication_protocol), description` | |
| `devices` | `id, equipment_id, device_type_id, device_name, device_code, mac_address, firmware_version, hardware_version, status(device_status), battery_level, signal_strength, last_seen, mqtt_topic, created_at, updated_at` | 1 equipment to many devices. |
| `telemetry` | `id, equipment_id, device_id, recorded_at, battery, voltage, current, vibration, temperature, humidity, speed, runtime_hours, latitude, longitude` | Time-series. Belongs to one equipment + one device. **Never store live sensor values on the `equipment` row itself.** |
| `sensor_readings` | `id, telemetry_id, sensor_name, sensor_type, sensor_value, sensor_unit, threshold_min, threshold_max, alert_triggered, recorded_at` | 1 telemetry record to many sensor readings. |

**Enums:** `equipment_status {active, idle, maintenance, offline,
retired}` · `equipment_health {excellent, good, warning, critical}` ·
`device_status {online, offline, sleeping, maintenance}` ·
`communication_protocol {wifi, ethernet, lora, zigbee, ble, mqtt}`

**Frontend note:** the currently-shipped mock data
(`apps/web/src/lib/mock-data.ts`) uses a simpler, denormalized `EquipmentStatus`
(`operational | maintenance | offline | critical`) and a numeric
`health: 0-100` rather than this table's `equipment_health` enum. This
is an **expected, flagged simplification** for the mock/demo layer, not
a schema decision — when Phase 4 wires up the real API, the frontend's
`Equipment` type in `apps/web/src/lib/services/equipment-service.ts` should be
reconciled against this table's actual enum values.

---

## 3. Operations

*Source: `VEXSUL_DATABASE_ARCHITECTURE_V3_Diagram_3___Operations.pdf`*

Maintenance activity: plans generate work orders, work orders are
assigned to users and belong to equipment, logs belong to work orders,
inspection reports belong to inspections.

| Table | Key fields | Notes |
|---|---|---|
| `maintenance_plans` | `id, plan_code, plan_name, maintenance_type(maintenance_type), frequency_days, estimated_duration_hours, description, is_active, created_at, updated_at` | |
| `work_orders` | `id, work_order_number, equipment_id, maintenance_plan_id, assigned_to, requested_by, approved_by, priority(priority_level), status(work_order_status), title, description, scheduled_date, started_at, completed_at, estimated_cost, actual_cost, downtime_hours, remarks, created_at, updated_at` | |
| `maintenance_logs` | `id, work_order_id, equipment_id, technician_id, maintenance_type(maintenance_type), findings, corrective_action, replaced_parts, labor_hours, maintenance_cost, completed_at, created_at` | |
| `inspections` | `id, inspection_number, equipment_id, inspector_id, inspection_type, scheduled_date, inspection_date, result(inspection_result), overall_score, remarks, created_at` | |
| `inspection_reports` | `id, inspection_id, report_title, summary, recommendations, attachment_count, generated_at` | |

**Enums:** `work_order_status {draft, pending, assigned, in_progress,
completed, cancelled}` · `maintenance_type {preventive, corrective,
predictive, emergency}` · `priority_level {low, medium, high,
critical}` · `inspection_result {passed, failed, warning}`

**Master relationship rule:** Operations should never modify Equipment
directly — equipment status changes triggered by operations must be
logged (via `activity_logs`/`audit_logs`, see §4).

**Frontend note:** `work_order_status` here (`draft, pending, assigned,
in_progress, completed, cancelled`) is more granular than the frontend
mock's `WorkOrderStatus` (`open, in_progress, pending_parts, completed,
cancelled`) — flagged for reconciliation at Phase 4, not silently
merged.

---

## 4. Identity & Access

*Source: the PDF supplied as
`VEXSUL_DATABASE_ARCVEXSUL_DATABASE_ARCHITECTURE_V3_Diagram_4___Identity___AccessHITECTURE_V3_Diagram_3___Operations.pdf`
— its filename is malformed/duplicated (appears to be a concatenation
of the Diagram 4 and Diagram 3 filenames), but its extracted content is
unambiguously the Identity & Access diagram (rfid_cards, nfc_tags,
qr_assets, activity_logs, audit_logs — no overlap with the Operations
tables in §3). Flagging the filename issue for whoever manages the
source files; not altering the content.*

Links physical identity (RFID/NFC/QR) to digital records, and tracks
every action.

| Table | Key fields | Notes |
|---|---|---|
| `rfid_cards` | `id, card_uid, card_number, issued_date, expiry_date, status(card_status), description, created_at, updated_at` | |
| `nfc_tags` | `id, tag_uid, tag_number, encoded_data, status(card_status), created_at, updated_at` | Reuses `card_status`. |
| `qr_assets` | `id, qr_code, qr_url, generated_at, last_scanned, total_scans, created_at` | QR must only **reference** equipment, never store equipment data directly (Master doc §7). |
| `activity_logs` | `id, activity(activity_type), actor_name, actor_role, module, description, ip_address, device_name, created_at` | Login, logout, scan, create, update, delete, assign, approve. |
| `audit_logs` | `id, table_name, record_id, action, old_value, new_value, performed_by, created_at` | **Immutable.** Tracks every database change: what changed, who changed it, old value to new value. |

**Enums:** `card_status {active, inactive, blocked, expired}` ·
`activity_type {login, logout, scan, create, update, delete, assign,
approve}`

**RFID validation chain** (Master doc §7): before equipment operation,
validate in order — user exists → RFID active → equipment active →
maintenance status → authorization.

---

## 5. Business Intelligence

*Source: `VEXSUL_DATABASE_ARCHITECTURE_V3_Diagram_5___Business_Intelligence.pdf`*

Consumes data from every other module; owns no operational data itself
— only aggregates, alerts, notifications, and reports.

| Table | Key fields | Notes |
|---|---|---|
| `alerts` | `id, alert_code, title, description, priority(alert_priority), status(alert_status), source_module, trigger_condition, created_at, acknowledged_at, resolved_at` | Generated automatically (temperature too high, maintenance overdue, RFID denied, battery low, GPS offline). |
| `notifications` | `id, title, message, channel(notification_channel), status(notification_status), recipient_type, recipient_identifier, scheduled_at, sent_at, read_at, created_at` | Delivery channel — references an alert, never duplicates alert data. |
| `reports` | `id, report_code, report_name, report_type(report_type), generated_by, format, description, generated_at` | |
| `report_exports` | `id, report_id, export_format, file_name, file_size_mb, download_count, exported_at` | |
| `analytics_snapshots` | `id, snapshot_date, total_assets, active_assets, assets_under_maintenance, completed_work_orders, open_work_orders, critical_alerts, uptime_percentage, average_health_score, average_response_time, monthly_cost, created_at` | Point-in-time dashboard rollup. |

**Enums:** `alert_priority {low, medium, high, critical}` ·
`alert_status {active, acknowledged, resolved}` ·
`notification_channel {in_app, email, sms, push}` ·
`notification_status {pending, sent, delivered, failed, read}` ·
`report_type {maintenance, inspection, equipment, inventory, analytics,
compliance}`

**Frontend note:** `report-service.ts`'s 6 templates
(`equipment_health, maintenance, telemetry, inspection, operations,
asset_utilization`) don't map 1:1 onto this table's `report_type` enum
(`maintenance, inspection, equipment, inventory, analytics,
compliance`) — flagged for reconciliation before Phase 4's reports API
is built, not silently aligned.

---

## 6. Simulation Engine

*Source: `VEXSUL_DATABASE_ARCHITECTURE_V3_Diagram_6___Simulation_Engine.pdf`*

Mirrors production exactly; must never mix with production data.

| Table | Key fields | Notes |
|---|---|---|
| `simulation_scenarios` | `id, scenario_code, scenario_name, description, equipment_type, created_by, created_at` | |
| `simulation_sessions` | `id, scenario_id, session_name, status(simulation_status), started_at, ended_at, duration_minutes, total_devices, notes, created_at` | |
| `simulation_devices` | `id, session_id, virtual_device_code, device_name, equipment_name, status(simulation_device_status), battery_level, temperature, vibration, runtime_hours, latitude, longitude, firmware_version, created_at` | |
| `simulation_events` | `id, session_id, device_id, event_name, severity(event_severity), event_message, occurred_at` | |
| `simulation_metrics` | `id, session_id, cpu_usage, memory_usage, network_latency, packets_sent, packets_received, telemetry_generated, created_at` | |
| `simulation_results` | `id, session_id, success_rate, total_alerts, total_failures, average_response_time, observations, recommendations, generated_at` | |

**Enums:** `simulation_status {draft, running, paused, completed,
cancelled}` · `simulation_device_status {online, offline, maintenance,
fault}` · `event_severity {info, warning, error, critical}`

**Frontend note:** the currently-shipped `apps/web/src/services/simulation/*`
(engine.ts, scenarios.ts, sensors.ts) is a **pure client-side**
simulator with no persistence — it does not write to any of these
tables because no backend exists yet. When Phase 4 connects a real
simulation backend, this schema is the target; the frontend's existing
scenario/sensor generation logic should translate fairly directly since
it already models "sessions" and "events" conceptually, just in-memory.

---

## 7. Document Management

*Source: `VEXSUL_DATABASE_ARCHITECTURE_V3_Diagram_7___Documents___File_Management.pdf`*

Every equipment/passport may own many documents; documents never
duplicate equipment data.

| Table | Key fields | Notes |
|---|---|---|
| `document_categories` | `id, category_name, description, icon, created_at` | |
| `documents` | `id, category_id, document_number, title, description, document_type(document_type), version, file_name, original_name, mime_type, file_size_mb, storage_provider, storage_path, checksum, uploaded_by, uploaded_at, status(file_status), metadata(json)` | |
| `attachments` | `id, document_id, attachment_name, attachment_type, storage_path, file_size_mb, uploaded_at` | |
| `document_versions` | `id, document_id, version_number, change_log, uploaded_at` | |
| `document_access_logs` | `id, document_id, action, accessed_by, ip_address, accessed_at` | |

**Enums:** `document_type {manual, warranty, inspection, maintenance,
compliance, invoice, receipt, certificate, image, video, report,
passport, other}` · `file_status {active, archived, deleted}`

**Frontend note:** `/app/assets/[id]`'s Documents tab currently
downloads honestly-labeled placeholder `.txt` files (see
`docs/migration/MIGRATION_PROGRESS.md`) since no `documents` table or
storage provider is connected yet. `storage_provider` here should
resolve to Supabase Storage initially, per this phase's stated storage
plan (S3 as a future option) — not yet reflected in any code.

---

## See also

- [`DATABASE_RELATIONSHIPS_V3.md`](DATABASE_RELATIONSHIPS_V3.md) — how these 7 modules connect
- [`../database/DATABASE_DOCUMENT_INDEX.md`](../database/DATABASE_DOCUMENT_INDEX.md) — source document index
- [`BACKEND_ARCHITECTURE_V3.md`](BACKEND_ARCHITECTURE_V3.md) — ORM decided: Prisma (SQLAlchemy was a superseded candidate)
