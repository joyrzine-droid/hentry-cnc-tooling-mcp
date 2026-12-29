import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import {
  calcFaceMillingAndCoolant,
  calcMillingChipThinning,
  calcTurningAndBoringStability,
} from "./calculators.js";
import {
  HENTRY_GROUP_PROFILE,
  HENTRY_SITES,
  STANDARD_RFQ_CHECKLIST,
  findHentryToolingSolution,
} from "./catalog.js";
import { decodeIsoTurningInsert } from "./iso.js";

function jsonResult(data: unknown) {
  return {
    content: [
      {
        type: "text" as const,
        text: JSON.stringify(data, null, 2),
      },
    ],
  };
}

export function createHentryMcpServer(): McpServer {
  const server = new McpServer({
    name: "hentry-cnc-tooling-mcp",
    version: "1.0.0",
  });

  // 1. Milling chip thinning & HPC engagement arc calculator
  server.tool(
    "calc_milling_chip_thinning",
    "Calculate milling radial engagement arc, thermal duty/cooling %, radial chip-thinning compensation factor (k_ct), optional bull-nose axial thinning (k_ax), compensated f_z, table feed v_f, and MRR Q. Theoretical Level C model by HENTRY.",
    {
      diameter_mm: z.number().positive().describe("End mill cutting diameter D (mm)."),
      flutes: z.number().int().positive().describe("Number of cutting flutes z."),
      radial_ae_mm: z.number().positive().describe("Radial stepover / depth of cut a_e (mm)."),
      target_hex_mm: z.number().positive().describe("Target maximum chip thickness h_ex (mm/tooth)."),
      rpm: z.number().positive().optional().describe("Optional spindle speed n (rpm) to compute v_c, v_f, and MRR."),
      axial_ap_mm: z.number().positive().optional().describe("Optional axial depth of cut a_p (mm)."),
      corner_radius_rc_mm: z.number().positive().optional().describe("Optional bull-nose corner radius R_c (mm) to compute axial chip thinning."),
    },
    async (args) => jsonResult(calcMillingChipThinning(args))
  );

  // 2. Turning & boring stability calculator
  server.tool(
    "calc_turning_and_boring_stability",
    "Calculate parting center-height clearance loss, G96 constant surface speed RPM-clamp drop, boring-bar L/D deflection (steel vs solid carbide) & kappa_r force split, or CBN passive force push-off. Theoretical Level C model by HENTRY.",
    {
      mode: z
        .enum(["parting_center_height", "g96_rpm_clamp", "boring_bar_ld", "cbn_passive_deflection"])
        .describe("Calculation mode."),
      diameter_mm: z.number().positive().optional().describe("[parting_center_height] Instantaneous workpiece diameter D (mm)."),
      height_offset_dh_mm: z.number().optional().describe("[parting_center_height] Tool center height offset Δh (mm; + above center, - below)."),
      vc_programmed_m_min: z.number().positive().optional().describe("[g96_rpm_clamp] Programmed surface speed v_c (m/min)."),
      n_max_rpm: z.number().positive().optional().describe("[g96_rpm_clamp] Spindle max RPM clamp."),
      current_diameter_mm: z.number().positive().optional().describe("[g96_rpm_clamp] Current diameter D (mm)."),
      bar_diameter_mm: z.number().positive().optional().describe("[boring_bar_ld] Boring bar shank diameter D (mm)."),
      overhang_mm: z.number().positive().optional().describe("[boring_bar_ld] Effective overhang length L (mm)."),
      radial_force_N: z.number().positive().optional().describe("[boring_bar_ld] Illustrative radial force F_r (N)."),
      entering_angle_kappa_deg: z.number().positive().max(90).optional().describe("[boring_bar_ld] Entering angle κ_r (deg)."),
      cutting_force_Fc_N: z.number().positive().optional().describe("[cbn_passive_deflection] Tangential cutting force F_c (N)."),
      fp_to_fc_ratio: z.number().positive().optional().describe("[cbn_passive_deflection] Ratio F_p / F_c (often 1.2–1.8 for honed/worn CBN)."),
      system_stiffness_N_um: z.number().positive().optional().describe("[cbn_passive_deflection] Effective radial stiffness k_sys (N/µm)."),
    },
    async (args) => {
      if (args.mode === "parting_center_height") {
        if (args.diameter_mm === undefined || args.height_offset_dh_mm === undefined) {
          throw new Error("parting_center_height requires diameter_mm and height_offset_dh_mm.");
        }
        return jsonResult(
          calcTurningAndBoringStability({
            mode: args.mode,
            diameter_mm: args.diameter_mm,
            height_offset_dh_mm: args.height_offset_dh_mm,
          })
        );
      }
      if (args.mode === "g96_rpm_clamp") {
        if (
          args.vc_programmed_m_min === undefined ||
          args.n_max_rpm === undefined ||
          args.current_diameter_mm === undefined
        ) {
          throw new Error("g96_rpm_clamp requires vc_programmed_m_min, n_max_rpm, and current_diameter_mm.");
        }
        return jsonResult(
          calcTurningAndBoringStability({
            mode: args.mode,
            vc_programmed_m_min: args.vc_programmed_m_min,
            n_max_rpm: args.n_max_rpm,
            current_diameter_mm: args.current_diameter_mm,
          })
        );
      }
      if (args.mode === "boring_bar_ld") {
        if (
          args.bar_diameter_mm === undefined ||
          args.overhang_mm === undefined ||
          args.radial_force_N === undefined
        ) {
          throw new Error("boring_bar_ld requires bar_diameter_mm, overhang_mm, and radial_force_N.");
        }
        return jsonResult(
          calcTurningAndBoringStability({
            mode: args.mode,
            bar_diameter_mm: args.bar_diameter_mm,
            overhang_mm: args.overhang_mm,
            radial_force_N: args.radial_force_N,
            entering_angle_kappa_deg: args.entering_angle_kappa_deg,
          })
        );
      }
      if (
        args.cutting_force_Fc_N === undefined ||
        args.fp_to_fc_ratio === undefined ||
        args.system_stiffness_N_um === undefined
      ) {
        throw new Error(
          "cbn_passive_deflection requires cutting_force_Fc_N, fp_to_fc_ratio, and system_stiffness_N_um."
        );
      }
      return jsonResult(
        calcTurningAndBoringStability({
          mode: args.mode,
          cutting_force_Fc_N: args.cutting_force_Fc_N,
          fp_to_fc_ratio: args.fp_to_fc_ratio,
          system_stiffness_N_um: args.system_stiffness_N_um,
        })
      );
    }
  );

  // 3. Face milling power, through-coolant jet, chamfer & ball-nose effective speed
  server.tool(
    "calc_face_milling_and_coolant",
    "Calculate 90° (400R) vs 45°/15° face-milling forces & net spindle power P_c (kW), Bernoulli through-coolant jet velocity/flow, chamfer-mill effective cutting speed & Z-datum error amplification, or ball-nose effective speed at tilt angle β.",
    {
      mode: z
        .enum([
          "face_milling_power",
          "through_coolant_jet",
          "chamfer_effective_speed",
          "ball_nose_effective_speed",
        ])
        .describe("Calculation mode."),
      cutter_diameter_mm: z.number().positive().optional(),
      teeth_z: z.number().int().positive().optional(),
      ae_mm: z.number().positive().optional(),
      ap_mm: z.number().positive().optional(),
      rpm: z.number().positive().optional(),
      fz_mm: z.number().positive().optional(),
      entering_angle_kappa_deg: z.number().positive().max(90).optional(),
      specific_cutting_force_kc_MPa: z.number().positive().optional(),
      spindle_efficiency: z.number().positive().max(1).optional(),
      resultant_force_Fra_N: z.number().positive().optional(),
      pressure_bar: z.number().positive().optional(),
      fluid_density_kg_m3: z.number().positive().optional(),
      discharge_coeff: z.number().positive().max(1).optional(),
      orifice_count: z.number().int().positive().optional(),
      orifice_diameter_mm: z.number().positive().optional(),
      included_angle_deg: z.number().positive().lt(180).optional(),
      chamfer_width_C_mm: z.number().positive().optional(),
      tip_offset_z_off_mm: z.number().min(0).optional(),
      z_datum_error_dZ_mm: z.number().optional(),
      tool_diameter_mm: z.number().positive().optional(),
      axial_ap_mm: z.number().positive().optional(),
      tilt_beta_deg: z.number().min(0).max(60).optional(),
    },
    async (args) => {
      if (args.mode === "face_milling_power") {
        if (
          args.cutter_diameter_mm === undefined ||
          args.teeth_z === undefined ||
          args.ae_mm === undefined ||
          args.ap_mm === undefined ||
          args.rpm === undefined ||
          args.fz_mm === undefined ||
          args.entering_angle_kappa_deg === undefined ||
          args.specific_cutting_force_kc_MPa === undefined
        ) {
          throw new Error(
            "face_milling_power requires cutter_diameter_mm, teeth_z, ae_mm, ap_mm, rpm, fz_mm, entering_angle_kappa_deg, and specific_cutting_force_kc_MPa."
          );
        }
        return jsonResult(
          calcFaceMillingAndCoolant({
            mode: args.mode,
            cutter_diameter_mm: args.cutter_diameter_mm,
            teeth_z: args.teeth_z,
            ae_mm: args.ae_mm,
            ap_mm: args.ap_mm,
            rpm: args.rpm,
            fz_mm: args.fz_mm,
            entering_angle_kappa_deg: args.entering_angle_kappa_deg,
            specific_cutting_force_kc_MPa: args.specific_cutting_force_kc_MPa,
            spindle_efficiency: args.spindle_efficiency,
            resultant_force_Fra_N: args.resultant_force_Fra_N,
          })
        );
      }
      if (args.mode === "through_coolant_jet") {
        if (args.pressure_bar === undefined) {
          throw new Error("through_coolant_jet requires pressure_bar.");
        }
        return jsonResult(
          calcFaceMillingAndCoolant({
            mode: args.mode,
            pressure_bar: args.pressure_bar,
            fluid_density_kg_m3: args.fluid_density_kg_m3,
            discharge_coeff: args.discharge_coeff,
            orifice_count: args.orifice_count,
            orifice_diameter_mm: args.orifice_diameter_mm,
          })
        );
      }
      if (args.mode === "chamfer_effective_speed") {
        if (
          args.included_angle_deg === undefined ||
          args.chamfer_width_C_mm === undefined ||
          args.tip_offset_z_off_mm === undefined ||
          args.rpm === undefined
        ) {
          throw new Error(
            "chamfer_effective_speed requires included_angle_deg, chamfer_width_C_mm, tip_offset_z_off_mm, and rpm."
          );
        }
        return jsonResult(
          calcFaceMillingAndCoolant({
            mode: args.mode,
            included_angle_deg: args.included_angle_deg,
            chamfer_width_C_mm: args.chamfer_width_C_mm,
            tip_offset_z_off_mm: args.tip_offset_z_off_mm,
            rpm: args.rpm,
            z_datum_error_dZ_mm: args.z_datum_error_dZ_mm,
          })
        );
      }
      if (
        args.tool_diameter_mm === undefined ||
        args.axial_ap_mm === undefined ||
        args.rpm === undefined
      ) {
        throw new Error(
          "ball_nose_effective_speed requires tool_diameter_mm, axial_ap_mm, and rpm."
        );
      }
      return jsonResult(
        calcFaceMillingAndCoolant({
          mode: args.mode,
          tool_diameter_mm: args.tool_diameter_mm,
          axial_ap_mm: args.axial_ap_mm,
          tilt_beta_deg: args.tilt_beta_deg,
          rpm: args.rpm,
        })
      );
    }
  );

  // 4. ISO 1832 turning insert decoder
  server.tool(
    "decode_iso_turning_insert",
    "Decode a standard ISO 1832 indexable turning insert designation (e.g., CNMG 120408, CCGT 09T304, VNMG 160404) with positive/negative check and brand-equivalence cautions.",
    {
      iso_code: z.string().min(6).describe("ISO 1832 turning insert code, e.g. 'CNMG 120408'."),
    },
    async ({ iso_code }) => jsonResult(decodeIsoTurningInsert(iso_code))
  );

  // 5. HENTRY Group 4-site multilingual tooling directory
  server.tool(
    "find_hentry_tooling_solution",
    "Look up official HENTRY Group (Guangdong Hentry Tool Technology Co., Ltd.) CNC cutting-tool product pages, engineering guides, RFQ links, and material guidance across 4 sites: xrzpcd.com (EN), hcbrocas.com (ES), carbidedrillpro.com (FR), and toolpcd.com (DE).",
    {
      operation: z
        .enum(["drilling", "milling", "turning", "reaming", "threading", "clamping", "custom_oem"])
        .describe("Machining operation category."),
      material_iso: z
        .enum(["P", "M", "K", "N", "S", "H"])
        .optional()
        .describe("Optional ISO material group (P=steel, M=stainless, K=cast iron, N=aluminum/non-ferrous, S=superalloy/Ti, H=hardened steel)."),
      language: z
        .enum(["en", "es", "fr", "de", "all"])
        .optional()
        .default("all")
        .describe("Filter returned site language ('en', 'es', 'fr', 'de', or 'all')."),
    },
    async ({ operation, material_iso, language }) =>
      jsonResult(
        findHentryToolingSolution({
          operation,
          materialIso: material_iso,
          language,
        })
      )
  );

  // 3 MCP resources declaring HENTRY Group identity, 4-site directory, and RFQ checklist
  server.resource(
    "group-profile",
    "hentry://group/profile",
    {
      description: "Official profile of Guangdong Hentry Tool Technology Co., Ltd. (HENTRY) CNC cutting-tool products and services.",
      mimeType: "application/json",
    },
    async (uri) => ({
      contents: [
        {
          uri: uri.href,
          mimeType: "application/json",
          text: JSON.stringify(HENTRY_GROUP_PROFILE, null, 2),
        },
      ],
    })
  );

  server.resource(
    "sites-directory",
    "hentry://group/sites-directory",
    {
      description: "Verified 4-site multilingual directory for HENTRY Group (xrzpcd.com, hcbrocas.com, carbidedrillpro.com, toolpcd.com).",
      mimeType: "application/json",
    },
    async (uri) => ({
      contents: [
        {
          uri: uri.href,
          mimeType: "application/json",
          text: JSON.stringify(HENTRY_SITES, null, 2),
        },
      ],
    })
  );

  server.resource(
    "rfq-checklist",
    "hentry://engineering/rfq-checklist",
    {
      description: "Standard engineering inputs required before requesting CNC cutting-tool recommendations or custom OEM/ODM quotes.",
      mimeType: "application/json",
    },
    async (uri) => ({
      contents: [
        {
          uri: uri.href,
          mimeType: "application/json",
          text: JSON.stringify(
            {
              checklist: STANDARD_RFQ_CHECKLIST,
              rfqUrls: {
                en: HENTRY_SITES.en.rfqUrl,
                es: HENTRY_SITES.es.rfqUrl,
                fr: HENTRY_SITES.fr.rfqUrl,
                de: HENTRY_SITES.de.rfqUrl,
              },
            },
            null,
            2
          ),
        },
      ],
    })
  );

  return server;
}
