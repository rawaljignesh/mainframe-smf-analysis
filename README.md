# Mainframe SMF Analysis & Cloud Modernization Platform
### *AI-Powered z/OS Telemetry Discovery, Capacity Sizing & Automated Migration Waves*

[![React](https://img.shields.io/badge/React-19.0-61dafb.svg?logo=react&logoColor=black)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.8-3178c6.svg?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Vite](https://img.shields.io/badge/Vite-6.2-646cff.svg?logo=vite&logoColor=white)](https://vitejs.dev/)
[![Google Cloud](https://img.shields.io/badge/Google_Cloud-BigQuery-4285f4.svg?logo=googlecloud&logoColor=white)](https://cloud.google.com/bigquery)
[![Gemini](https://img.shields.io/badge/Gemini_AI-3.5_Flash-8e75c2.svg?logo=google&logoColor=white)](https://ai.google.dev/)
[![Model Context Protocol](https://img.shields.io/badge/MCP-Standard-22c55e.svg)](https://modelcontextprotocol.io/)

---

## 📌 Overview

The **Mainframe SMF Analysis Platform** (internally known as the **z/OS Discovery Suite**) is an enterprise analytics and discovery platform designed to accelerate migrations from legacy **IBM z/OS Mainframes** to **Google Cloud Platform (GCP)**.

Mainframe modernizations frequently stall due to opaque capacity metrics (MIPS, Standard CP vs. specialty zIIP engines), undocumented batch file dependencies, and tight coupling between CICS transactions and Db2 monolithic databases. This platform ingests **IBM System Management Facility (SMF)** records and operator syslogs, translates empirical mainframe telemetry into right-sized Google Cloud compute instances, maps data lineage, evaluates RACF security, groups batch workloads into decoupled migration waves, and provides conversational AI guidance via **Gemini 3.5 Flash** and the **Model Context Protocol (MCP)**.

---

## 🚀 Key Capabilities & Assessment Pillars

### 1. Executive Capacity & Compute Sizing
- **Empirical MIPS Translation**: Analyzes recorded Standard CP CPU seconds (`CPUTONCP`) and specialty zIIP engine offloads (`CPZPUTI`) from **SMF 110** and **SMF 101**.
- **Target GCP Compute Sizing**: Converts peak CP demands into equivalent MIPS and sizes Google Cloud compute shapes (e.g. `c3-standard` series, vCPUs, and RAM).
- **Cloud Readiness Score**: Computes an automated 0–100% readiness score based on zIIP portability and socket encryption ratios.
- **Subsystem Bottleneck Profiling**: Visualizes hot COBOL/Assembler programs, Db2 thread lock wait latencies, and high-CPU batch jobs.

### 2. Data Lineage & VSAM Migration Engine
- **VSAM Operations Profiling**: Analyzes **SMF 64** KSDS and ESDS cluster operations (inserts, retrievals, deletes) to determine read/write ratios and DASD split stress.
- **SQL vs. NoSQL Target Matrix**: Automatically classifies files:
  - High-write/key-value access $\rightarrow$ **Cloud Bigtable / Firestore**
  - Read-heavy / multi-job transactional $\rightarrow$ **Cloud SQL / AlloyDB for PostgreSQL**
  - Read-dominated reference tables $\rightarrow$ **Memorystore (Redis) Caching**
- **QSAM/BSAM Sequential Datasets**: Catalogs **SMF 14/15** sequential opens and maps physical datasets (e.g. `*.LOADLIB`, `*.PARMLIB`, `*.GENERAL.LEDGER`) to target cloud storage patterns.

### 3. Network Topology & Ingress Resilience
- **Protocol Audit**: Identifies active ports (**SMF 119**) and flags cleartext protocols (FTP 21, Telnet 23, HTTP 80) for migration to **Identity-Aware Proxy (IAP)** and **Cloud Storage SFTP Gateway**.
- **Dynamic VIPA (DVIPA) Detection**: Detects sysplex high-availability failover configurations (SMF 119 subtypes 32–37) and maps them to **Google Cloud Internal TCP/UDP Load Balancing**.
- **Remote Ingress Mapping**: Measures inbound/outbound transfer volumes (MB) by partner IP to size **Google Cloud Dedicated Interconnect (10G/100G)**.

### 4. RACF Security Audit & Zero-Trust Compliance
- **Authentication Method Audit**: Evaluates adoption of legacy static passwords, PassTickets, and Multi-Factor Authentication (**SMF 80**).
- **Security Incident Timeline**: Correlates SMF 80 access violations with syslog `ICH408I` insufficient authority alerts to surface top offending users and target resources.
- **IAM Modernization**: Formulates migration policies mapping RACF profiles to **Google Cloud IAM**, Service Accounts, and **BeyondCorp Enterprise Zero-Trust** boundaries.

### 5. Operator Console Syslog Analysis
- **Syslog Filter Engine**: Real-time parsing of z/OS Syslog feeds with categorized views: `ALL`, `RACF`, `ABEND` (subsystem abends such as `DFHFC0501`), and `JES` (job lifecycle).
- **Alert Badges**: Color-coded severity badges for job return codes (`RC=8`, `RC=0`) and system failure alerts.

### 6. Automated Batch Migration Wave Planner
- **Dependency Graph Partitioning**: Correlates **SMF 30** (Job Termination) with **SMF 14/15** (QSAM) and **SMF 64** (VSAM) to build strong write-to-read and write-to-write bindings.
- **Workload Classification**:
  - **Self-Sufficient**: Jobs whose outputs are not consumed downstream (Phase 1 migration candidates).
  - **Read-Only**: Query-only workloads with zero mutations.
  - **Tightly Coupled**: Workloads with inter-job data passing.
- **Cross-Wave Replication Bridges**: Automatically flags hub datasets spanning wave boundaries and prescribes Change Data Capture (CDC) or dual-write replication bridges.
- **Orphan Job Detection**: Identifies unmapped or dormant batch jobs.

### 7. CICS-to-Db2 Microservice Decoupling
- **Trace-Level Correlation**: Correlates CICS transaction IDs (`CWBA`, `TRN1`, `TRN2`, `PAYM`) with Db2 performance traces (**SMF 102**) to define bounded microservice contexts (e.g. *Customer Service API*, *Order Management API*, *Inventory API*).
- **Shared Schema Blocker Remediation**: Flags tables accessed across distinct domains and prescribes Domain Service extraction.

### 8. Model Context Protocol (MCP) & Gemini AI Assistant
- **MAT MCP Client Bridge**: Native client implementing `@modelcontextprotocol/sdk` (Streamable HTTP / SSE) to connect remote Mainframe Assessment Tool (MAT) instances.
- **Dynamic Tool Calling**: Automatically translates MCP tool schemas into Gemini function declarations for agentic execution.
- **Gemini 3.5 Assistant Drawer**: Integrated conversational AI with active telemetry context injection for instant Q&A.

---

## 📊 Supported SMF Record Types

| SMF Record | Name / Subsystem | Telemetry Analyzed |
| :--- | :--- | :--- |
| **SMF 110** | CICS Performance | Transaction IDs, programs, latency, CPUTONCP (CP time), CPZPUTI (zIIP time) |
| **SMF 101** | Db2 Accounting | SQL counts, lock wait time, Db2 Data Sharing Groups |
| **SMF 119** | TCP/IP Ingress | Local/remote ports, IP traffic volume, DVIPA failover (subtypes 32–37) |
| **SMF 80** | RACF Security | Auth methods, access violations (`event_qualifier = 1`), user profiles |
| **SMF 14 / 15** | Non-VSAM Datasets | QSAM/BSAM dataset opens, read/write direction, program and volume serials |
| **SMF 64** | VSAM Cluster Activity | Records inserted, retrieved, deleted; KSDS/ESDS read-to-write ratios |
| **SMF 116** | IBM MQ Series | Queue Sharing Groups (QSGs), queue manager throughput |
| **SMF 30** | Job Termination | Batch job execution, step accounting, CPU milliseconds, peak memory KB |
| **SMF 102** | Db2 Performance | SQL statement traces and plan names |
| **Console Logs**| z/OS Syslog | Abend codes (`ABEND`, `DFHFC0501`), JES milestones, security alerts (`ICH408I`) |

---

## 🏗️ Architecture

```
                  ┌────────────────────────────────────────────────────────┐
                  │                 IBM z/OS Mainframe                     │
                  │   SMF 110, SMF 101, SMF 119, SMF 80, SMF 14/15,        │
                  │   SMF 64, SMF 116, SMF 30, Console Syslogs             │
                  └──────────────────────────┬─────────────────────────────┘
                                             │ JSON Lines / Batch Dump
                                             ▼
                                  scripts/bq_loader.py
                                             │
                                             ▼
                               ┌───────────────────────────┐
                               │  Google Cloud BigQuery    │
                               │  Dataset: smf_analysis    │
                               └─────────────┬─────────────┘
                                             │ SQL Query / Aggregations
                                             ▼
┌──────────────────────────────────────────────────────────────────────────┐
│                             Backend Service                              │
│                               (server.ts)                                │
│  ├─ REST API: /api/telemetry (aggregates BigQuery SMF data)              │
│  ├─ MCP Bridge: /api/mcp/connect, /api/mcp/execute, /api/mcp/chat        │
│  ├─ Gemini API: /api/gemini/chat (Gemini 3.5 Flash + Context Injection)  │
│  └─ Vite Dev / Production Static Asset Middleware                        │
└────────────────────────────────────┬─────────────────────────────────────┘
                                     │ JSON / SSE / REST
                                     ▼
┌──────────────────────────────────────────────────────────────────────────┐
│                            Frontend Application                          │
│                                 (React 19)                               │
│  ├─ Sizing & Capacity Pillar (OverviewView.tsx)                          │
│  ├─ Data Lineage & Storage Pillar (DataLineageView.tsx)                  │
│  ├─ Network & Ingress Pillar (NetworkIngressView.tsx)                    │
│  ├─ Security & RACF Pillar (SecurityView.tsx)                            │
│  ├─ Operator Console Syslog Feed (ConsoleLogsView.tsx)                   │
│  ├─ GCP Recommendations & Wave Planner (RecommendationsView.tsx)         │
│  ├─ MAT MCP Live Assessment Server (McpInsightsView.tsx)                 │
│  ├─ Interactive Gemini AI Assistant Drawer (GeminiAssistant.tsx)         │
│  └─ Client-side Custom JSONL Dropzone (FileDropzone.tsx)                 │
└──────────────────────────────────────────────────────────────────────────┘
```

---

## 📁 Project Structure

```text
├── server.ts                       # Express backend: BigQuery data queries, MCP client bridge, Gemini chat endpoints
├── package.json                    # Dependencies, build scripts, TypeScript configuration
├── vite.config.ts                  # Vite config with React plugin and Tailwind v4 support
├── metadata.json                   # AI Studio app metadata and permissions
├── scripts/
│   └── bq_loader.py                # Python loader script for populating BigQuery from partitioned JSONL files
├── skills/
│   └── mainframe-telemetry-discovery/ # Exportable Jetski Skill package for reuse in other assessment tools
│       ├── SKILL.md                # Master runbook
│       ├── references/             # Schema specs, sizing formulas, wave algorithms
│       ├── scripts/                # Standalone wave generator CLI & loader
│       └── examples/               # Sample telemetry stream and API route templates
└── src/
    ├── main.tsx                    # React application mount entry point
    ├── App.tsx                     # Main layout, navigation, readiness score, and view switcher
    ├── types.ts                    # TypeScript interfaces for all SMF record types
    ├── data.ts                     # Preloaded simulation dataset (z16 specs) and client-side JSONL parser
    ├── index.css                   # Tailwind theme, custom glass-panel styling, custom scrollbars
    └── components/
        ├── OverviewView.tsx        # Compute sizing, MIPS calculation, CPU charts, hot programs
        ├── DataLineageView.tsx     # VSAM ops, QSAM files, GCP target storage strategies
        ├── NetworkIngressView.tsx  # Socket mapping, DVIPA detection, insecure ports, remote IPs
        ├── SecurityView.tsx        # RACF audit violations, auth methods, IAM modernization
        ├── ConsoleLogsView.tsx     # Syslog browser with log filtering and abend badges
        ├── RecommendationsView.tsx # Automated wave grouping, capacity planning, VSAM SQL/NoSQL, CICS decoupling
        ├── McpInsightsView.tsx     # MAT VM connection panel and MCP tool execution UI
        ├── GeminiAssistant.tsx     # Expandable conversational AI drawer
        └── FileDropzone.tsx        # Drag-and-drop file upload for custom JSONL streams
```

---

## 🛠️ Getting Started

### Prerequisites
- **Node.js**: v18.0 or higher (v20+ recommended)
- **npm** or **yarn**
- **Python 3.8+** (optional, for running BigQuery loading scripts)
- **Google Cloud Project** with BigQuery API enabled (optional; offline simulation data is included out-of-the-box)

### Installation
1. Clone the repository:
   ```bash
   git clone https://github.com/rawaljignesh/mainframe-smf-analysis.git
   cd mainframe-smf-analysis
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Configure Environment Variables (Optional):
   Create a `.env` file in the root directory:
   ```env
   # Google Cloud Project ID (for BigQuery queries)
   GOOGLE_CLOUD_PROJECT=your-gcp-project-id

   # Or specify full service account credentials JSON string:
   # GOOGLE_APPLICATION_CREDENTIALS_JSON={"type":"service_account",...}

   # Gemini API Key for conversational telemetry assistant
   GEMINI_API_KEY=your-gemini-api-key
   ```
   *Note: If credentials are not provided, the dashboard automatically falls back to the embedded z16 mainframe telemetry simulation stream.*

### Running the Application
```bash
# Start backend server with Vite middleware on http://localhost:3000
npm run dev
```

### Building for Production
```bash
# Compile client bundle and bundle server with esbuild
npm run build

# Start production server
npm run start
```

---

## 📦 Standalone CLI Tools

### 1. Batch Wave Generator & Sizing CLI
You can run the batch wave planner and compute sizing engine on any JSON or JSONL telemetry file directly from your terminal without launching the UI:
```bash
node skills/mainframe-telemetry-discovery/scripts/wave_generator.cjs skills/mainframe-telemetry-discovery/examples/sample_telemetry.jsonl
```

### 2. Ingesting Telemetry into BigQuery
To ingest raw, partitioned JSONL files into BigQuery:
```bash
python3 scripts/bq_loader.py --base_dir ./telemetry_data --project_id your-gcp-project-id --dataset_id smf_analysis
```

---

## 🧩 Reusable Skills Package (`skills/`)

This project packages its entire discovery, sizing, and wave planning capability into a modular **Jetski Skill** located at:
`skills/mainframe-telemetry-discovery/`

You can import this skill directly into any other codebase or AI assistant workspace:
```bash
# Copy into another project workspace
cp -r skills/mainframe-telemetry-discovery /path/to/another-assessment-project/skills/

# Or install globally for Antigravity / Jetski
mkdir -p ~/.gemini/config/skills/
cp -r skills/mainframe-telemetry-discovery ~/.gemini/config/skills/
```

---

## 📄 License

Apache-2.0
