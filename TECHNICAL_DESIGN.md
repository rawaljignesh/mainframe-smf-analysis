# Technical Design Document: Mainframe SMF Analysis & Cloud Modernization Platform

**Document Status:** Current (v2.4.0)  
**Repository:** `https://github.com/rawaljignesh/mainframe-smf-analysis`  
**License:** Apache-2.0  

---

## 1. Executive Summary & Purpose

The **Mainframe SMF Analysis Platform** (**z/OS Discovery Suite**) is a full-stack web application and telemetry analytics engine designed to accelerate migrations from **IBM z/OS Mainframes** to **Google Cloud Platform (GCP)**.

It ingests **IBM System Management Facility (SMF)** records and z/OS operator console syslogs—either from **Google Cloud BigQuery** (`smf_analysis` dataset), client-side **JSONL/Syslog file uploads**, or an embedded **z16 simulation dataset**—and transforms them into:
- Empirical compute sizing (MIPS to GCP vCPU/RAM and C3/C2D/GKE/Cloud Batch recommendations)
- Data lineage and VSAM SQL vs. NoSQL target state matrices
- TCP/IP ingress, cleartext protocol, and DVIPA high-availability audits
- RACF security posture and `ICH408I` violation correlation
- Automated batch migration wave partitioning with cross-wave CDC replication detection
- CICS-to-Db2 microservice bounded context decoupling
- Conversational AI analysis powered by **Gemini 3.5 Flash** (`@google/genai`) and remote **Model Context Protocol (MCP)** tool orchestration (`@modelcontextprotocol/sdk`).

---

## 2. System Architecture

### 2.1 High-Level Component Topology

```mermaid
flowchart TD
    subgraph Mainframe["IBM z/OS Mainframe Telemetry"]
        SMF["SMF 30, 64, 80, 101, 102, 110, 116, 119, 14/15"]
        SYSLOG["z/OS Operator Console Syslog"]
    end

    subgraph Ingestion["Batch Ingestion (Python)"]
        BQLoader["scripts/bq_loader.py"]
    end

    subgraph GCP["Google Cloud Platform"]
        BQ[("BigQuery Dataset: smf_analysis")]
        Gemini["Gemini 3.5 Flash API (@google/genai)"]
    end

    subgraph Backend["Express Backend Service (server.ts :3000)"]
        REST["GET /api/telemetry"]
        MCPBridge["POST /api/mcp/connect, /execute, /chat"]
        GeminiChat["POST /api/gemini/chat"]
        Static["Vite Dev Middleware / Prod Static (dist/)"]
    end

    subgraph External["External Assessment Server"]
        MAT["MAT MCP Server (Streamable HTTP / SSE)"]
    end

    subgraph Frontend["React 19 SPA (src/)"]
        App["App.tsx (State, Readiness Score, Navigation)"]
        Pillars["7 Assessment Pillars (Views)"]
        Dropzone["FileDropzone.tsx (Client JSONL Parser)"]
        Drawer["GeminiAssistant.tsx (AI Drawer)"]
        Preloaded["src/data.ts (PRELOADED_DATASET)"]
    end

    SMF -->|Partitioned JSONL| BQLoader
    SYSLOG -->|Partitioned JSONL| BQLoader
    BQLoader -->|WRITE_APPEND| BQ
    BQ -->|SQL Queries & Metadata| REST
    REST --> App
    Preloaded -->|Fallback| App
    Dropzone -->|parseTelemetryJSONL| App
    App --> Pillars
    App --> Drawer
    Drawer -->|POST /api/gemini/chat| GeminiChat
    GeminiChat --> Gemini
    Pillars -->|McpInsightsView| MCPBridge
    MCPBridge -->|StreamableHTTPClientTransport| MAT
    MCPBridge -->|Tool Calling Loop| Gemini
```

### 2.2 Technology Stack

| Layer | Technology | Version / Package | Purpose |
| :--- | :--- | :--- | :--- |
| **Frontend UI** | React, TypeScript | `react@^19.0.1`, `typescript@~5.8.2` | SPA component architecture and strict typing |
| **Build & Styling** | Vite, Tailwind CSS v4 | `vite@^6.2.3`, `@tailwindcss/vite@^4.1.14` | Bundling, HMR, and dark-mode glassmorphic UI |
| **Data Visualization** | Recharts, Lucide, Motion | `recharts@^3.9.2`, `lucide-react@^0.546.0`, `motion@^12.23.24` | Area/Bar/Pie charts, icons, view transitions |
| **Backend Server** | Node.js, Express, tsx/esbuild | `express@^4.21.2`, `tsx@^4.21.0`, `esbuild@^0.25.0` | API gateway, BigQuery client, MCP & Gemini proxy |
| **Cloud Data Warehouse** | Google Cloud BigQuery | `@google-cloud/bigquery@^8.3.1` | Telemetry storage and SQL aggregation |
| **AI & Agentic Protocol** | Gemini SDK, MCP SDK | `@google/genai@^2.4.0`, `@modelcontextprotocol/sdk@^1.29.0` | Conversational insights and remote MCP tool execution |
| **Ingestion Script** | Python 3 | `google-cloud-bigquery` | Partitioned JSONL-to-BigQuery loader |

---

## 3. Data Ingestion & Storage Layer

### 3.1 BigQuery Loader (`scripts/bq_loader.py`)
The Python CLI `scripts/bq_loader.py` ingests partitioned JSONL telemetry dumps into BigQuery:
- **Expected Directory Hierarchy**: `<base_dir>/<record_type>/system_id=<SYSID>/dt=<YYYY-MM-DD>/*.jsonl`
- **Table Naming**: Strips `dataset=` and replaces `-` with `_` in `<record_type>` to form `<project_id>.<dataset_id>.<table_name>`.
- **Enrichment**: Parses `system_id` and `log_date` from folder names and injects them into each JSON record via a temporary `.tmp` file before loading.
- **Load Configuration**: `SourceFormat.NEWLINE_DELIMITED_JSON`, `autodetect=True`, `WriteDisposition.WRITE_APPEND`. Dataset is auto-created in location `US` if absent.

### 3.2 BigQuery Dataset (`smf_analysis`)
The backend (`server.ts`) queries 10 tables in the `smf_analysis` dataset:

| SMF Record / Source | BigQuery Table | Query Strategy in `GET /api/telemetry` |
| :--- | :--- | :--- |
| **SMF 110** (CICS Performance) | `cics_performance` | Projected columns (`event_timestamp`, `CPUTONCP`, `CPZPUTI`, `response_time_ms`, `system_overhead_ms`, `program_name`, `transaction_id`), `LIMIT 5000` |
| **SMF 101** (Db2 Accounting) | `db2_accounting` | Projected columns (`sql_select_count`, `sql_update_count`, `lock_wait_time_ms`, `db2_group_name`, `db2_member_name`, `correlation_id`), `LIMIT 5000` |
| **SMF 119** (TCP/IP Ingress) | `network_topology` | Projected column (`local_port`), `LIMIT 5000` |
| **SMF 80** (RACF Security) | `racf_security` | `SELECT *`, `LIMIT 5000` |
| **SMF 14/15** (Sequential Datasets) | `sequential_dataset_activity` | `GROUP BY job_name, dataset_name, open_type` (fallback: `SELECT *`) |
| **SMF 64** (VSAM Cluster Activity) | `vsam_dataset_activity` | `GROUP BY job_name, vsam_cluster_name` with `SUM(records_inserted)`, `SUM(records_deleted)`, `SUM(records_retrieved)` |
| **Console Logs** (z/OS Syslog) | `operator_console` | `SELECT *`, `LIMIT 5000` |
| **SMF 116** (IBM MQ Series) | `mq_accounting` | Projected columns (`mq_qsg_name`, `queue_manager_name`), `LIMIT 5000` |
| **SMF 30** (Job Termination) | `job_termination` | `SELECT *`, `LIMIT 100000` |
| **SMF 102** (Db2 Performance) | `db2_performance` | `SELECT *`, `LIMIT 5000` |

> **Note:** For every table, `server.ts` also reads `metadata.metadata.numRows` from the BigQuery table metadata API to populate `_counts` so the UI displays true dataset volumes even when rows are sampled or aggregated.

### 3.3 Client-Side Fallback & JSONL Parser (`src/data.ts`)
- **Offline Simulation**: If `/api/telemetry` fails or BigQuery is unconfigured, `App.tsx` falls back to `PRELOADED_DATASET` (synthetic `PRD1` z16 telemetry).
- **Custom Upload (`FileDropzone.tsx`)**: Reads `.jsonl` or raw syslog files in-browser via `FileReader` and parses them with `parseTelemetryJSONL(text)`.
  - JSON lines are routed by `record.record_type` (`110`, `101`, `119`, `80`, `14`, `15`, `64`, `30`) or `console_line`/`msg_id`.
  - Non-JSON lines matching `DFHFC0501`, `ICH408I`, `HASP`, or `IEF404I` are extracted as `ConsoleLogRecord` entries.

---

## 4. Data Model (`src/types.ts`)

All telemetry records are strongly typed in `src/types.ts` under the `MainframeTelemetryDataset` container:

```typescript
export interface MainframeTelemetryDataset {
  smf110: SMF110Record[];       // CICS: transaction_id, program_name, CPUTONCP, CPZPUTI, FCVSWTT, response_time_ms, abend_code
  smf101: SMF101Record[];       // Db2 Accounting: correlation_id, auth_id, sql_select_count, sql_update_count, lock_wait_time_ms, db2_group_name
  smf119: SMF119Record[];       // Network: local_ip, remote_ip, local_port, remote_port, application_name, bytes_sent, bytes_received, record_subtype
  smf80: SMF80Record[];         // RACF: user_id, source_ip, appl_name, event_code, event_qualifier (0=ok, 1=fail), resource_name, auth_method
  smf1415: SMF1415Record[];     // Non-VSAM: job_name, program_name, dataset_name, volume_serial, open_type ('INPUT' | 'OUTPUT')
  smf64: SMF64Record[];         // VSAM: vsam_cluster_name, job_name, records_inserted, records_deleted, records_retrieved
  smf116: SMF116Record[];       // MQ: queue_manager_name, mq_qsg_name, mq_put_count, mq_get_count
  smf30?: SMF30Record[];        // Job Term: record_subtype, job_name, step_name, cpu_time / cpu_time_ms, memory_peak / memory_used_kb
  smf102?: SMF102Record[];      // Db2 Perf: db2_subsystem, plan_name, statement_type
  consoleLogs: ConsoleLogRecord[]; // Syslog: system_id, event_timestamp, msg_id, console_line
  _counts?: Record<string, number>; // True BigQuery table row counts
}
```

---

## 5. Backend Service Design (`server.ts`)

The Express server listens on `0.0.0.0:3000` and serves both the REST API and the frontend application.

### 5.1 Authentication & Environment Configuration
- **BigQuery Credentials**:
  - If `GOOGLE_APPLICATION_CREDENTIALS_JSON` is set, it parses the JSON service account key and extracts `credentials` and `projectId`.
  - Otherwise, it uses `GOOGLE_CLOUD_PROJECT` (defaulting to `"g4-generic-use"`) with Application Default Credentials (ADC).
- **Gemini API**: Uses `process.env.GEMINI_API_KEY` via `@google/genai` with `model: "gemini-3.5-flash"`.

### 5.2 API Endpoints

#### `GET /api/telemetry`
- Executes parallel queries across all 10 BigQuery tables using `Promise.all`.
- Normalizes BigQuery `BigQueryDate` / `BigQueryTimestamp` wrapper objects (`{ value: "..." }`) into plain primitive strings.
- Returns `{ smf110, smf101, ..., _counts }`. On individual table errors, gracefully returns `{ rows: [], totalCount: 0 }`.

#### `POST /api/mcp/connect`
- **Body**: `{ mcpUrl: string }`
- Instantiates an `@modelcontextprotocol/sdk` `Client` (`mainframe-modernization-app` v1.0.0) over `StreamableHTTPClientTransport(new URL(mcpUrl.trim()))`.
- Fetches `listPrompts()`, `listResources()`, and `listTools()` in parallel and returns them to the UI.

#### `POST /api/mcp/execute`
- **Body**: `{ mcpUrl: string, type: 'tool' | 'prompt' | 'resource', name: string, args?: object }`
- Connects to the MCP server and dispatches `callTool`, `getPrompt`, or `readResource`.

#### `POST /api/mcp/chat`
- **Body**: `{ mcpUrl: string, messages: Array<{ role: 'user' | 'model', text: string }> }`
- Connects to the MCP server, lists available tools, and maps each tool's JSON Schema `inputSchema` into Gemini `FunctionDeclaration` types (`STRING`, `NUMBER`, `INTEGER`, `BOOLEAN`, `ARRAY`, `OBJECT`), sanitizing tool names with `replace(/[^a-zA-Z0-9_]/g, '_')`.
- Runs an agentic `while (functionCalls && functionCalls.length > 0)` loop:
  1. Sends user message to `gemini-3.5-flash`.
  2. Executes any requested `functionCalls` against `mcpClient.callTool`.
  3. Feeds `functionResponse` objects back into `chat.sendMessage` until Gemini produces a final text response.
- Returns `{ text, toolResults }`.

#### `POST /api/gemini/chat`
- **Body** (`limit: "50mb"`): `{ messages: Array<{ role, text }>, contextData?: object }`
- Injects up to 50,000 characters of serialized `contextData` into `systemInstruction` along with formatting rules (concise lead summary, `<details>/<summary>` collapsible blocks for raw breakdowns).
- Returns `{ text }`.

### 5.3 Development vs. Production Serving
- **Development (`NODE_ENV !== "production"`)**: Mounts Vite in `middlewareMode: true` (`appType: "spa"`).
- **Production (`NODE_ENV === "production"`)**: Serves static assets from `dist/` with a wildcard `*` fallback to `dist/index.html`.

---

## 6. Frontend Architecture (`src/`)

### 6.1 Application Shell (`src/App.tsx`)
- Manages global `dataset`, `loadedFilename`, `isLoading`, `activeView`, and `isGeminiOpen`.
- Fetches `/api/telemetry` on mount; falls back to `PRELOADED_DATASET` if unavailable.
- Computes sidebar **Telemetry Streams** counters (`recordCounts`) and the **Cloud Readiness** percentage widget.
- Provides a resizable **Gemini AI Assistant** slide-over drawer (`GeminiAssistant.tsx`) and a sidebar **Custom Data Upload** dropzone (`FileDropzone.tsx`).

### 6.2 Assessment Pillars (Views)

| View ID | Component | Primary Data Sources | Key Capabilities |
| :--- | :--- | :--- | :--- |
| `OVERVIEW` | `OverviewView.tsx` | SMF 110, SMF 101 | Hourly CP vs. zIIP `AreaChart`, response time KPIs, Db2 lock wait metrics, MIPS/vCPU/RAM sizing projections, hot program distribution |
| `DATA_LINEAGE` | `DataLineageView.tsx` | SMF 64, SMF 14/15 | VSAM cluster insert/retrieve/delete `BarChart`, searchable & sortable QSAM/BSAM dataset catalog with volume serials and access types |
| `NETWORK` | `NetworkIngressView.tsx` | SMF 119 | Port audit (21 FTP, 23 Telnet, 80 HTTP, 443 HTTPS, 1433 DRDA), DVIPA detection (`record_subtype` 32–37), remote IP traffic share (MB) |
| `SECURITY` | `SecurityView.tsx` | SMF 80, Console Logs | Auth method distribution (`PASSWORD`, `PASSTICKET`, `MFA`), top offending users, unified timeline of `event_qualifier === 1` and `ICH408I` alerts |
| `CONSOLE` | `ConsoleLogsView.tsx` | Console Logs | Real-time syslog viewer with category tabs (`ALL`, `RACF`, `ABEND`, `JES`), text search, and severity-coded badges |
| `RECOMMENDATIONS` | `RecommendationsView.tsx` | All SMF Streams | Multi-tab modernization planner: Compute sizing, Storage/MQ/Db2/DVIPA/RACF recs, VSAM SQL vs. NoSQL matrix, Batch Wave Planner, CICS-to-Db2 decoupling |
| `MCP_INSIGHTS` | `McpInsightsView.tsx` | Remote MAT MCP Server | Connection form (default `http://192.168.169.2:8088/mcp`) and interactive Markdown chat backed by `/api/mcp/chat` |

### 6.3 Gemini Assistant (`src/components/GeminiAssistant.tsx`)
- Supports drag-to-resize on desktop (`300px` to `80vw`) and full-width overlay on mobile (`<= 768px`).
- Sends `recordCounts` plus 5-row samples of `smf110`, `smf101`, `smf119`, `smf80`, `smf1415`, and `smf64` as `contextData` to `/api/gemini/chat`.
- Renders responses with `react-markdown` and `rehype-raw` (enabling collapsible `<details>` HTML blocks).

---

## 7. Core Algorithms & Heuristics

### 7.1 Cloud Readiness Score (`src/App.tsx`)
Computed dynamically on the active `dataset`:

$$\text{Readiness \%} = \min\left(100,\; \text{round}\left(72 + \min(18,\; \text{zIIP\_Offload\_Rate} \times 0.2) + \text{Socket\_Offset}\right)\right)$$

Where:
- $\text{zIIP\_Offload\_Rate} = \frac{\sum \text{CPZPUTI}}{\sum \text{CPUTONCP} + \sum \text{CPZPUTI}} \times 100$
- $\text{Socket\_Offset} = \frac{\text{Count}(\text{port} \in \{443, 1433\})}{\text{Total SMF 119}} \times 10$ (defaults to `5` when `Total SMF 119 === 0`).

### 7.2 Compute & MIPS Sizing (`OverviewView.tsx` & `RecommendationsView.tsx`)
- **Hourly Peak Binning (`OverviewView.tsx`)**: Groups `smf110` records by hour (`HH:00`), sums `CPUTONCP`, takes `maxCPInAnyMinute`, and computes:
  - $\text{Estimated MIPS} = \text{maxCP} \times 15$
  - $\text{Recommended vCPUs} = \max(2,\; \lceil \text{Estimated MIPS} \times 0.015 \rceil)$
  - $\text{RAM (GB)} = \text{Recommended vCPUs} \times 4$
- **Window Average Heuristic (`RecommendationsView.tsx`)**: Sums `CPUTONCP` (ms) divided by `1000` over a 900-second window, scaled by `1000` MIPS/CP (minimum `50` MIPS), recommending `C3`/`C2D` GKE node pools.

### 7.3 VSAM Target State Matrix (`RecommendationsView.tsx`)
Evaluates SMF 64 clusters using `writeRatio = (inserted + deleted) / totalOps` and `splitStress` (`High` if `inserted + deleted > 100,000`, `Medium` if `> 10,000`, else `Low`):
- `jobs.size <= 2 && writeRatio > 0.3` $\rightarrow$ **NoSQL** (Cloud Bigtable / Firestore)
- `jobs.size > 2 && writeRatio <= 0.3` $\rightarrow$ **SQL** (Cloud SQL / AlloyDB)
- `splitStress === "High"` $\rightarrow$ **NoSQL** (Cloud Bigtable)
- `writeRatio < 0.1` $\rightarrow$ **Cache + SQL** (Memorystore Redis + Cloud SQL)
- Default $\rightarrow$ **SQL**

### 7.4 Automated Batch Migration Wave Planner (`RecommendationsView.tsx`)
1. Builds read/write access sets per dataset from SMF 14/15 (`INPUT`/`OUTPUT`) and SMF 64 (`records_retrieved`, `records_inserted`/`deleted`).
2. Constructs an undirected `strongDeps` graph for **Write $\rightarrow$ Read** and **Write $\rightarrow$ Write** couplings between distinct jobs.
3. Classifies jobs as **`Read-Only`**, **`Self-Sufficient`**, **`Tightly Coupled`**, or **`Orphan`**.
4. Extracts connected components into numbered **Migration Waves** (splitting oversized waves into sub-waves) and flags **Cross-Wave Replication Bridges** requiring CDC or daily sync pipelines.

### 7.5 CICS-to-Db2 Microservice Decoupling
Correlates SMF 110 CICS transactions (`CWBA`, `TRN1`, `TRN2`, `PAYM`, `ACTV`) with SMF 102 Db2 traces via `transaction_id`, `NETUOWPX`, and `correlation_id` to propose bounded microservice contexts (e.g., *Customer Service API*, *Order Management API*, *Inventory & Supply API*, *Financial Core API*) and flags shared-schema tables for extraction into dedicated Domain Services.

---

## 8. Reusable Skills & CLI Tooling (`skills/`)

The `skills/mainframe-telemetry-discovery/` directory packages the discovery logic as a portable skill:
- `SKILL.md`: Master runbook for agentic workflows.
- `references/`: Detailed specs (`smf_schemas.md`, `sizing_and_algorithms.md`, `wave_planning_and_decoupling.md`, `backend_and_mcp_api.md`).
- `scripts/wave_generator.cjs`: Standalone Node.js CLI to run batch wave generation and sizing on local `.jsonl` files without starting the UI.
- `examples/`: Sample telemetry stream (`sample_telemetry.jsonl`) and route templates (`api_routes.ts`).

---

## 9. Build, Deployment & Operations

### 9.1 Environment Variables
| Variable | Required | Default | Description |
| :--- | :--- | :--- | :--- |
| `GOOGLE_CLOUD_PROJECT` | Optional | `g4-generic-use` | GCP Project ID for BigQuery |
| `GOOGLE_APPLICATION_CREDENTIALS_JSON` | Optional | — | Inline Service Account JSON credentials |
| `GEMINI_API_KEY` | For AI Chat | — | Google Gemini API key for `/api/gemini/chat` & `/api/mcp/chat` |
| `NODE_ENV` | Optional | `development` | Set to `production` to serve `dist/` static assets |
| `DISABLE_HMR` | Optional | `false` | Disables Vite HMR and file watching when `true` |

### 9.2 NPM Scripts (`package.json`)
- `npm run dev`: Starts Express + Vite dev middleware via `tsx server.ts` on port `3000`.
- `npm run build`: Runs `vite build` (client) and `esbuild server.ts --bundle --platform=node --format=cjs --packages=external --sourcemap --outfile=dist/server.cjs` (server).
- `npm run start`: Runs `node dist/server.cjs`.
- `npm run lint`: Runs `tsc --noEmit` for TypeScript type checking.

---

## 10. Security Considerations & Known Limitations

1. **No Application-Layer Auth**: Express routes (`/api/telemetry`, `/api/mcp/*`, `/api/gemini/chat`) do not enforce user authentication; the app is intended for internal assessment environments or behind an IAP/VPN boundary.
2. **Per-Request MCP Connections**: `/api/mcp/connect`, `/api/mcp/execute`, and `/api/mcp/chat` instantiate a fresh `StreamableHTTPClientTransport` per request rather than pooling persistent sessions.
3. **Context Window Truncation**: `/api/gemini/chat` truncates `JSON.stringify(contextData)` to 50,000 characters, and `GeminiAssistant.tsx` sends 5-row samples per SMF stream rather than full datasets.
4. **BigQuery Sampling Limits**: `GET /api/telemetry` caps non-aggregated table reads at `5,000` rows (`100,000` for `job_termination`), relying on BigQuery table metadata `numRows` for total counts.
