import { StreamableHTTPClientTransport } from '@modelcontextprotocol/sdk/client/streamableHttp.js';
import { Client } from '@modelcontextprotocol/sdk/client/index.js';

async function test() {
  const url = 'http://192.168.169.2:4000/mcp/';
  console.log('Testing', url);
  const transport = new StreamableHTTPClientTransport(new URL(url));
  const client = new Client({ name: "test", version: "1.0.0" }, { capabilities: {} });
  
  try {
    await client.connect(transport);
    console.log('Connected!');
    process.exit(0);
  } catch (e) {
    console.error('Error:', e);
    process.exit(1);
  }
}
test();
