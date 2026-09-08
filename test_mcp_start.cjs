const { SSEClientTransport } = require("@modelcontextprotocol/sdk/client/sse.js");
global.EventSource = require("eventsource");

async function test() {
  try {
    const transport = new SSEClientTransport(new URL("http://localhost:8080/mcp/sse"));
    await transport.start();
  } catch (e) {
    console.error(e);
  }
}
test();
