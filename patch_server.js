const fs = require('fs');
let code = fs.readFileSync('server.ts', 'utf8');

code = code.replace(
  "const sseUrl = baseUrl.includes('/mcp') ? baseUrl : `${baseUrl}/mcp/sse`;",
  "// If the user doesn't specify a path, default to /sse\n    const sseUrl = new URL(baseUrl).pathname === '/' ? `${baseUrl}sse` : baseUrl;"
);

// wait, the baseUrl already has trailing slash removed.
// so new URL('http://192.168.169.2:8088').pathname is '/'
code = code.replace(
  "if (baseUrl.endsWith('/')) baseUrl = baseUrl.slice(0, -1);\n    \n    // According to docs, the SSE endpoint is typically under /mcp/sse or /mcp/\n    // Let's assume the user provides the base MAT URL (e.g., http://<ip>:8080)\n    // The SSE endpoint is `${baseUrl}/mcp/sse`\n    const sseUrl = baseUrl.includes('/mcp') ? baseUrl : `${baseUrl}/mcp/sse`;",
  "// Just use the provided URL directly. We trust the user to provide the full SSE endpoint.\n    // If no path is provided, we default to /sse\n    let sseUrl = baseUrl;\n    try {\n      const parsed = new URL(baseUrl);\n      if (parsed.pathname === '/') sseUrl = baseUrl.endsWith('/') ? `${baseUrl}sse` : `${baseUrl}/sse`;\n    } catch (e) {}\n"
);

fs.writeFileSync('server.ts', code);
