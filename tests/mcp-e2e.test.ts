import assert from "node:assert/strict";
import path from "node:path";
import test from "node:test";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StdioClientTransport } from "@modelcontextprotocol/sdk/client/stdio.js";

test("MCP server exposes 5 tools & 3 resources over live stdio JSON-RPC", async () => {
  const transport = new StdioClientTransport({
    command: process.execPath,
    args: [path.resolve("dist/index.js")],
  });
  const client = new Client({ name: "hentry-e2e-test", version: "1.0.0" });

  await client.connect(transport);
  try {
    const toolsResp = await client.listTools();
    const toolNames = toolsResp.tools.map((t) => t.name).sort();
    assert.deepEqual(toolNames, [
      "calc_face_milling_and_coolant",
      "calc_milling_chip_thinning",
      "calc_turning_and_boring_stability",
      "decode_iso_turning_insert",
      "find_hentry_tooling_solution",
    ]);

    const resResp = await client.listResources();
    const uris = resResp.resources.map((r) => r.uri).sort();
    assert.deepEqual(uris, [
      "hentry://engineering/rfq-checklist",
      "hentry://group/profile",
      "hentry://group/sites-directory",
    ]);

    // Call each tool once
    const ct = await client.callTool({
      name: "calc_milling_chip_thinning",
      arguments: {
        diameter_mm: 10,
        flutes: 4,
        radial_ae_mm: 1,
        target_hex_mm: 0.05,
        rpm: 10000,
        axial_ap_mm: 20,
      },
    });
    const ctObj = JSON.parse((ct.content as Array<{ text: string }>)[0].text);
    assert.equal(ctObj.radialChipThinning.k_ct_factor, 1.667);

    const iso = await client.callTool({
      name: "decode_iso_turning_insert",
      arguments: { iso_code: "CNMG 120408" },
    });
    const isoObj = JSON.parse((iso.content as Array<{ text: string }>)[0].text);
    assert.equal(isoObj.isPositive, false);

    const cat = await client.callTool({
      name: "find_hentry_tooling_solution",
      arguments: { operation: "reaming", material_iso: "N", language: "all" },
    });
    const catObj = JSON.parse((cat.content as Array<{ text: string }>)[0].text);
    assert.equal(catObj.sites.length, 4);

    const profile = await client.readResource({ uri: "hentry://group/profile" });
    const profText = (profile.contents[0] as { text: string }).text;
    assert.match(profText, /Guangdong Hentry Tool Technology/);
  } finally {
    await client.close();
  }
});
