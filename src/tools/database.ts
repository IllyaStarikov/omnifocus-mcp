import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { OmniFocusClient } from "../omnifocus/client.js";
import { formatMcpError } from "../utils/errors.js";
import { READ_ONLY, WRITE } from "./annotations.js";

export function registerDatabaseTools(server: McpServer, client: OmniFocusClient): void {
  server.tool(
    "get_database_summary",
    "Get a summary of the OmniFocus database including counts of inbox items, projects, tags, folders, available/due-soon/overdue/flagged tasks",
    {},
    READ_ONLY,
    async () => {
      try {
        const summary = await client.getDatabaseSummary();
        return {
          content: [{ type: "text" as const, text: JSON.stringify(summary, null, 2) }],
        };
      } catch (error) {
        const { message } = formatMcpError(error);
        return { content: [{ type: "text" as const, text: message }], isError: true };
      }
    },
  );

  server.tool(
    "search",
    "Search across all OmniFocus items (tasks, projects, folders, tags) by name or note content",
    {
      query: z.string().min(1).describe("Search query string"),
      limit: z.number().min(1).max(200).optional().describe("Maximum number of results (default 50)"),
    },
    READ_ONLY,
    async ({ query, limit }) => {
      try {
        const results = await client.search(query, limit);
        return {
          content: [{ type: "text" as const, text: JSON.stringify(results, null, 2) }],
        };
      } catch (error) {
        const { message } = formatMcpError(error);
        return { content: [{ type: "text" as const, text: message }], isError: true };
      }
    },
  );

  server.tool(
    "dump_database",
    "Dump the entire OmniFocus database including inbox, projects, folders, tags, and perspectives in a single call. Essential for getting full context.",
    {
      includeCompleted: z.boolean().optional().describe("Include completed/dropped items (default false)"),
      maxDepth: z.number().min(0).optional().describe("Max depth for subtask hierarchy (0 = unlimited, default 0)"),
      hideRecurringDuplicates: z.boolean().optional().describe("Hide future instances of recurring tasks (default false)"),
    },
    READ_ONLY,
    async (args) => {
      try {
        const dump = await client.dumpDatabase(args);
        return {
          content: [{ type: "text" as const, text: JSON.stringify(dump, null, 2) }],
        };
      } catch (error) {
        const { message } = formatMcpError(error);
        return { content: [{ type: "text" as const, text: message }], isError: true };
      }
    },
  );

  server.tool(
    "save_database",
    "Explicitly save the OmniFocus database to disk",
    {},
    WRITE,
    async () => {
      try {
        const result = await client.saveDatabase();
        return {
          content: [{ type: "text" as const, text: JSON.stringify(result, null, 2) }],
        };
      } catch (error) {
        const { message } = formatMcpError(error);
        return { content: [{ type: "text" as const, text: message }], isError: true };
      }
    },
  );

  server.tool(
    "sync_database",
    "Trigger an OmniFocus sync to push local changes to OmniSync and pull updates from other devices. CALL THIS ONCE at the end of any session that mutated data — especially after batch_create_tasks, batch_complete_tasks, batch_delete_tasks, or any sequence of multiple create/update/delete/move operations. Do NOT call after every individual mutation; sync once at the end of the chain. Returns immediately while sync runs in the background.",
    {},
    WRITE,
    async () => {
      try {
        const result = await client.syncDatabase();
        return {
          content: [{ type: "text" as const, text: JSON.stringify(result, null, 2) }],
        };
      } catch (error) {
        const { message } = formatMcpError(error);
        return { content: [{ type: "text" as const, text: message }], isError: true };
      }
    },
  );
}
