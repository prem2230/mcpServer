import { Client } from "@modelcontextprotocol/sdk/client";
import { StdioClientTransport } from "@modelcontextprotocol/sdk/client/stdio.js";

const transport = new StdioClientTransport({
    command: "node",
    args: ["server.js"],
});

const client = new Client({name: "test-client", version: "1.0.0"});
await client.connect(transport);

const result = await client.callTool({
  name: "add_note",
  arguments: { title: "Shopping", content: "Buy milk and eggs" },
});

console.log("Add Note Result:", result.content[0].text);

await client.close();