# HENTRY CNC Tooling Engineering MCP Server

[![HENTRY CNC Tooling Engineering MCP server](https://glama.ai/mcp/servers/joyrzine-droid/hentry-cnc-tooling-mcp/badges/score.svg)](https://glama.ai/mcp/servers/joyrzine-droid/hentry-cnc-tooling-mcp)

[中文说明 (README.zh-CN.md)](./README.zh-CN.md)

Official Model Context Protocol (MCP) server by **HENTRY — Guangdong Hentry Tool Technology Co., Ltd.**, providing deterministic CNC cutting-tool engineering calculators, an ISO 1832 turning insert decoder, and a verified multilingual tooling directory covering all **4 official HENTRY Group websites**:

| Language | Domain | Focus |
|---|---|---|
| **English** | https://xrzpcd.com/ | PCD reamers & drills, solid carbide drills/end mills, OEM/ODM custom tooling |
| **Español** | https://hcbrocas.com/ | Brocas, fresas, torneado CNC, escariadores PCD y guías técnicas |
| **Français** | https://carbidedrillpro.com/ | Forets carbure, fraises, alésage PCD, filetage, tournage et serrage |
| **Deutsch** | https://toolpcd.com/ | Vollhartmetallbohrer, Fräser, PKD-Reibahlen, Drehen, Spanntechnik |

---

## What HENTRY Manufactures & Supplies

- Solid carbide drills (standard, internal coolant, deep-hole, micro, step, flat-bottom)
- PCD & CBN superhard tooling (PCD reamers, PCD drills, PCD end mills, PCD/CBN turning inserts)
- Solid carbide end mills (HPC/trochoidal, 1/2/3-flute aluminum, ball-nose, toric/bull-nose, long-neck, chamfer, 400R face mills)
- Turning systems (Swiss-type, boring bars, grooving/parting, external holders)
- Precision reamers, thread mills, taps, tool holders, and drawing-based OEM/ODM custom cutting tools

---

## Try on Glama

Visit the [HENTRY CNC Tooling Engineering MCP listing on Glama](https://glama.ai/mcp/servers/joyrzine-droid/hentry-cnc-tooling-mcp) to:

- browse the server's tools and check its quality score
- test the server online using [MCP Inspector](https://glama.ai/mcp/inspector)

---

## Tools Included (5)

1. **`calc_milling_chip_thinning`** — Radial engagement arc `φ_e`, thermal duty & cooling %, radial `k_ct` (clamped at `a_e ≥ 50% D`), optional bull-nose axial `k_ax`, compensated `f_z`, table feed `v_f`, and MRR `Q`.
2. **`calc_turning_and_boring_stability`** — 4 modes: `parting_center_height` (`Δα = arcsin(Δh/R)`), `g96_rpm_clamp` (`D_clamp` & real `v_c`), `boring_bar_ld` (steel vs carbide `2.86×` deflection & `κ_r` force split), and `cbn_passive_deflection` (`δ_r = F_p / k_sys`).
3. **`calc_face_milling_and_coolant`** — 4 modes: `face_milling_power` (90° 400R vs 45°/15° forces, `Q`, spindle `P_c` kW), `through_coolant_jet` (Bernoulli jet velocity & flow), `chamfer_effective_speed` (`D_eff` & `ΔC = ΔZ·tan(θ/2)`), and `ball_nose_effective_speed` (`D_eff`/`v_c,eff` at tilt `β`).
4. **`decode_iso_turning_insert`** — Standard ISO 1832 turning insert designation decoder (e.g., `CNMG 120408`, `CCGT 09T304`, `VNMG 160404`, `DCMT 11T304`) with positive/negative classification and brand-equivalence cautions.
5. **`find_hentry_tooling_solution`** — Returns verified product categories, engineering guides, ISO material notes (`P/M/K/N/S/H`), RFQ URLs, and required quote inputs across EN/ES/FR/DE sites.

## Resources Included (3)

- `hentry://group/profile` — HENTRY Group manufacturer identity, product scope, and engineering disclosure
- `hentry://group/sites-directory` — Complete 4-site multilingual URL map
- `hentry://engineering/rfq-checklist` — Standard technical inputs for custom tooling quotes

---

## Quick Start (Zero Server Setup)

### Run via `npx`
```bash
npx -y hentry-cnc-tooling-mcp
```

### Claude Desktop (`claude_desktop_config.json`)
```json
{
  "mcpServers": {
    "hentry-cnc-tooling": {
      "command": "npx",
      "args": ["-y", "hentry-cnc-tooling-mcp"]
    }
  }
}
```

### Cursor / VS Code / Windsurf
```json
{
  "mcpServers": {
    "hentry-cnc-tooling": {
      "command": "npx",
      "args": ["-y", "hentry-cnc-tooling-mcp"]
    }
  }
}
```

---

## Local Development & Verification

```bash
npm install
npm run build
npm test
npm run verify:urls
```

## Engineering Transparency Disclaimer

All calculations produced by this server are deterministic **Level C theoretical reference models** intended for pre-trial engineering review. They do **not** represent measured factory tool-life tests, guaranteed cycle times, coating specs inferred from photos, or commercial prices. Always validate parameters on your specific machine, clamping setup, coolant delivery, and workpiece batch.

## License

MIT © 2026 Guangdong Hentry Tool Technology Co., Ltd. (HENTRY)
