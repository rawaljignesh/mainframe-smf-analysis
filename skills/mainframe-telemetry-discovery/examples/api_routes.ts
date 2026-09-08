/**
 * Drop-in API Route Handlers for Mainframe Telemetry, MCP, and Gemini Assistant
 * Express.js Router Example
 */

import { Router } from 'express';
import { BigQuery } from '@google-cloud/bigquery';
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { StreamableHTTPClientTransport } from '@modelcontextprotocol/sdk/client/streamableHttp.js';
import { GoogleGenAI, Type } from '@google/genai';

export const telemetryRouter = Router();

const bq = new BigQuery({
  projectId: process.env.GOOGLE_CLOUD_PROJECT || 'g4-generic-use'
});
const datasetId = 'smf_analysis';

/**
 * 1. Fetch telemetry from BigQuery or Fallback
 */
telemetryRouter.get('/api/telemetry', async (req, res) => {
  try {
    const fetchData = async (table: string, limit = 5000) => {
      try {
        let query = `SELECT * FROM \`${datasetId}.${table}\` LIMIT ${limit}`;
        if (table === 'cics_performance') {
          query = `SELECT event_timestamp, CPUTONCP, CPZPUTI, response_time_ms, system_overhead_ms, program_name, transaction_id FROM \`${datasetId}.${table}\` LIMIT ${limit}`;
        } else if (table === 'db2_accounting') {
          query = `SELECT sql_select_count, sql_update_count, lock_wait_time_ms, db2_group_name, db2_member_name, correlation_id FROM \`${datasetId}.${table}\` LIMIT ${limit}`;
        }
        const [rows] = await bq.query(query);
        const [meta] = await bq.dataset(datasetId).table(table).get();
        return {
          rows: rows.map(r => Object.fromEntries(Object.entries(r).map(([k, v]) => [k, (v && typeof v === 'object' && (v as any).value) ? (v as any).value : v]))),
          totalCount: parseInt(meta.metadata.numRows, 10) || rows.length
        };
      } catch (err) {
        console.warn(`Could not query table ${table}:`, (err as any).message);
        return { rows: [], totalCount: 0 };
      }
    };

    const [cics, db2, network, racf, vsam, logs] = await Promise.all([
      fetchData('cics_performance'),
      fetchData('db2_accounting'),
      fetchData('network_topology'),
      fetchData('racf_security'),
      fetchData('vsam_dataset_activity'),
      fetchData('operator_console')
    ]);

    res.json({
      smf110: cics.rows,
      smf101: db2.rows,
      smf119: network.rows,
      smf80: racf.rows,
      smf64: vsam.rows,
      consoleLogs: logs.rows,
      _counts: {
        smf110: cics.totalCount,
        smf101: db2.totalCount,
        smf119: network.totalCount,
        smf80: racf.totalCount,
        smf64: vsam.totalCount,
        consoleLogs: logs.totalCount
      }
    });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

/**
 * 2. Model Context Protocol (MCP) Connect & Tool Inspection
 */
telemetryRouter.post('/api/mcp/connect', async (req, res) => {
  try {
    const { mcpUrl } = req.body;
    if (!mcpUrl) return res.status(400).json({ error: 'mcpUrl is required' });

    const transport = new StreamableHTTPClientTransport(new URL(mcpUrl.trim()));
    const client = new Client({ name: 'assessment-app', version: '1.0.0' }, { capabilities: {} });
    await client.connect(transport);

    const [prompts, resources, tools] = await Promise.all([
      client.listPrompts().catch(() => ({ prompts: [] })),
      client.listResources().catch(() => ({ resources: [] })),
      client.listTools().catch(() => ({ tools: [] }))
    ]);

    res.json({ prompts: prompts.prompts, resources: resources.resources, tools: tools.tools });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

/**
 * 3. Gemini Assistant Chat with Injected Telemetry Dataset Context
 */
telemetryRouter.post('/api/gemini/chat', async (req, res) => {
  try {
    const { messages, contextData } = req.body;
    const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

    let instructions =
      "You are an expert AI assistant analyzing z/OS mainframe telemetry. " +
      "Give concise, high-impact recommendations for Google Cloud migrations. " +
      "Collapse deep technical details in HTML <details> tags.";

    if (contextData) {
      instructions += "\n\nActive Telemetry Context:\n" + JSON.stringify(contextData).slice(0, 40000);
    }

    const history = messages.slice(0, -1).map((m: any) => ({
      role: m.role === 'user' ? 'user' : 'model',
      parts: [{ text: m.text }]
    }));
    const lastMsg = messages[messages.length - 1]?.text || '';

    const chat = ai.chats.create({
      model: 'gemini-3.5-flash',
      history,
      config: { systemInstruction: instructions }
    });

    const response = await chat.sendMessage({ message: lastMsg });
    res.json({ text: response.text });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});
