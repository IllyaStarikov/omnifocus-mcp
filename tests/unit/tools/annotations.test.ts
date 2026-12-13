import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { InMemoryTransport } from "@modelcontextprotocol/sdk/inMemory.js";
import { createServer } from "../../../src/server.js";

const READ_ONLY_TOOLS = [
  "get_database_summary", "search", "dump_database",
  "list_tasks", "get_task", "get_inbox_tasks", "get_flagged_tasks", "get_today_completed_tasks",
  "list_task_notifications", "get_task_count",
  "list_projects", "get_project", "get_review_queue", "get_project_tasks",
  "list_folders", "get_folder", "list_tags", "get_tag",
  "list_perspectives", "get_perspective_tasks",
];
const DESTRUCTIVE_TOOLS = ["delete_task", "batch_delete_tasks", "delete_project", "delete_folder", "delete_tag"];

describe("tool annotations", () => {
  let tools: Array<{ name: string; annotations?: Record<string, unknown> }>;
  let close: () => Promise<void>;

  beforeAll(async () => {
    const { server } = createServer();
    const [clientTransport, serverTransport] = InMemoryTransport.createLinkedPair();
    const client = new Client({ name: "test-client", version: "1.0.0" });
    await server.connect(serverTransport);
    await client.connect(clientTransport);
    tools = (await client.listTools()).tools;
    close = async () => { await client.close(); await server.close(); };
  });

  afterAll(async () => { await close(); });

  it("annotates every tool as closed-world with an explicit readOnlyHint", () => {
    for (const tool of tools) {
      expect(tool.annotations?.openWorldHint, tool.name).toBe(false);
      expect(typeof tool.annotations?.readOnlyHint, tool.name).toBe("boolean");
    }
  });

  it("marks exactly the read tools as read-only", () => {
    const readOnly = tools.filter((t) => t.annotations?.readOnlyHint).map((t) => t.name);
    expect(readOnly.sort()).toEqual([...READ_ONLY_TOOLS].sort());
  });

  it("marks exactly the permanent deletes as destructive", () => {
    const destructive = tools.filter((t) => t.annotations?.destructiveHint).map((t) => t.name);
    expect(destructive.sort()).toEqual([...DESTRUCTIVE_TOOLS].sort());
  });
});
