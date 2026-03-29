import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";
import { readFileSync, writeFileSync, existsSync } from "fs";

const NOTES_FILE = "./notes.json";

// Load notes from file, or start fresh
function loadNotes() {
  if (existsSync(NOTES_FILE)) {
    return JSON.parse(readFileSync(NOTES_FILE, "utf-8"));
  }
  return [];
}

function saveNotes(notes) {
  writeFileSync(NOTES_FILE, JSON.stringify(notes, null, 2));
}

let notes = loadNotes();

const server = new McpServer({ name: "notes-server", version: "1.0.0" });

server.tool("add_note", "Save a new note",
  { title: z.string(), content: z.string() },
  async ({ title, content }) => {
    const note = { id: Date.now(), title, content, createdAt: new Date().toISOString() };
    notes.push(note);
    saveNotes(notes);  // persist immediately
    return { content: [{ type: "text", text: `Saved! ID: ${note.id}` }] };
  }
);

server.tool("list_notes", "List all notes", {}, async () => {
  if (notes.length === 0) return { content: [{ type: "text", text: "No notes." }] };
  const list = notes.map(n => `[${n.id}] ${n.title}: ${n.content}`).join("\n");
  return { content: [{ type: "text", text: list }] };
});

server.tool("search_notes", "Search notes by keyword",
  { query: z.string() },
  async ({ query }) => {
    const results = notes.filter(n =>
      n.title.includes(query) || n.content.includes(query)
    );
    const list = results.map(n => `[${n.id}] ${n.title}: ${n.content}`).join("\n");
    return { content: [{ type: "text", text: list || `Nothing found for "${query}"` }] };
  }
);

const transport = new StdioServerTransport();
await server.connect(transport);
console.error("Notes server running...");