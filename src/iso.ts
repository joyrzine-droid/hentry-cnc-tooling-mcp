const SHAPE_MAP: Record<string, { name: string; angle: string }> = {
  C: { name: "Rhombic", angle: "80°" },
  D: { name: "Rhombic", angle: "55°" },
  E: { name: "Rhombic", angle: "75°" },
  K: { name: "Parallelogram", angle: "55°" },
  R: { name: "Round", angle: "360°" },
  S: { name: "Square", angle: "90°" },
  T: { name: "Triangle", angle: "60°" },
  V: { name: "Rhombic", angle: "35°" },
  W: { name: "Trigon", angle: "80°" },
};

const CLEARANCE_MAP: Record<string, { deg: string; type: "negative" | "positive" }> = {
  N: { deg: "0°", type: "negative" },
  A: { deg: "3°", type: "positive" },
  B: { deg: "5°", type: "positive" },
  C: { deg: "7°", type: "positive" },
  P: { deg: "11°", type: "positive" },
  D: { deg: "15°", type: "positive" },
  E: { deg: "20°", type: "positive" },
  F: { deg: "25°", type: "positive" },
  G: { deg: "30°", type: "positive" },
  O: { deg: "Other (special)", type: "positive" },
};

const TOLERANCE_MAP: Record<string, string> = {
  A: "Precision ground (very tight: d ±0.025 mm, s ±0.025 mm)",
  C: "Precision ground (tight: d ±0.025 mm, s ±0.025 mm)",
  E: "Precision ground (d ±0.025 mm, s ±0.025 mm)",
  G: "Precision ground (d ±0.025 mm, s ±0.13 mm)",
  M: "Direct-pressed / molded utility (d ±0.05–0.13 mm, s ±0.13 mm)",
  U: "Direct-pressed / utility (wider tolerance)",
};

const FIXING_CHIPBREAKER_MAP: Record<string, string> = {
  A: "Cylindrical hole, no chipbreaker",
  G: "Cylindrical hole, double-sided chipbreaker",
  M: "Cylindrical hole, single-sided chipbreaker",
  N: "No hole, no chipbreaker",
  R: "No hole, single-sided chipbreaker",
  T: "Countersunk hole (40°–60°), single-sided chipbreaker",
  W: "Countersunk hole, no chipbreaker",
  X: "Special design",
};

const THICKNESS_MAP: Record<string, string> = {
  "01": "1.59 mm",
  "T1": "1.98 mm",
  "02": "2.38 mm",
  "T2": "2.78 mm",
  "03": "3.18 mm",
  "T3": "3.97 mm",
  "04": "4.76 mm",
  "05": "5.56 mm",
  "06": "6.35 mm",
  "07": "7.94 mm",
  "09": "9.52 mm",
};

const RADIUS_MAP: Record<string, string> = {
  "00": "Sharp / 0.0 mm",
  "01": "0.1 mm",
  "02": "0.2 mm",
  "04": "0.4 mm",
  "08": "0.8 mm",
  "12": "1.2 mm",
  "16": "1.6 mm",
  "20": "2.0 mm",
  "24": "2.4 mm",
  "32": "3.2 mm",
  M0: "Round insert (metric)",
  MO: "Round insert (metric)",
};

export function decodeIsoTurningInsert(rawCode: string) {
  const normalized = rawCode.trim().toUpperCase().replace(/\s+/g, "");
  const match = normalized.match(/^([A-Z])([A-Z])([A-Z])([A-Z])(\d{2})([0-9T][0-9])([0-9A-Z]{2})(.*)$/);
  if (!match) {
    throw new Error(
      `Invalid or unsupported ISO 1832 turning insert code: "${rawCode}". Expected format like "CNMG 120408", "CCGT 09T304", "VNMG 160404", or "DCMT 11T304".`
    );
  }

  const [, shapeCode, clearanceCode, tolCode, typeCode, sizeCode, thickCode, radiusCode, suffix] = match;
  const shape = SHAPE_MAP[shapeCode] ?? { name: "Other / non-standard", angle: "N/A" };
  const clearance = CLEARANCE_MAP[clearanceCode];
  if (!clearance) {
    throw new Error(`Unknown ISO 1832 clearance letter "${clearanceCode}" in "${rawCode}".`);
  }

  const sizeNum = Number(sizeCode);
  const edgeMeaning =
    shapeCode === "R"
      ? `Inscribed circle / diameter ≈ ${sizeNum} mm`
      : `Cutting-edge length code ${sizeCode} (nominal ≈ ${sizeNum} mm; verify catalog IC for exact pocket fit)`;

  return {
    normalizedCode: `${shapeCode}${clearanceCode}${tolCode}${typeCode} ${sizeCode}${thickCode}${radiusCode}${suffix ? " " + suffix : ""}`,
    positions: {
      "1_shape": `${shapeCode} — ${shape.name} (${shape.angle})`,
      "2_clearance": `${clearanceCode} — ${clearance.deg} (${clearance.type} insert)`,
      "3_tolerance": `${tolCode} — ${TOLERANCE_MAP[tolCode] ?? "Refer to ISO 1832 table"}`,
      "4_hole_chipbreaker": `${typeCode} — ${FIXING_CHIPBREAKER_MAP[typeCode] ?? "Refer to ISO 1832 table"}`,
      "5_size": edgeMeaning,
      "6_thickness": `${thickCode} — ${THICKNESS_MAP[thickCode] ?? "Refer to ISO 1832 table"}`,
      "7_nose_radius": `${radiusCode} — ${RADIUS_MAP[radiusCode] ?? "Special / non-standard radius"}`,
      ...(suffix ? { "8_manufacturer_suffix": suffix } : {}),
    },
    isPositive: clearance.type === "positive",
    interchangeabilityWarning:
      "CRITICAL: An identical ISO 1832 code guarantees basic dimensional fit in the tool holder only. Chipbreaker window (a_p × f), carbide substrate, edge prep, and coating vary by manufacturer — never substitute without validating the operating window on the target ISO material (P/M/K/N/S/H).",
    references: {
      es: "https://hcbrocas.com/guias/rompevirutas-iso-torneado-acero-inoxidable-aluminio/",
      es_turning_hub: "https://hcbrocas.com/productos/torneado/",
      en_pcd_cbn: "https://xrzpcd.com/product/pcd-tooling",
      fr_turning: "https://carbidedrillpro.com/produits/tournage/",
      de_turning: "https://toolpcd.com/produkte/drehen/",
    },
  };
}
