import { collectAllCatalogUrls } from "../dist/catalog.js";

const urls = collectAllCatalogUrls();
const headers = { "User-Agent": "Mozilla/5.0 (compatible; HENTRY-MCP-LinkCheck/1.0)" };

let failed = 0;
console.log(`Checking ${urls.length} embedded URLs across 4 HENTRY Group sites...`);

const concurrency = 6;
let idx = 0;

async function worker() {
  while (idx < urls.length) {
    const i = idx++;
    const u = urls[i];
    try {
      const res = await fetch(u, { method: "GET", headers, redirect: "follow", signal: AbortSignal.timeout(15000) });
      if (res.status !== 200) {
        console.error(`FAIL [${res.status}] ${u}`);
        failed++;
      } else {
        console.log(`OK   [200] ${u}`);
      }
      await res.body?.cancel();
    } catch (err) {
      console.error(`ERR  [---] ${u} -> ${err.message}`);
      failed++;
    }
  }
}

await Promise.all(Array.from({ length: concurrency }, () => worker()));
console.log(`\nSummary: ${urls.length - failed}/${urls.length} OK, ${failed} failed.`);
if (failed > 0) process.exit(1);
