const fs = require('fs');
let code = fs.readFileSync('server.ts', 'utf8');

code = code.replace(
  'import { SSEClientTransport } from "@modelcontextprotocol/sdk/client/sse.js";',
  'import { StreamableHTTPClientTransport } from "@modelcontextprotocol/sdk/client/streamableHttp.js";\nimport { SSEClientTransport } from "@modelcontextprotocol/sdk/client/sse.js";'
);

code = code.replace(
  'const transport = new SSEClientTransport(new URL(sseUrl));',
  '// Try StreamableHTTPClientTransport first, or fallback to SSEClientTransport depending on the setup\n    // For this specific server, we use StreamableHTTPClientTransport\n    const transport = new StreamableHTTPClientTransport(new URL(sseUrl));'
);

fs.writeFileSync('server.ts', code);
