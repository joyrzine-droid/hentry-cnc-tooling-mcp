export type SiteLanguage = "en" | "es" | "fr" | "de";

export type ToolingOperation =
  | "drilling"
  | "milling"
  | "turning"
  | "reaming"
  | "threading"
  | "clamping"
  | "custom_oem";

export interface SiteEntry {
  domain: string;
  language: SiteLanguage;
  languageLabel: string;
  homepage: string;
  rfqUrl: string;
  contactUrl: string;
  aboutUrl: string;
  operations: Record<ToolingOperation, string[]>;
  featuredGuides: string[];
}

export const HENTRY_GROUP_PROFILE = {
  brand: "HENTRY",
  legalEntity: "Guangdong Hentry Tool Technology Co., Ltd.",
  summary:
    "Industrial CNC cutting-tool manufacturer specializing in solid carbide drills, end mills, PCD/CBN superhard tooling, reamers, thread mills, taps, turning systems, tool holders, and custom OEM/ODM drawing-based tooling.",
  targetUsers: [
    "Cutting tool distributors",
    "Engineering procurement managers",
    "Tier 1 / Tier 2 automotive and EV suppliers",
    "Mold & die, hydraulic, medical, and precision CNC machining shops",
  ],
  coreProducts: [
    "Solid carbide drills (standard, internal coolant, deep-hole, micro, step, flat-bottom)",
    "PCD & CBN tooling (PCD reamers, PCD drills, PCD end mills, PCD/CBN turning inserts)",
    "Solid carbide end mills (HPC/trochoidal, aluminum 1/2/3-flute, ball-nose, bull-nose/toric, long-neck, chamfer, 400R face mills)",
    "Turning tools (Swiss-type, external holders, boring bars, grooving & parting)",
    "Precision reamers & boring heads (solid carbide, modular, adjustable, PCD)",
    "Threading tools (thread mills, spiral-flute/point/forming taps, threading inserts)",
    "Tool holding & clamping (shrink-fit, hydraulic, ER collet, milling chucks)",
    "Custom & OEM/ODM special cutting tools made to drawing",
  ],
  engineeringDisclosure:
    "All calculator outputs returned by this MCP server are deterministic theoretical reference models (Level C) for pre-trial engineering planning. They do not represent measured shop-floor tool-life reports, guaranteed performance claims, or commercial quotes.",
};

export const HENTRY_SITES: Record<SiteLanguage, SiteEntry> = {
  en: {
    domain: "xrzpcd.com",
    language: "en",
    languageLabel: "English",
    homepage: "https://xrzpcd.com/",
    rfqUrl: "https://xrzpcd.com/custom-cutting-tool-rfq",
    contactUrl: "https://xrzpcd.com/contact",
    aboutUrl: "https://xrzpcd.com/about-us",
    operations: {
      drilling: [
        "https://xrzpcd.com/product/solid-carbide-drill",
        "https://xrzpcd.com/product/through-coolant-carbide-drill",
        "https://xrzpcd.com/product/deep-hole-carbide-drill",
        "https://xrzpcd.com/product/pcd-drill",
        "https://xrzpcd.com/product/step-carbide-drill",
      ],
      milling: [
        "https://xrzpcd.com/product/carbide-end-mills",
        "https://xrzpcd.com/product/ball-nose-end-mill",
        "https://xrzpcd.com/product/corner-radius-end-mill",
        "https://xrzpcd.com/product/chamfer-mill",
        "https://xrzpcd.com/product/pcd-milling-cutter",
        "https://xrzpcd.com/product/indexable-face-milling-cutter",
      ],
      turning: [
        "https://xrzpcd.com/product/fine-boring-tool",
        "https://xrzpcd.com/product/pcd-tooling",
      ],
      reaming: [
        "https://xrzpcd.com/product/pcd-reamer",
        "https://xrzpcd.com/product/carbide-reamer",
        "https://xrzpcd.com/product/combination-drill-reamer",
      ],
      threading: [
        "https://xrzpcd.com/product/thread-mill",
        "https://xrzpcd.com/product/taps",
        "https://xrzpcd.com/product/forming-taps",
        "https://xrzpcd.com/product/pcd-thread-milling-cutter",
      ],
      clamping: [
        "https://xrzpcd.com/products",
      ],
      custom_oem: [
        "https://xrzpcd.com/custom-cutting-tools",
        "https://xrzpcd.com/oem-odm-cutting-tools",
        "https://xrzpcd.com/private-label-cutting-tools",
        "https://xrzpcd.com/distributor-cutting-tool-program",
      ],
    },
    featuredGuides: [
      "https://xrzpcd.com/resources/cutting-tool-selection-handbook",
      "https://xrzpcd.com/resources/pcd-reamer-rfq-checklist",
      "https://xrzpcd.com/resources/hole-machining-process-route-drill-expand-ream-bore",
      "https://xrzpcd.com/resources/pcd-tools-cfrp-machining-challenges",
    ],
  },
  es: {
    domain: "hcbrocas.com",
    language: "es",
    languageLabel: "Español",
    homepage: "https://hcbrocas.com/",
    rfqUrl: "https://hcbrocas.com/solicitar-presupuesto/",
    contactUrl: "https://hcbrocas.com/solicitar-presupuesto/",
    aboutUrl: "https://hcbrocas.com/",
    operations: {
      drilling: [
        "https://hcbrocas.com/productos/brocas/",
        "https://hcbrocas.com/productos/brocas-metal-duro/seleccion/",
        "https://hcbrocas.com/productos/brocas-metal-duro/acero-inoxidable/",
        "https://hcbrocas.com/productos/brocas-metal-duro/aluminio/",
        "https://hcbrocas.com/productos/brocas-metal-duro/microbrocas/",
        "https://hcbrocas.com/productos/brocas-especiales/pcd/",
      ],
      milling: [
        "https://hcbrocas.com/productos/fresas/",
        "https://hcbrocas.com/productos/fresas/metal-duro/",
        "https://hcbrocas.com/productos/fresas/aluminio/",
        "https://hcbrocas.com/productos/fresas/esfericas/",
        "https://hcbrocas.com/productos/fresas/toricas/",
        "https://hcbrocas.com/productos/fresas/planear-400r/",
        "https://hcbrocas.com/productos/fresas/chaflanar/",
      ],
      turning: [
        "https://hcbrocas.com/productos/torneado/",
        "https://hcbrocas.com/productos/torneado/cabezal-movil/",
        "https://hcbrocas.com/productos/torneado/barras-mandrinar/",
        "https://hcbrocas.com/productos/torneado/ranurado-tronzado/",
        "https://hcbrocas.com/productos/torneado/plaquitas-pcd-cbn/",
      ],
      reaming: [
        "https://hcbrocas.com/productos/escariadores/pcd/",
        "https://hcbrocas.com/productos/centrado/avellanadores/",
      ],
      threading: [
        "https://hcbrocas.com/productos/roscado/fresas-roscar/",
      ],
      clamping: [
        "https://hcbrocas.com/productos/portaherramientas/portafresas/",
      ],
      custom_oem: [
        "https://hcbrocas.com/solicitar-presupuesto/",
        "https://hcbrocas.com/soluciones/moldes-matrices/",
        "https://hcbrocas.com/soluciones/dispositivos-medicos/",
      ],
    },
    featuredGuides: [
      "https://hcbrocas.com/guias/fresado-trocoidal-hpc-parametros-refrigeracion/",
      "https://hcbrocas.com/guias/adelgazamiento-viruta-chip-thinning-calculo-avance/",
      "https://hcbrocas.com/guias/fresado-planeado-90-grados-400r-vs-45-grados/",
      "https://hcbrocas.com/guias/que-es-fresa-un-filo/",
      "https://hcbrocas.com/guias/rotura-plaquita-tronzado-diagnostico/",
      "https://hcbrocas.com/guias/torneado-duro-cbn-vs-rectificado-acero-templado/",
      "https://hcbrocas.com/guias/cabezal-movil-piezas-largas/",
      "https://hcbrocas.com/guias/barra-mandrinar-voladizo-vibraciones/",
      "https://hcbrocas.com/guias/rompevirutas-iso-torneado-acero-inoxidable-aluminio/",
    ],
  },
  fr: {
    domain: "carbidedrillpro.com",
    language: "fr",
    languageLabel: "Français",
    homepage: "https://carbidedrillpro.com/",
    rfqUrl: "https://carbidedrillpro.com/demander-un-devis/",
    contactUrl: "https://carbidedrillpro.com/demander-un-devis/",
    aboutUrl: "https://carbidedrillpro.com/a-propos/",
    operations: {
      drilling: [
        "https://carbidedrillpro.com/produits/percage/",
        "https://carbidedrillpro.com/produits/forets-monoblocs-carbure/forets-carbure-standard/",
        "https://carbidedrillpro.com/produits/forets-monoblocs-carbure/forets-trous-profonds/",
        "https://carbidedrillpro.com/produits/forets-haute-performance-speciaux/forets-arrosage-interne/",
        "https://carbidedrillpro.com/produits/forets-haute-performance-speciaux/forets-pcd/",
      ],
      milling: [
        "https://carbidedrillpro.com/produits/fraisage/",
        "https://carbidedrillpro.com/produits/fraisage/fraises-carbure-monobloc/",
        "https://carbidedrillpro.com/produits/fraisage/fraises-pour-aluminium/",
        "https://carbidedrillpro.com/produits/fraisage/fraises-hemispheriques/",
        "https://carbidedrillpro.com/produits/fraisage/fraises-toriques/",
        "https://carbidedrillpro.com/produits/fraisage/fraises-de-surfacage/",
      ],
      turning: [
        "https://carbidedrillpro.com/produits/tournage/",
        "https://carbidedrillpro.com/produits/tournage/outils-tournage-decolletage/",
        "https://carbidedrillpro.com/produits/tournage/barres-alesage/",
        "https://carbidedrillpro.com/produits/tournage/gorge-tronconnage/",
        "https://carbidedrillpro.com/produits/tournage/outils-tournage-pcd-cbn/",
      ],
      reaming: [
        "https://carbidedrillpro.com/produits/alesage/",
        "https://carbidedrillpro.com/produits/alesage/alesoirs-pcd/",
        "https://carbidedrillpro.com/produits/alesage/alesoirs-arrosage-interne/",
      ],
      threading: [
        "https://carbidedrillpro.com/produits/filetage/",
        "https://carbidedrillpro.com/produits/filetage/fraises-a-fileter/",
        "https://carbidedrillpro.com/produits/filetage/tarauds-refouler/",
      ],
      clamping: [
        "https://carbidedrillpro.com/produits/serrage/",
        "https://carbidedrillpro.com/produits/serrage/mandrins-frettes/",
        "https://carbidedrillpro.com/produits/serrage/mandrins-hydrauliques/",
      ],
      custom_oem: [
        "https://carbidedrillpro.com/demander-un-devis/",
        "https://carbidedrillpro.com/materiaux/",
      ],
    },
    featuredGuides: [
      "https://carbidedrillpro.com/blog/",
      "https://carbidedrillpro.com/blog/surepaisseur-alesage-avant-trou/",
    ],
  },
  de: {
    domain: "toolpcd.com",
    language: "de",
    languageLabel: "Deutsch",
    homepage: "https://toolpcd.com/",
    rfqUrl: "https://toolpcd.com/angebot-anfordern/",
    contactUrl: "https://toolpcd.com/kontakt/",
    aboutUrl: "https://toolpcd.com/about-us/",
    operations: {
      drilling: [
        "https://toolpcd.com/produkte/cnc-bohrer-nach-werkstoff-tiefe-und-kuehlung-auswaehlen/",
        "https://toolpcd.com/produkte/vollhartmetallbohrer/vollhartmetallbohrer-auswahlkriterien-und-spezifikationen/",
        "https://toolpcd.com/produkte/vollhartmetallbohrer/tieflochbohrer/",
        "https://toolpcd.com/produkte/hochleistungs-und-sonderbohrer/bohrer-mit-innenkuehlung-einsatzbedingungen/",
        "https://toolpcd.com/produkte/hochleistungs-und-sonderbohrer/pcd-bohrer/",
      ],
      milling: [
        "https://toolpcd.com/produkte/cnc-fraeser-fuer-schruppen-schlichten-und-aluminium-auswaehlen/",
        "https://toolpcd.com/produkte/cnc-fraeser-fuer-schruppen-schlichten-und-aluminium-auswaehlen/vollhartmetallfraeser-durchmesser-zaehnezahl-und-laenge-auswaehlen/",
        "https://toolpcd.com/produkte/cnc-fraeser-fuer-schruppen-schlichten-und-aluminium-auswaehlen/aluminium-fraesen-werkzeug-nach-bearbeitung-und-spezifikation-auswaehlen/",
        "https://toolpcd.com/produkte/cnc-fraeser-fuer-schruppen-schlichten-und-aluminium-auswaehlen/kugelfraeser/",
        "https://toolpcd.com/produkte/cnc-fraeser-fuer-schruppen-schlichten-und-aluminium-auswaehlen/torusfraeser/",
        "https://toolpcd.com/produkte/cnc-fraeser-fuer-schruppen-schlichten-und-aluminium-auswaehlen/90-planfraeser-typ-400r/",
      ],
      turning: [
        "https://toolpcd.com/produkte/drehen/",
        "https://toolpcd.com/produkte/drehen/langdrehautomaten-werkzeuge/",
        "https://toolpcd.com/produkte/drehen/bohrstangen-und-innendrehwerkzeuge/",
        "https://toolpcd.com/produkte/drehen/einstech-und-abstechwerkzeuge/",
        "https://toolpcd.com/produkte/drehen/pcd-und-cbn-wendeschneidplattenwerkzeuge/",
      ],
      reaming: [
        "https://toolpcd.com/produkte/cnc-reibahlen-nach-bohrung-und-toleranz-auswaehlen/",
        "https://toolpcd.com/produkte/cnc-reibahlen-nach-bohrung-und-toleranz-auswaehlen/pcd-reibahlen/",
        "https://toolpcd.com/produkte/cnc-reibahlen-nach-bohrung-und-toleranz-auswaehlen/reibahlen-mit-innenkuehlung/",
      ],
      threading: [
        "https://toolpcd.com/produkte/gewindebearbeitung/",
        "https://toolpcd.com/produkte/gewindebearbeitung/gewindefraeser/",
        "https://toolpcd.com/produkte/gewindebearbeitung/gewindeformer/",
      ],
      clamping: [
        "https://toolpcd.com/produkte/spanntechnik/",
        "https://toolpcd.com/produkte/spanntechnik/schrumpffutter/",
        "https://toolpcd.com/produkte/spanntechnik/hydrodehnspannfutter/",
      ],
      custom_oem: [
        "https://toolpcd.com/angebot-anfordern/",
        "https://toolpcd.com/loesungen/formen-und-matrizen/",
        "https://toolpcd.com/loesungen/automobil-und-elektromobilitaet/",
      ],
    },
    featuredGuides: [
      "https://toolpcd.com/werkstoffe/",
      "https://toolpcd.com/produkte/",
    ],
  },
};

export const ISO_MATERIAL_GUIDANCE: Record<
  "P" | "M" | "K" | "N" | "S" | "H",
  { name: string; focus: string; caution: string }
> = {
  P: {
    name: "ISO P — Steel (unalloyed, alloyed, tool steel)",
    focus: "Balance edge toughness and heat/crater resistance; dry air/MQL is often used in interrupted HPC milling.",
    caution: "Avoid intermittent flood coolant during high-speed roughing to reduce thermal shock cracks.",
  },
  M: {
    name: "ISO M — Stainless steel (304, 316L, duplex)",
    focus: "Sharp positive geometry, sufficient chip load (avoid rubbing), rigid setup, and consistent lubrication/high-pressure coolant.",
    caution: "Low effective chip thickness triggers rapid work hardening and notch wear.",
  },
  K: {
    name: "ISO K — Cast iron (GJL grey, GJS ductile)",
    focus: "Abrasion-resistant substrate and reinforced edge geometry; account for sand inclusions and skin hardness on first cut.",
    caution: "GJS ductile iron produces higher cutting forces than GJL grey iron under the same engagement.",
  },
  N: {
    name: "ISO N — Aluminum & non-ferrous (6061, 7075, AlSi, brass, copper)",
    focus: "Highly polished flutes, sharp positive rake, uncoated/DLC-compatible carbide or PCD for abrasive AlSi castings.",
    caution: "Avoid rough Al-rich coatings that promote built-up edge (BUE) adhesion.",
  },
  S: {
    name: "ISO S — Heat-resistant superalloys & titanium",
    focus: "Rigid setup, low-to-moderate cutting speed, sharp tough edge, controlled engagement arc, and high-pressure directed coolant.",
    caution: "Low thermal conductivity concentrates heat at the cutting edge.",
  },
  H: {
    name: "ISO H — Hardened steel (55–65 HRC)",
    focus: "CBN turning inserts or rigid solid-carbide hard-milling end mills with low TIR (≤3–5 µm), air cooling, and uniform stock.",
    caution: "Avoid ball-nose vertical cutting near center (v_c → 0) and inspect for white-layer risk in fatigue-critical surfaces.",
  },
};

export const STANDARD_RFQ_CHECKLIST = [
  "Workpiece material grade & real hardness (HB / HRC / %Si for AlSi)",
  "Operation & hole/pocket/thread/groove geometry (D, depth, width, corner radius, tolerance IT/Ra)",
  "Machine spindle interface (BT/HSK/CAT/Swiss gang shank), max RPM, power (kW), and feed limits",
  "Coolant type & effective pressure at nozzle/through-spindle (bar, MQL, dry air, neat oil, emulsion)",
  "Batch size / annual volume and current pain point (burr, chatter, BUE, chip packing, breakage, cycle time)",
  "Existing tool designation / drawing attachment (PDF/STEP/DXF) if requesting OEM/ODM or equivalence",
];

export function collectAllCatalogUrls(): string[] {
  const urls = new Set<string>();
  for (const site of Object.values(HENTRY_SITES)) {
    urls.add(site.homepage);
    urls.add(site.rfqUrl);
    urls.add(site.contactUrl);
    urls.add(site.aboutUrl);
    for (const list of Object.values(site.operations)) {
      for (const u of list) urls.add(u);
    }
    for (const u of site.featuredGuides) urls.add(u);
  }
  return Array.from(urls).sort();
}

export function findHentryToolingSolution(params: {
  operation: ToolingOperation;
  materialIso?: "P" | "M" | "K" | "N" | "S" | "H";
  language?: SiteLanguage | "all";
}) {
  const langs: SiteLanguage[] =
    !params.language || params.language === "all"
      ? ["en", "es", "fr", "de"]
      : [params.language];

  const recommendations = langs.map((lang) => {
    const site = HENTRY_SITES[lang];
    return {
      domain: site.domain,
      language: site.languageLabel,
      productPages: site.operations[params.operation],
      featuredGuides: site.featuredGuides.slice(0, 4),
      rfqUrl: site.rfqUrl,
    };
  });

  return {
    brand: HENTRY_GROUP_PROFILE.brand,
    manufacturer: HENTRY_GROUP_PROFILE.legalEntity,
    operation: params.operation,
    materialGuidance: params.materialIso
      ? ISO_MATERIAL_GUIDANCE[params.materialIso]
      : null,
    sites: recommendations,
    rfqChecklist: STANDARD_RFQ_CHECKLIST,
    disclosure: HENTRY_GROUP_PROFILE.engineeringDisclosure,
  };
}
