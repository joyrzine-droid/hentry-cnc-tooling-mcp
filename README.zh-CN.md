# HENTRY 数控刀具工程 MCP 服务器（集团四站版）

[English Documentation (README.md)](./README.md)

由 **HENTRY — Guangdong Hentry Tool Technology Co., Ltd.（广东恒锐/HENTRY）** 官方提供的 Model Context Protocol (MCP) 工具包。通过本地 `stdio` 模式运行（零运维、无需自建服务器），内置确定性 CNC 切削工程计算器、ISO 1832 车削刀片代号解析器，以及已实测 HTTP 200 的 **集团四语官方网站索引**：

| 语言 | 官方域名 | 核心业务范围 |
|---|---|---|
| **英语 (EN)** | https://xrzpcd.com/ | PCD 铰刀/钻头、整体硬质合金钻头与立铣刀、OEM/ODM 非标定制 |
| **西语 (ES)** | https://hcbrocas.com/ | 数控钻头、立铣刀、车削刀具、PCD 铰刀及西语技术指南 |
| **法语 (FR)** | https://carbidedrillpro.com/ | 硬质合金钻头、铣刀、PCD 铰孔、螺纹、车削与刀柄夹持 |
| **德语 (DE)** | https://toolpcd.com/ | 整体硬质合金钻头、铣刀、PKD 铰刀、车削与夹持技术 |

---

## 核心产品与服务声明

- **整体硬质合金钻头**：通用、内冷、深孔、微钻、阶梯钻、平底钻
- **PCD / CBN 超硬刀具**：PCD 铰刀、PCD 钻头、PCD 铣刀、PCD/CBN 车削刀片
- **整体硬质合金立铣刀**：HPC 摆线铣刀、铝用 1/2/3 刃立铣刀、球头、圆鼻（Tóricas）、长颈、倒角、90° 400R 面铣刀
- **数控车削系统**：走心机刀具、内孔镗杆、切槽/切断、外圆车刀
- **精密铰刀、螺纹铣刀/丝锥、高精度刀柄及来图非标 OEM/ODM 定制**

---

## 内置 5 个 MCP 工具 + 3 个资源

### 5 个实用工具
1. **`calc_milling_chip_thinning`**：计算铣削接触弧 `φ_e`、热占空比/冷却比、径向切屑减薄系数 `k_ct`（`a_e ≥ 50% D` 自动钳制为 `1.00`）、圆鼻刀轴向 `k_ax`、补偿进给与 MRR `Q`。
2. **`calc_turning_and_boring_stability`**：4 模式计算——切断中心高后角损失、G96 限速区线速度衰减、镗杆 `L/D` 钢 vs 硬质合金挠度比（`2.86×`）及 `κ_r` 分力、CBN 被动径向力让刀。
3. **`calc_face_milling_and_coolant`**：4 模式计算——90°（400R）vs 45° 面铣分力与主轴净功率 `P_c (kW)`、伯努利内冷射流速度/流量、倒角刀有效线速度与 ΔZ 偏差放大、球头刀倾角有效 `v_c`。
4. **`decode_iso_turning_insert`**：ISO 1832 车削刀片代号解析（如 `CNMG 120408`、`CCGT 09T304`、`VNMG 160404`），提示正/负角及“同代号 ≠ 跨品牌断屑槽/材质性能等价”。
5. **`find_hentry_tooling_solution`**：按工序与 ISO 材料组（`P/M/K/N/S/H`）返回四站对应产品目录、技术指南、报价页链接与 RFQ 必提参数清单。

### 3 个资源
- `hentry://group/profile`：HENTRY 集团企业档案、产品矩阵与工程声明
- `hentry://group/sites-directory`：四语官方网站结构化目录
- `hentry://engineering/rfq-checklist`：标准技术询盘输入清单

---

## 快速使用（Claude Desktop / Cursor / VS Code / Windsurf）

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

## 本地构建与自检

```bash
npm install
npm run build
npm test
npm run verify:urls
```

## 工程透明声明

所有计算结果均为 **Level C 理论参考模型**，用于试切前工程校核与参数评估，**不代表实测工厂寿命、保证节拍或商业报价**。

## 开源协议

MIT © 2026 Guangdong Hentry Tool Technology Co., Ltd. (HENTRY)
