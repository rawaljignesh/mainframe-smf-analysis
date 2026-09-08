---
name: mainframe-telemetry-discovery
description: >-
  Comprehensive guide and implementation runbook for importing and integrating
  IBM z/OS mainframe telemetry analysis (SMF records 110, 101, 119, 80, 14/15, 64, 116, 30, 102,
  and Syslog), compute sizing (MIPS to GCP vCPU/RAM), data lineage, RACF compliance,
  automated batch migration wave grouping, VSAM SQL vs NoSQL classification, CICS-Db2 microservice
  decoupling, and Model Context Protocol (MCP) AI integration into any mainframe assessment platform.
---

# Mainframe Telemetry Discovery & Assessment Skill

This skill provides the complete architecture, schemas, algorithms, backend routes, and UI components needed to integrate **IBM z/OS Mainframe Discovery and Telemetry Assessment** into an existing application without reinventing the wheel.

---

## 1. When to Use This Skill

Use this skill when an application needs to:
1. **Ingest & Parse IBM z/OS Telemetry**: Process SMF records (`110`, `101`, `119`, `80`, `14/15`, `64`, `116`, `30`, `102`) and operator syslogs from JSONL files or Google BigQuery.
2. **Compute Cloud Infrastructure Sizing**: Translate recorded peak CP seconds and MIPS into Google Cloud vCPU, RAM, and instance families (`c3-standard`, `c2d`).
3. **Map Data Lineage & Modernization Targets**: Profile VSAM operations (KSDS/ESDS) and QSAM sequential datasets to recommend relational (Cloud SQL/AlloyDB), NoSQL (Bigtable/Firestore), or object storage (Cloud Storage).
4. **Identify Network Topology & Ingress Risks**: Map TCP/IP ports, detect Dynamic VIPA (DVIPA) failovers, flag cleartext protocols (FTP/Telnet), and recommend Identity-Aware Proxy (IAP) or Dedicated Interconnect.
5. **Audit RACF Security & Zero-Trust Compliance**: Parse authentication methods (Password, PassTicket, MFA), detect violation alerts (`ICH408I`), and formulate GCP IAM / Workload Identity policies.
6. **Automate Batch Migration Waves**: Classify batch jobs (*Self-Sufficient*, *Read-Only*, *Tightly Coupled*), detect cross-wave Change Data Capture (CDC) replication bridges, and flag orphaned jobs.
7. **Decouple CICS & Db2 into Microservices**: Correlate transaction traces and Db2 tables into bounded contexts while isolating shared schema blockers.
8. **Leverage MCP & Gemini AI**: Connect to a remote Mainframe Assessment Tool (MAT) server via Model Context Protocol (MCP) and enable conversational Q&A via Gemini 3.5 Flash.

---

## 2. Directory Structure of This Skill

```text
skills/mainframe-telemetry-discovery/
├── SKILL.md                                # This runbook
├── references/
│   ├── smf_schemas.md                      # TypeScript interfaces & SMF record specifications
│   ├── sizing_and_algorithms.md            # Formulas for MIPS, vCPU, RAM, readiness score & VSAM target
│   ├── wave_planning_and_decoupling.md     # Dependency graph, wave grouping & microservice isolation
│   └── backend_and_mcp_api.md              # BigQuery queries, Express routes, and MCP client bridge
├── scripts/
│   ├── bq_loader.py                        # Python script to load JSONL partitions into BigQuery
│   └── wave_generator.cjs                  # Standalone CLI to compute migration waves from telemetry
└── examples/
    ├── sample_telemetry.jsonl              # Sample multi-record SMF test stream
    └── api_routes.ts                       # Drop-in backend router template
```

---

## 3. Step-by-Step Implementation Runbook

Follow these 5 steps to import this functionality into your target project:

### Step 1: Install Dependencies in Target Project

Ensure your target project has the required dependencies:

```bash
# Core backend dependencies
npm install @google-cloud/bigquery @google/genai @modelcontextprotocol/sdk dotenv express

# Frontend / UI dependencies (if building the dashboard)
npm install lucide-react recharts motion react-markdown rehype-raw
```

### Step 2: Adopt Telemetry Type Definitions

Copy or reference the SMF record TypeScript interfaces from:
[references/smf_schemas.md](file:///Users/jigneshrawal/Documents/my-projects/mainframe-migration-discovery-&-assessment/skills/mainframe-telemetry-discovery/references/smf_schemas.md)

Key interfaces:
- `MainframeTelemetryDataset`
- `SMF110Record` (CICS Performance)
- `SMF101Record` (Db2 Accounting)
- `SMF119Record` (TCP/IP Ingress & Sockets)
- `SMF80Record` (RACF Security)
- `SMF1415Record` (Sequential Datasets QSAM/BSAM)
- `SMF64Record` (VSAM Cluster Activity)
- `SMF116Record` (IBM MQ Series)
- `SMF30Record` (Job Termination & CPU)
- `SMF102Record` (Db2 Traces)
- `ConsoleLogRecord` (Syslog & Abends)

### Step 3: Implement Backend Endpoints

Deploy or integrate the Express endpoints from:
[references/backend_and_mcp_api.md](file:///Users/jigneshrawal/Documents/my-projects/mainframe-migration-discovery-&-assessment/skills/mainframe-telemetry-discovery/references/backend_and_mcp_api.md)

1. **`GET /api/telemetry`**:
   - Queries BigQuery dataset `smf_analysis` across the 10 telemetry tables.
   - Cleans up BigQuery Date/Timestamp wrappers.
   - Falls back gracefully to preloaded simulation data if offline.
2. **`POST /api/mcp/connect` & `POST /api/mcp/chat`**:
   - Connects to remote Mainframe Assessment Tool (MAT) VM over Streamable HTTP/SSE.
   - Reflects MCP tools into Gemini function declarations for dynamic multi-turn tool calling.
3. **`POST /api/gemini/chat`**:
   - Injects current telemetry summaries into Gemini 3.5 Flash system instructions with concise, scannable formatting guidelines.

### Step 4: Implement Core Calculation & Sizing Engines

Incorporate the mathematical formulas and classification logic from:
[references/sizing_and_algorithms.md](file:///Users/jigneshrawal/Documents/my-projects/mainframe-migration-discovery-&-assessment/skills/mainframe-telemetry-discovery/references/sizing_and_algorithms.md)

- **MIPS & vCPU Sizing**:
  ```ts
  const estimatedMIPS = peakCPInAnyMinute * 15;
  const recommendedvCPUs = Math.max(2, Math.ceil(estimatedMIPS * 0.015));
  const recommendedRAM = recommendedvCPUs * 4; // GB
  ```
- **Cloud Readiness Score**:
  $$Readiness = \min\left(100, \text{round}\left(72 + \min(18, zIIP\% \times 0.2) + \frac{SecureSockets}{TotalSockets} \times 10\right)\right)$$
- **VSAM Target Matrix (SQL vs. NoSQL)**:
  - Write Ratio > 30% with $\le 2$ jobs $\rightarrow$ **Cloud Bigtable / Firestore**
  - Read-heavy / multi-job relational $\rightarrow$ **Cloud SQL / AlloyDB**

### Step 5: Implement Automated Migration Wave Generation

Integrate the graph-partitioning logic from:
[references/wave_planning_and_decoupling.md](file:///Users/jigneshrawal/Documents/my-projects/mainframe-migration-discovery-&-assessment/skills/mainframe-telemetry-discovery/references/wave_planning_and_decoupling.md)

1. Correlate `SMF 30` (Job Termination) with `SMF 14/15` (QSAM) and `SMF 64` (VSAM).
2. Classify jobs into:
   - `Self-Sufficient`
   - `Read-Only`
   - `Tightly Coupled`
3. Group connected components into phased Waves ($W_1, W_2, \dots$).
4. Identify cross-wave dataset dependencies to generate **Cross-Wave Replication Bridges** (CDC pipelines).
5. Identify isolated batch jobs as **Orphan Jobs**.
6. Map CICS transaction IDs to Db2 tables to form bounded microservices and highlight shared schema blockers.

---

## 4. Verification & Testing

To verify the integration in your target application:
1. Run the standalone wave generator script:
   ```bash
   node skills/mainframe-telemetry-discovery/scripts/wave_generator.cjs
   ```
2. Test loading sample telemetry data:
   ```bash
   # Ingest sample JSONL stream into BigQuery
   python3 skills/mainframe-telemetry-discovery/scripts/bq_loader.py \
     --base_dir ./telemetry_data \
     --project_id <GCP_PROJECT_ID> \
     --dataset_id smf_analysis
   ```
3. Query `GET /api/telemetry` to verify the parsed record counts and verify the 7 dashboard views render without errors.
