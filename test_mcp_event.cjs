const { SSEClientTransport } = require("@modelcontextprotocol/sdk/client/sse.js");
const transport = new SSEClientTransport(new URL("http://localhost:8080/mcp/sse"));
console.log("Success");
