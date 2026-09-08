import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StreamableHTTPClientTransport } from "@modelcontextprotocol/sdk/client/streamableHttp.js";
import { SSEClientTransport } from "@modelcontextprotocol/sdk/client/sse.js";
// Polyfill EventSource for Node.js
// Node 22 has global EventSource

import { BigQuery } from "@google-cloud/bigquery";

async function startServer() {
  const app = express();
  const PORT = 3000;
  
  const bqOptions: any = {};
  
  if (process.env.GOOGLE_APPLICATION_CREDENTIALS_JSON) {
    try {
      const credentials = JSON.parse(process.env.GOOGLE_APPLICATION_CREDENTIALS_JSON);
      bqOptions.credentials = credentials;
      if (credentials.project_id) {
        bqOptions.projectId = credentials.project_id;
      }
    } catch (e) {
      console.error("Failed to parse GOOGLE_APPLICATION_CREDENTIALS_JSON");
    }
  } else {
    bqOptions.projectId = process.env.GOOGLE_CLOUD_PROJECT || "g4-generic-use";
  }

  const bq = new BigQuery(bqOptions);
  const datasetId = "smf_analysis";

  // API route to fetch data from BigQuery
  app.get("/api/telemetry", async (req, res) => {
    try {
      // Helper function to fetch data and total count
      const fetchData = async (table: string, limit = 1000000) => {
        try {
          // Optimized query to fetch only necessary columns
          let query = '';
          if (table === 'cics_performance') {
            query = `SELECT event_timestamp, CPUTONCP, CPZPUTI, response_time_ms, system_overhead_ms, program_name, transaction_id FROM \`${datasetId}.${table}\` LIMIT ${limit}`;
          } else if (table === 'db2_accounting') {
            query = `SELECT sql_select_count, sql_update_count, lock_wait_time_ms, db2_group_name, db2_member_name, correlation_id FROM \`${datasetId}.${table}\` LIMIT ${limit}`;
          } else if (table === 'network_topology') {
            query = `SELECT local_port FROM \`${datasetId}.${table}\` LIMIT ${limit}`;
          } else if (table === 'mq_accounting') {
            query = `SELECT mq_qsg_name, queue_manager_name FROM \`${datasetId}.${table}\` LIMIT ${limit}`;
          } else if (table === 'job_termination') {
            query = `SELECT * FROM \`${datasetId}.${table}\` LIMIT ${limit}`;
          } else {
            query = `SELECT * FROM \`${datasetId}.${table}\` LIMIT ${limit}`;
          }
          console.log(`Executing query: ${query}`);
          const [rows] = await bq.query(query);
          console.log(`Query returned ${rows.length} rows for table ${table}`);
          
          // Clean up BigQueryDate and BigQueryTimestamp objects
          const cleanedRows = rows.map(row => {
            const newRow: any = { ...row };
            for (const key in newRow) {
              if (newRow[key] && typeof newRow[key] === 'object' && newRow[key].value) {
                newRow[key] = newRow[key].value;
              }
            }
            return newRow;
          });
          
          // Get total count from table metadata
          const [metadata] = await bq.dataset(datasetId).table(table).get();
          const totalCount = parseInt(metadata.metadata.numRows, 10) || cleanedRows.length;
          console.log(`Total count for table ${table} is ${totalCount}, rows returned is ${cleanedRows.length}`);
          
          return { rows: cleanedRows, totalCount };
        } catch (error) {
          console.error(`Error fetching table ${table}:`, error);
          return { rows: [], totalCount: 0 };
        }
      };

      // Custom query for SMF 14/15 to get unique job/dataset/access combinations
      const fetchSeqAccess = async () => {
        try {
          const query = 'SELECT job_name, dataset_name, open_type FROM `smf_analysis.sequential_dataset_activity` GROUP BY job_name, dataset_name, open_type';
          const [job] = await bq.createQueryJob({ query: query });
          const [rows] = await job.getQueryResults();
          const [meta] = await bq.dataset('smf_analysis').table('sequential_dataset_activity').get();
          return { rows: rows, totalCount: parseInt(meta.metadata.numRows, 10) || rows.length };
        } catch (error) {
          console.error("Error fetching sequential access:", error);
          return await fetchData("sequential_dataset_activity"); // fallback
        }
      };

      // Custom query for SMF 64 to get unique job/dataset/access combinations
      const fetchVsamAccess = async () => {
        try {
          const query = 'SELECT job_name, vsam_cluster_name, SUM(records_inserted) as records_inserted, SUM(records_deleted) as records_deleted, SUM(records_retrieved) as records_retrieved FROM `smf_analysis.vsam_dataset_activity` GROUP BY job_name, vsam_cluster_name';
          const [job] = await bq.createQueryJob({ query: query });
          const [rows] = await job.getQueryResults();
          const [meta] = await bq.dataset('smf_analysis').table('vsam_dataset_activity').get();
          return { rows: rows, totalCount: parseInt(meta.metadata.numRows, 10) || rows.length };
        } catch (error) {
          console.error("Error fetching vsam access:", error);
          return await fetchData("vsam_dataset_activity"); // fallback
        }
      };

      // Custom query for SMF 30 to get all SMF 30 records
      const fetchAllJobTermination = async () => {
        try {
          // Use fetchData to get the data reliably
          const data = await fetchData("job_termination", 100000); // Fetch more records
          if (data.rows.length > 0) {
            console.log("SMF30 sample row keys:", Object.keys(data.rows[0]));
          }
          return { rows: data.rows, totalCount: data.totalCount };
        } catch (error) {
          console.error("Error fetching SMF30:", error);
          return { rows: [], totalCount: 0 };
        }
      };
      
      const [
        cics,
        db2,
        network,
        racf,
        seq,
        vsam,
        consoleData,
        mq,
        jobTerm,
        db2Perf
      ] = await Promise.all([
        fetchData("cics_performance", 5000),
        fetchData("db2_accounting", 5000),
        fetchData("network_topology", 5000),
        fetchData("racf_security", 5000),
        fetchSeqAccess(),
        fetchVsamAccess(),
        fetchData("operator_console", 5000),
        fetchData("mq_accounting", 5000),
        fetchAllJobTermination(),
        fetchData("db2_performance", 5000)
      ]);
      console.log("SMF30 (jobTerm) data length:", jobTerm.rows.length);
      console.log("SMF30 (jobTerm) data sample:", jobTerm.rows.slice(0, 5));

      const dataset = {
        smf110: cics.rows,
        smf101: db2.rows,
        smf119: network.rows,
        smf80: racf.rows,
        smf1415: seq.rows,
        smf64: vsam.rows,
        consoleLogs: consoleData.rows,
        smf116: mq.rows,
        smf30: jobTerm.rows,
        smf102: db2Perf.rows,
        
        // Include counts for UI
        _counts: {
          smf110: cics.totalCount,
          smf101: db2.totalCount,
          smf119: network.totalCount,
          smf80: racf.totalCount,
          smf1415: seq.totalCount,
          smf64: vsam.totalCount,
          consoleLogs: consoleData.totalCount,
          smf116: mq.totalCount,
          smf30: jobTerm.totalCount,
          smf102: db2Perf.totalCount
        }
      };

      res.json(dataset);
    } catch (error) {
      console.error("Error in /api/telemetry:", error);
      res.status(500).json({ error: "Internal Server Error" });
    }
  });

  
  // --- MCP Bridge Endpoints ---
  
  // Cache clients to reuse connections if needed, or create fresh ones.
  // We'll create fresh ones for simplicity in this demo.
  async function connectMcpClient(mcpUrl: string) {
    // Just use the exact URL provided by the user in the UI
    const sseUrl = mcpUrl.trim();
    
    console.log(`[MCP] Attempting to connect to MCP Server via SSE at: ${sseUrl}`);
    
    // Use StreamableHTTPClientTransport for this specific MCP Server
    const transport = new StreamableHTTPClientTransport(new URL(sseUrl));
    const client = new Client({
      name: "mainframe-modernization-app",
      version: "1.0.0"
    }, { capabilities: {} });
    
    try {
      await client.connect(transport);
      console.log(`[MCP] Successfully connected to ${sseUrl}`);
      return client;
    } catch (err: any) {
      console.error(`[MCP] Failed to connect to ${sseUrl}:`, err.message);
      throw err;
    }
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

  app.post("/api/mcp/chat", express.json(), async (req, res) => {
    try {
      const { mcpUrl, messages } = req.body;
      if (!mcpUrl) return res.status(400).json({ error: "mcpUrl is required" });
      if (!messages || !Array.isArray(messages)) return res.status(400).json({ error: "messages array is required" });

      const { GoogleGenAI, Type } = await import("@google/genai");
      const ai = new GoogleGenAI({
        apiKey: process.env.GEMINI_API_KEY,
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build',
          }
        }
      });

      // Connect to MCP to get tools
      const mcpClient = await connectMcpClient(mcpUrl);
      const toolsResponse = await mcpClient.listTools();
      const mcpTools = toolsResponse.tools || [];
      
      const mapType = (type: any): any => {
        let typeStr = typeof type === 'string' ? type : '';
        if (Array.isArray(type)) {
          typeStr = type.find(t => typeof t === 'string' && t !== 'null') || 'string';
        }
        switch (typeStr.toLowerCase()) {
          case 'string': return Type.STRING;
          case 'number': return Type.NUMBER;
          case 'integer': return Type.INTEGER;
          case 'boolean': return Type.BOOLEAN;
          case 'array': return Type.ARRAY;
          case 'object': return Type.OBJECT;
          default: return Type.STRING;
        }
      };

      const mapProperties = (properties: any) => {
        if (!properties) return undefined;
        const mapped: any = {};
        for (const [key, value] of Object.entries(properties)) {
          mapped[key] = {
            type: mapType((value as any).type),
            description: (value as any).description || '',
          };
          if ((value as any).items) {
              mapped[key].items = { type: mapType((value as any).items.type) };
          }
        }
        return mapped;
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

      const mcpToolMap = new Map(mcpTools.map(t => [t.name.replace(/[^a-zA-Z0-9_]/g, '_'), t]));

      const contents = messages.map(msg => ({
        role: msg.role === 'user' ? 'user' : 'model',
        parts: [{ text: msg.text }]
      }));
      const lastMessage = contents.pop();

      const chat = ai.chats.create({
        model: "gemini-3.5-flash",
        history: contents,
        config: {
          systemInstruction: "You are an AI assistant that analyzes Mainframe Assessment Data. You have access to various MCP tools to query the mainframe assessment server. When the user asks a question, determine if you need to use a tool to get the data. If so, call the appropriate tool. Give concise, insightful answers.",
          tools: geminiTools.length > 0 ? [{ functionDeclarations: geminiTools }] : undefined,
        }
      });

      let response = await chat.sendMessage({ message: lastMessage.parts[0].text });
      let functionCalls = response.functionCalls;
      
      const toolResults = [];
      while (functionCalls && functionCalls.length > 0) {
        const functionResponses = [];
        for (const call of functionCalls) {
          const toolName = call.name;
          const args = call.args || {};
          
          const mcpTool = mcpToolMap.get(toolName);
          if (mcpTool) {
            try {
              console.log(`Calling MCP tool ${mcpTool.name} with args`, args);
              const mcpResult = await mcpClient.callTool({ name: mcpTool.name, arguments: args });
              console.log(`Tool ${mcpTool.name} returned`);
              functionResponses.push({
                name: toolName,
                response: mcpResult
              });
              toolResults.push({ name: toolName, args, result: mcpResult });
            } catch (e: any) {
               functionResponses.push({
                 name: toolName,
                 response: { error: e.message }
               });
            }
          } else {
             functionResponses.push({
                 name: toolName,
                 response: { error: "Tool not found" }
               });
          }
        }
        
        response = await chat.sendMessage({ 
           message: functionResponses.map(fr => ({
             functionResponse: {
               name: fr.name,
               response: fr.response
             }
           })) as any
        });
        functionCalls = response.functionCalls;
      }

      res.json({ text: response.text, toolResults });
    } catch (error: any) {
      console.error("MCP Chat Error:", error);
      res.status(500).json({ error: error.message || "Failed to process chat" });
    }
  });

    app.post("/api/gemini/chat", express.json({limit: "50mb"}), async (req, res) => {
    try {
      const { messages, contextData } = req.body;
      if (!messages || !Array.isArray(messages)) return res.status(400).json({ error: "messages array is required" });
      
      const { GoogleGenAI } = await import("@google/genai");
      const ai = new GoogleGenAI({
        apiKey: process.env.GEMINI_API_KEY,
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build',
          }
        }
      });
      
      let contextString = "You are a helpful AI assistant analyzing mainframe telemetry data. You provide actionable insights.\n\n" +
        "CRITICAL RESPONSE FORMATTING GUIDELINES:\n" +
        "- KEEP YOUR MAIN ANSWERS EXTREMELY CONCISE, DIRECT, AND SCANNABLE. Always lead with a very brief, punchy summary of your answer.\n" +
        "- AVOID WALLS OF TEXT. If you must provide extensive breakdowns, raw telemetry data, lists of tables/records, step-by-step instructions, or deep technical descriptions, you MUST wrap them inside standard HTML <details> and <summary> tags so they are collapsed by default. For example:\n" +
        "  <details>\n" +
        "    <summary>Click to view detailed breakdown</summary>\n" +
        "    - Detailed point A\n" +
        "    - Detailed point B\n" +
        "  </details>\n" +
        "- Use markdown tables, bold key terms, and bullet points inside/outside details to keep information highly organized and beautiful.";
      if (contextData) {
         contextString += "\n\nHere is a summary of the current dataset loaded in the app:\n" + JSON.stringify(contextData).substring(0, 50000); 
      }

      const contents = messages.map(msg => ({
        role: msg.role === 'user' ? 'user' : 'model',
        parts: [{ text: msg.text }]
      }));
      const lastMessage = contents.pop();
      
      const chat = ai.chats.create({
        model: "gemini-3.5-flash",
        history: contents,
        config: {
          systemInstruction: contextString,
        }
      });
      
      const response = await chat.sendMessage({ message: lastMessage.parts[0].text });
      res.json({ text: response.text });
    } catch (error: any) {
      console.error("Gemini Chat Error:", error);
      res.status(500).json({ error: error.message || "Failed to process chat" });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
