const { StreamableHTTPClientTransport } = require("@modelcontextprotocol/sdk/client/streamableHttp.js");
const { Client } = require("@modelcontextprotocol/sdk/client/index.js");

async function test(url) {
  try {
    const transport = new StreamableHTTPClientTransport(new URL(url));
    const client = new Client({ name: "mainframe-modernization-app", version: "1.0.0" }, { capabilities: {} });
    await client.connect(transport);
    console.log("Connected to", url);
  } catch (err) {
    console.error("Error connecting to", url, ":", err.message);
  }
}
test("http://192.168.169.2:8088/mcp");
