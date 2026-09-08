const fs = require('fs');

let code = fs.readFileSync('server.ts', 'utf8');

const mcpImport = `import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { SSEClientTransport } from "@modelcontextprotocol/sdk/client/sse.js";
// Polyfill EventSource for Node.js
import EventSource from "eventsource";
(global as any).EventSource = EventSource;
`;

code = code.replace('import { BigQuery } from "@google-cloud/bigquery";', mcpImport + '\nimport { BigQuery } from "@google-cloud/bigquery";');

const mcpRoutes = `
  // --- MCP Bridge Endpoints ---
  
  // Cache clients to reuse connections if needed, or create fresh ones.
  // We'll create fresh ones for simplicity in this demo.
  async function connectMcpClient(mcpUrl: string) {
    let baseUrl = mcpUrl.trim();
    if (baseUrl.endsWith('/')) baseUrl = baseUrl.slice(0, -1);
    
    // According to docs, the SSE endpoint is typically under /mcp/sse or /mcp/
    // Let's assume the user provides the base MAT URL (e.g., http://<ip>:8080)
    // The SSE endpoint is \`\${baseUrl}/mcp/sse\`
    const sseUrl = baseUrl.includes('/mcp') ? baseUrl : \`\${baseUrl}/mcp/sse\`;
    
    const transport = new SSEClientTransport(new URL(sseUrl));
    const client = new Client({
      name: "mainframe-modernization-app",
      version: "1.0.0"
    }, { capabilities: { prompts: {}, resources: {}, tools: {} } });
    
    await client.connect(transport);
    return client;
  }

  app.post("/api/mcp/connect", express.json(), async (req, res) => {
    try {
      const { mcpUrl } = req.body;
      if (!mcpUrl) return res.status(400).json({ error: "mcpUrl is required" });

      const client = await connectMcpClient(mcpUrl);
      
      const [prompts, resources, tools] = await Promise.all([
        client.listPrompts().catch(() => ({ prompts: [] })),
        client.listResources().catch(() => ({ resources: [] })),
        client.listTools().catch(() => ({ tools: [] }))
      ]);

      res.json({
        prompts: prompts.prompts || [],
        resources: resources.resources || [],
        tools: tools.tools || []
      });
    } catch (error: any) {
      console.error("MCP Connect Error:", error);
      res.status(500).json({ error: error.message || "Failed to connect to MCP server" });
    }
  });

  app.post("/api/mcp/execute", express.json(), async (req, res) => {
    try {
      const { mcpUrl, type, name, args } = req.body;
      const client = await connectMcpClient(mcpUrl);
      
      let result;
      if (type === 'tool') {
        result = await client.callTool({ name, arguments: args || {} });
      } else if (type === 'prompt') {
        result = await client.getPrompt({ name, arguments: args || {} });
      } else if (type === 'resource') {
        result = await client.readResource({ uri: name });
      } else {
        return res.status(400).json({ error: "Invalid type" });
      }
      
      res.json(result);
    } catch (error: any) {
      console.error("MCP Execute Error:", error);
      res.status(500).json({ error: error.message || "Failed to execute MCP command" });
    }
  });
`;

code = code.replace('// Vite middleware for development', mcpRoutes + '\n  // Vite middleware for development');

fs.writeFileSync('server.ts', code);
