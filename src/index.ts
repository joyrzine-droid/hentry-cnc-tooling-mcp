#!/usr/bin/env node
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { createHentryMcpServer } from "./server.js";

async function main(): Promise<void> {
  const server = createHentryMcpServer();
  const transport = new StdioServerTransport();
  await server.connect(transport);
}

main().catch((err: unknown) => {
  console.error("Failed to start hentry-cnc-tooling-mcp:", err);
  process.exit(1);
});
