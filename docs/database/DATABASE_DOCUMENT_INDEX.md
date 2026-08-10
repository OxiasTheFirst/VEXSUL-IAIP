# VEXSUL — Database Document Index

Status: an index of every supplied database-related source document,
per the "database documentation" task instructions. This file records
metadata about the source documents; it does not duplicate their
content — see
[`../architecture/DATABASE_ARCHITECTURE_V3.md`](../architecture/DATABASE_ARCHITECTURE_V3.md)
for the consolidated table-level content, and treat the original files
(paths below, as supplied) as the detailed reference of record.

| # | Document | Module represented | Main entities | Depends on | Status |
|---|---|---|---|---|---|
| 1 | `VEXSUL_Database_Architecture_V3_Diagram_1___Core_Platform.pdf` | Core Platform | `companies, sites, roles, permissions, role_permissions, users` | — (root module) | Confirmed |
| 2 | `VEXSUL_DATABASE_ARCHITECTURE_V3_Diagram_2___Industrial_Assets.pdf` | Industrial Assets | `equipment_categories, equipment, equipment_passports, device_types, devices, telemetry, sensor_readings` | Core Platform | Confirmed |
| 3 | `VEXSUL_DATABASE_ARCHITECTURE_V3_Diagram_3___Operations.pdf` | Operations | `maintenance_plans, work_orders, maintenance_logs, inspections, inspection_reports` | Core Platform, Industrial Assets | Confirmed |
| 4 | Supplied as `VEXSUL_DATABASE_ARCVEXSUL_DATABASE_ARCHITECTURE_V3_Diagram_4___Identity___AccessHITECTURE_V3_Diagram_3___Operations.pdf` (filename appears to be a corrupted concatenation of the Diagram 3 and Diagram 4 filenames — content confirmed to be Identity & Access, distinct from #3 above) | Identity & Access | `rfid_cards, nfc_tags, qr_assets, activity_logs, audit_logs` | Core Platform, Industrial Assets | Confirmed content / **filename flagged for correction** |
| 5 | `VEXSUL_DATABASE_ARCHITECTURE_V3_Diagram_5___Business_Intelligence.pdf` | Business Intelligence | `alerts, notifications, reports, report_exports, analytics_snapshots` | All modules (aggregates only) | Confirmed |
| 6 | `VEXSUL_DATABASE_ARCHITECTURE_V3_Diagram_6___Simulation_Engine.pdf` | Simulation Engine | `simulation_scenarios, simulation_sessions, simulation_devices, simulation_events, simulation_metrics, simulation_results` | Core Platform (isolated from production data) | Confirmed |
| 7 | `VEXSUL_DATABASE_ARCHITECTURE_V3_Diagram_7___Documents___File_Management.pdf` | Document Management | `document_categories, documents, attachments, document_versions, document_access_logs` | Industrial Assets (equipment/passport) | Confirmed |
| 8 | `VEXSUL_Architecture_V3_Volume_2_Database_Architecture.docx` | Cross-module — narrative overview | (describes all of the above at a summary level; module list, relationship rules, technology choices) | — | Confirmed |
| 9 | `VEXSUL_MASTER_DATABASE_RELATIONSHIP.docx` | Cross-module — relationship specification | (no new entities; defines how #1–7 connect) | — | Confirmed, treated as authoritative for relationship rules — see [`DATABASE_RELATIONSHIPS_V3.md`](../architecture/DATABASE_RELATIONSHIPS_V3.md) |

## Notes

- **No single Master DBML file exists.** Per the supplying instructions:
  *"Do NOT assume that one exists."* This index and
  `DATABASE_ARCHITECTURE_V3.md` are the closest thing to one, and both
  are explicitly documentation/interpretation, not a replacement.
- Documents #1–7 (the diagram PDFs) were supplied to this AI session as
  already-extracted text content (DBML-style entity/field/enum
  listings), not as raw PDF files requiring OCR — the extraction
  appears complete and was used directly, field-by-field, in
  `DATABASE_ARCHITECTURE_V3.md`.
- Document #4's filename anomaly (see table) should be corrected at the
  source by whoever manages the original file set — flagged, not fixed
  here, since renaming a file outside this repository isn't something
  this documentation pass can do.
- No relationships were invented, renamed, merged, or removed beyond
  what's stated in documents #1–9. Where the frontend's mock data uses
  simpler/different enums than these diagrams specify (equipment
  status, work order status, report types), that is flagged inline in
  `DATABASE_ARCHITECTURE_V3.md` per-module, not silently reconciled.

## See also

- [`../architecture/DATABASE_ARCHITECTURE_V3.md`](../architecture/DATABASE_ARCHITECTURE_V3.md)
- [`../architecture/DATABASE_RELATIONSHIPS_V3.md`](../architecture/DATABASE_RELATIONSHIPS_V3.md)
- `DATABASE_ARCHITECTURE_V3.md` and `DATABASE_RELATIONSHIPS.md` in this
  same folder (`docs/database/`) — thin pointers into the two files
  above; see those files for why they're pointers rather than separate
  content (folder-location conflict, documented in the final summary).
