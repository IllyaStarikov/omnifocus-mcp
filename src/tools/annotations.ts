import type { ToolAnnotations } from "@modelcontextprotocol/sdk/types.js";

// MCP tool hints let clients auto-approve safe reads and warn before permanent deletes.
export const READ_ONLY: ToolAnnotations = { readOnlyHint: true, openWorldHint: false };
export const WRITE: ToolAnnotations = { readOnlyHint: false, destructiveHint: false, openWorldHint: false };
export const DESTRUCTIVE: ToolAnnotations = { readOnlyHint: false, destructiveHint: true, openWorldHint: false };
