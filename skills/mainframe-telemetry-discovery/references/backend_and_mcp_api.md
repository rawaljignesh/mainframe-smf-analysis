# Backend API, BigQuery Integration & Model Context Protocol (MCP)

This document contains the backend implementation specifications, BigQuery queries, MCP client transport setup, and Gemini AI endpoints.

---

## 1. BigQuery Telemetry Querying Strategy

BigQuery dataset `smf_analysis` contains partitioned or clustered tables. To achieve sub-second queries on millions of rows:
1. **Projection Pruning**: Never run `SELECT *` on high-frequency tables like `cics_performance` or `db2_accounting`. Project only required metrics.
2. **Metadata Total Counts**: Fetch the total row counts directly from BigQuery table metadata `metadata.metadata.numRows` to avoid costly `COUNT(*)` scans across terabytes of logs.
3. **Timestamp/Date Deserialization**: Clean up BigQuery object wrappers (`row[key].value`) so frontend charts receive standard ISO strings.

### Optimized Query Implementations:
```typescript
import { BigQuery } from "@google-cloud/bigquery";

const bq = new BigQuery({
  projectId: process.env.GOOGLE_CLOUD_PROJECT || "g4-generic-use"
});
const datasetId = "smf_analysis";

// Fetch CICS performance data (SMF 110)
const queryCICS = `
  SELECT event_timestamp, CPUTONCP, CPZPUTI, response_time_ms, system_overhead_ms, program_name, transaction_id 
  FROM \`${datasetId}.cics_performance\` 
  LIMIT 5000
`;

// Fetch Db2 accounting data (SMF 101)
const queryDb2 = `
  SELECT sql_select_count, sql_update_count, lock_wait_time_ms, db2_group_name, db2_member_name, correlation_id 
  FROM \`${datasetId}.db2_accounting\` 
  LIMIT 5000
`;

// Unique QSAM Dataset access combinations (SMF 14/15)
const querySequential = `
  SELECT job_name, dataset_name, open_type 
  FROM \`${datasetId}.sequential_dataset_activity\` 
  GROUP BY job_name, dataset_name, open_type
`;

// Aggregated VSAM cluster operations (SMF 64)
const queryVSAM = `
  SELECT job_name, vsam_cluster_name, 
         SUM(records_inserted) as records_inserted, 
         SUM(records_deleted) as records_deleted, 
         SUM(records_retrieved) as records_retrieved 
  FROM \`${datasetId}.vsam_dataset_activity\` 
  GROUP BY job_name, vsam_cluster_name
`;
```

---

## 2. Model Context Protocol (MCP) Client Bridge

The backend acts as an MCP client connecting to an external **Mainframe Assessment Tool (MAT)** server via Streamable HTTP or Server-Sent Events (SSE).

### MCP Connection Handler
```typescript
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StreamableHTTPClientTransport } from "@modelcontextprotocol/sdk/client/streamableHttp.js";

async function connectMcpClient(mcpUrl: string) {
  const transport = new StreamableHTTPClientTransport(new URL(mcpUrl.trim()));
  const client = new Client(
    { name: "mainframe-modernization-app", version: "1.0.0" },
    { capabilities: {} }
  );
  await client.connect(transport);
  return client;
}
```

### Dynamic Tool Translation for Gemini 3.5
When chatting with Gemini, discovered MCP tools are automatically translated into Gemini function declarations:

```typescript
import { GoogleGenAI, Type } from "@google/genai";

const mapType = (type: any): any => {
  const t = (typeof type === 'string' ? type : 'string').toLowerCase();
  switch (t) {
    case 'string': return Type.STRING;
    case 'number': return Type.NUMBER;
    case 'integer': return Type.INTEGER;
    case 'boolean': return Type.BOOLEAN;
    case 'array': return Type.ARRAY;
    case 'object': return Type.OBJECT;
    default: return Type.STRING;
  }
};

const geminiTools = mcpTools.map(t => ({
  name: t.name.replace(/[^a-zA-Z0-9_]/g, '_'),
  description: t.description || '',
  parameters: t.inputSchema ? {
    type: Type.OBJECT,
    properties: mapProperties(t.inputSchema.properties),
    required: t.inputSchema.required || [],
  } : undefined,
}));
```

---

## 3. Gemini Chat with Telemetry Context Injection

The `/api/gemini/chat` route provides conversational intelligence directly over the loaded telemetry dataset.

### Prompt Formatting Guidelines
```typescript
let contextString = 
  "You are an expert AI assistant analyzing mainframe telemetry data. You provide actionable insights.\n\n" +
  "CRITICAL RESPONSE FORMATTING GUIDELINES:\n" +
  "- KEEP YOUR MAIN ANSWERS EXTREMELY CONCISE, DIRECT, AND SCANNABLE. Lead with a very brief, punchy summary.\n" +
  "- AVOID WALLS OF TEXT. Wrap extensive breakdowns, raw telemetry data, or lists of tables inside standard HTML <details> and <summary> tags so they are collapsed by default.\n" +
  "- Use markdown tables, bold key terms, and bullet points to keep information structured.";

if (contextData) {
  contextString += "\n\nHere is a summary of the current dataset loaded:\n" + JSON.stringify(contextData).substring(0, 50000);
}
```
