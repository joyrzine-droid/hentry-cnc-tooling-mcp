function round(val: number, decimals: number): number {
  const f = 10 ** decimals;
  return Math.round(val * f) / f;
}

function assertPositive(name: string, val: number): void {
  if (!Number.isFinite(val) || val <= 0) {
    throw new Error(`${name} must be a finite positive number (got ${val}).`);
  }
}

export interface ChipThinningInput {
  diameter_mm: number;
  flutes: number;
  radial_ae_mm: number;
  target_hex_mm: number;
  rpm?: number;
  axial_ap_mm?: number;
  corner_radius_rc_mm?: number;
}

export function calcMillingChipThinning(input: ChipThinningInput) {
  assertPositive("diameter_mm", input.diameter_mm);
  assertPositive("flutes", input.flutes);
  assertPositive("radial_ae_mm", input.radial_ae_mm);
  assertPositive("target_hex_mm", input.target_hex_mm);
  if (input.radial_ae_mm > input.diameter_mm) {
    throw new Error("radial_ae_mm cannot exceed diameter_mm.");
  }

  const D = input.diameter_mm;
  const ae = input.radial_ae_mm;
  const aeRatio = ae / D;
  const phiRad = Math.acos(1 - 2 * aeRatio);
  const phiDeg = (phiRad * 180) / Math.PI;
  const thermalDutyPct = (phiDeg / 360) * 100;
  const coolingPct = 100 - thermalDutyPct;

  const isThinningActive = aeRatio < 0.5;
  const kRadial = isThinningActive ? 1 / Math.sin(phiRad) : 1.0;
  const fzRadialComp = input.target_hex_mm * kRadial;

  let axialResult: {
    applied: boolean;
    k_ax: number;
    ap_over_rc_pct: number;
    note: string;
  } | null = null;

  if (input.corner_radius_rc_mm !== undefined && input.axial_ap_mm !== undefined) {
    assertPositive("corner_radius_rc_mm", input.corner_radius_rc_mm);
    assertPositive("axial_ap_mm", input.axial_ap_mm);
    const Rc = input.corner_radius_rc_mm;
    const ap = input.axial_ap_mm;
    if (ap < Rc) {
      const kAx = Rc / Math.sqrt(ap * (2 * Rc - ap));
      axialResult = {
        applied: true,
        k_ax: round(kAx, 3),
        ap_over_rc_pct: round((ap / Rc) * 100, 1),
        note: "Axial chip thinning is active on the corner radius. Do NOT blindly multiply k_ct * k_ax without checking spindle load and tool deflection.",
      };
    } else {
      axialResult = {
        applied: false,
        k_ax: 1.0,
        ap_over_rc_pct: round((ap / Rc) * 100, 1),
        note: "a_p >= R_c: no axial chip-thinning compensation needed.",
      };
    }
  }

  const warnings: string[] = [];
  if (!isThinningActive) {
    warnings.push("a_e >= 50% D: k_ct is clamped to 1.00. Do NOT increase f_z or you will overload the cutting edge.");
  } else {
    warnings.push("Enable CAM corner-feed slowdown / constant engagement angle because radial spike in inner corners eliminates thinning instantly.");
  }
  if (aeRatio <= 0.15) {
    warnings.push("Check CNC look-ahead and axis acceleration before running very high compensated feeds in trochoidal/HPC paths.");
  }

  const speedAndMrr =
    input.rpm !== undefined
      ? (() => {
          assertPositive("rpm", input.rpm);
          const vc = (Math.PI * D * input.rpm) / 1000;
          const vf = input.rpm * input.flutes * fzRadialComp;
          const q =
            input.axial_ap_mm !== undefined
              ? (ae * input.axial_ap_mm * vf) / 1000
              : null;
          return {
            rpm: input.rpm,
            vc_m_min: round(vc, 1),
            vf_compensated_mm_min: round(vf, 1),
            mrr_Q_cm3_min: q !== null ? round(q, 2) : null,
          };
        })()
      : null;

  return {
    modelLevel: "Level C — deterministic theoretical calculation (not a plant trial report)",
    inputs: input,
    engagement: {
      ae_percent_of_D: round(aeRatio * 100, 1),
      engagement_arc_phi_deg: round(phiDeg, 2),
      thermal_duty_pct: round(thermalDutyPct, 1),
      cooling_pct: round(coolingPct, 1),
    },
    radialChipThinning: {
      active: isThinningActive,
      k_ct_factor: round(kRadial, 3),
      fz_compensated_mm: round(fzRadialComp, 4),
    },
    axialChipThinning: axialResult,
    kinematics: speedAndMrr,
    warnings,
    counterexample:
      "Never stack radial and axial multipliers unconditionally, and reduce override on the first test pass to verify chip color, sound, and spindle load.",
    references: {
      en: "https://xrzpcd.com/product/carbide-end-mills",
      es: "https://hcbrocas.com/guias/adelgazamiento-viruta-chip-thinning-calculo-avance/",
      fr: "https://carbidedrillpro.com/produits/fraisage/fraises-carbure-monobloc/",
      de: "https://toolpcd.com/produkte/cnc-fraeser-fuer-schruppen-schlichten-und-aluminium-auswaehlen/",
    },
  };
}

export type TurningStabilityInput =
  | {
      mode: "parting_center_height";
      diameter_mm: number;
      height_offset_dh_mm: number;
    }
  | {
      mode: "g96_rpm_clamp";
      vc_programmed_m_min: number;
      n_max_rpm: number;
      current_diameter_mm: number;
    }
  | {
      mode: "boring_bar_ld";
      bar_diameter_mm: number;
      overhang_mm: number;
      radial_force_N: number;
      entering_angle_kappa_deg?: number;
    }
  | {
      mode: "cbn_passive_deflection";
      cutting_force_Fc_N: number;
      fp_to_fc_ratio: number;
      system_stiffness_N_um: number;
    };

export function calcTurningAndBoringStability(input: TurningStabilityInput) {
  if (input.mode === "parting_center_height") {
    assertPositive("diameter_mm", input.diameter_mm);
    const R = input.diameter_mm / 2;
    if (Math.abs(input.height_offset_dh_mm) >= R) {
      throw new Error("|height_offset_dh_mm| must be strictly smaller than radius D/2.");
    }
    const lossDeg = (Math.asin(input.height_offset_dh_mm / R) * 180) / Math.PI;
    return {
      modelLevel: "Level C — deterministic geometry",
      mode: input.mode,
      formula: "Delta_alpha = arcsin(Delta_h / R)",
      clearance_change_deg: round(-lossDeg, 2),
      note:
        input.height_offset_dh_mm > 0
          ? "Tool above center reduces effective lower clearance angle; typical parting inserts (~7° relief) rub and fracture quickly at small diameters."
          : input.height_offset_dh_mm < 0
            ? "Tool below center increases clearance but raises heel/pip risk on solid bar parting."
            : "Tool exactly on center (0.00 mm).",
      referenceUrl: "https://hcbrocas.com/guias/rotura-plaquita-tronzado-diagnostico/",
    };
  }

  if (input.mode === "g96_rpm_clamp") {
    assertPositive("vc_programmed_m_min", input.vc_programmed_m_min);
    assertPositive("n_max_rpm", input.n_max_rpm);
    assertPositive("current_diameter_mm", input.current_diameter_mm);
    const dClamp = (1000 * input.vc_programmed_m_min) / (Math.PI * input.n_max_rpm);
    const nReq = (1000 * input.vc_programmed_m_min) / (Math.PI * input.current_diameter_mm);
    const nEff = Math.min(nReq, input.n_max_rpm);
    const vcReal = (Math.PI * input.current_diameter_mm * nEff) / 1000;
    return {
      modelLevel: "Level C — deterministic kinematics",
      mode: input.mode,
      D_clamp_mm: round(dClamp, 2),
      is_clamped: input.current_diameter_mm < dClamp,
      n_effective_rpm: round(nEff, 0),
      vc_real_m_min: round(vcReal, 1),
      pct_of_programmed_vc: round((vcReal / input.vc_programmed_m_min) * 100, 1),
      advice:
        input.current_diameter_mm < dClamp
          ? "Spindle is clamped at n_max. Reduce feed rate progressively toward the centerline to avoid overload and parting nub breakage."
          : "Spindle still maintains programmed constant surface speed.",
      referenceUrl: "https://hcbrocas.com/guias/rotura-plaquita-tronzado-diagnostico/",
    };
  }

  if (input.mode === "boring_bar_ld") {
    assertPositive("bar_diameter_mm", input.bar_diameter_mm);
    assertPositive("overhang_mm", input.overhang_mm);
    assertPositive("radial_force_N", input.radial_force_N);
    const D = input.bar_diameter_mm;
    const L = input.overhang_mm;
    const F = input.radial_force_N;
    const ld = L / D;
    const I = (Math.PI * D ** 4) / 64;
    const ESteel = 210_000; // MPa
    const ECarbide = 600_000; // MPa
    const deltaSteelUm = ((F * L ** 3) / (3 * ESteel * I)) * 1000;
    const deltaCarbideUm = ((F * L ** 3) / (3 * ECarbide * I)) * 1000;

    const kappa = input.entering_angle_kappa_deg;
    const forceSplit =
      kappa !== undefined
        ? {
            entering_angle_kappa_deg: kappa,
            radial_fraction_cos: round(Math.cos((kappa * Math.PI) / 180), 3),
            axial_fraction_sin: round(Math.sin((kappa * Math.PI) / 180), 3),
            caution:
              "When a_p <= r_eps, cutting moves onto the nose radius, effective kappa_r drops, and radial deflection rises even on a 95° bar.",
          }
        : null;

    return {
      modelLevel: "Level C — Euler-Bernoulli cantilever model",
      mode: input.mode,
      L_over_D: round(ld, 2),
      steel_deflection_um: round(deltaSteelUm, 2),
      carbide_deflection_um: round(deltaCarbideUm, 2),
      stiffness_advantage_carbide_vs_steel: round(deltaSteelUm / deltaCarbideUm, 2),
      bar_material_guidance:
        ld <= 3.5
          ? "Steel bar is typically suitable with rigid clamping (3–4×D engagement)."
          : ld <= 6.0
            ? "Consider solid carbide boring bar (2.86× stiffer than steel at identical geometry); protect against collision."
            : "Long overhang (>6×D): evaluate damped / anti-vibration boring bar and minimize nose radius.",
      forceSplit,
      references: {
        en: "https://xrzpcd.com/product/fine-boring-tool",
        es: "https://hcbrocas.com/guias/barra-mandrinar-voladizo-vibraciones/",
        fr: "https://carbidedrillpro.com/produits/tournage/barres-alesage/",
        de: "https://toolpcd.com/produkte/drehen/bohrstangen-und-innendrehwerkzeuge/",
      },
    };
  }

  // cbn_passive_deflection
  assertPositive("cutting_force_Fc_N", input.cutting_force_Fc_N);
  assertPositive("fp_to_fc_ratio", input.fp_to_fc_ratio);
  assertPositive("system_stiffness_N_um", input.system_stiffness_N_um);
  const Fp = input.cutting_force_Fc_N * input.fp_to_fc_ratio;
  const deltaR = Fp / input.system_stiffness_N_um;
  return {
    modelLevel: "Level C — linear elastic push-off model",
    mode: input.mode,
    passive_force_Fp_N: round(Fp, 1),
    radial_deflection_um: round(deltaR, 2),
    guidance:
      deltaR > 10
        ? "Deflection exceeds 10 µm — IT6 tolerance and white-layer stability are at high risk. Improve lathe/clamping stiffness or reduce chamfer width/edge wear."
        : "Elastic push-off is modest; monitor flank wear because F_p rises rapidly as the CBN hone rounds off.",
    counterexample:
      "Hard turning CBN cannot replace grinding for extreme IT4 tolerances, ultra-slender parts, or zero-white-layer requirements regardless of batch size.",
    referenceUrl: "https://hcbrocas.com/guias/torneado-duro-cbn-vs-rectificado-acero-templado/",
  };
}

export type FaceCoolantInput =
  | {
      mode: "face_milling_power";
      cutter_diameter_mm: number;
      teeth_z: number;
      ae_mm: number;
      ap_mm: number;
      rpm: number;
      fz_mm: number;
      entering_angle_kappa_deg: number;
      specific_cutting_force_kc_MPa: number;
      spindle_efficiency?: number;
      resultant_force_Fra_N?: number;
    }
  | {
      mode: "through_coolant_jet";
      pressure_bar: number;
      fluid_density_kg_m3?: number;
      discharge_coeff?: number;
      orifice_count?: number;
      orifice_diameter_mm?: number;
    }
  | {
      mode: "chamfer_effective_speed";
      included_angle_deg: number;
      chamfer_width_C_mm: number;
      tip_offset_z_off_mm: number;
      rpm: number;
      z_datum_error_dZ_mm?: number;
    }
  | {
      mode: "ball_nose_effective_speed";
      tool_diameter_mm: number;
      axial_ap_mm: number;
      tilt_beta_deg?: number;
      rpm: number;
    };

export function calcFaceMillingAndCoolant(input: FaceCoolantInput) {
  if (input.mode === "face_milling_power") {
    assertPositive("cutter_diameter_mm", input.cutter_diameter_mm);
    assertPositive("teeth_z", input.teeth_z);
    assertPositive("ae_mm", input.ae_mm);
    assertPositive("ap_mm", input.ap_mm);
    assertPositive("rpm", input.rpm);
    assertPositive("fz_mm", input.fz_mm);
    assertPositive("specific_cutting_force_kc_MPa", input.specific_cutting_force_kc_MPa);
    const eta = input.spindle_efficiency ?? 0.85;
    if (eta <= 0 || eta > 1) throw new Error("spindle_efficiency must be in (0, 1].");
    if (input.entering_angle_kappa_deg <= 0 || input.entering_angle_kappa_deg > 90) {
      throw new Error("entering_angle_kappa_deg must be in (0, 90].");
    }

    const krRad = (input.entering_angle_kappa_deg * Math.PI) / 180;
    const vf = input.rpm * input.teeth_z * input.fz_mm;
    const Q = (input.ae_mm * input.ap_mm * vf) / 1000;
    const Pc = (Q * input.specific_cutting_force_kc_MPa) / (60_000 * eta);
    const Fra = input.resultant_force_Fra_N ?? 1000;
    return {
      modelLevel: "Level C — theoretical power & force split",
      mode: input.mode,
      table_feed_vf_mm_min: round(vf, 1),
      mrr_Q_cm3_min: round(Q, 2),
      net_power_Pc_kW: round(Pc, 2),
      force_split_for_Fra_N: {
        Fra_N: Fra,
        Fr_radial_N: round(Fra * Math.sin(krRad), 1),
        Fa_axial_N: round(Fra * Math.cos(krRad), 1),
        k_ax_chip_thinning: round(1 / Math.sin(krRad), 3),
      },
      guidance:
        input.entering_angle_kappa_deg >= 85
          ? "90° (400R-style) produces clean square shoulders and minimal axial push-off for thin plates."
          : "Smaller entering angles (45°/15°) ease entry impact on rigid open surfaces, shift load axially, and require axial feed compensation (k_ax).",
      references: {
        en: "https://xrzpcd.com/product/indexable-face-milling-cutter",
        es: "https://hcbrocas.com/guias/fresado-planeado-90-grados-400r-vs-45-grados/",
        fr: "https://carbidedrillpro.com/produits/fraisage/fraises-de-surfacage/",
        de: "https://toolpcd.com/produkte/cnc-fraeser-fuer-schruppen-schlichten-und-aluminium-auswaehlen/90-planfraeser-typ-400r/",
      },
    };
  }

  if (input.mode === "through_coolant_jet") {
    assertPositive("pressure_bar", input.pressure_bar);
    const rho = input.fluid_density_kg_m3 ?? 1000;
    const cd = input.discharge_coeff ?? 0.72;
    assertPositive("fluid_density_kg_m3", rho);
    if (cd <= 0 || cd > 1) throw new Error("discharge_coeff must be in (0, 1].");
    const dP = input.pressure_bar * 1e5; // Pa
    const vjIdeal = Math.sqrt((2 * dP) / rho);
    const vjEff = cd * vjIdeal;
    let flowLpm: number | null = null;
    if (input.orifice_count !== undefined && input.orifice_diameter_mm !== undefined) {
      assertPositive("orifice_count", input.orifice_count);
      assertPositive("orifice_diameter_mm", input.orifice_diameter_mm);
      const areaM2 = input.orifice_count * Math.PI * ((input.orifice_diameter_mm / 1000) / 2) ** 2;
      flowLpm = areaM2 * vjEff * 60_000;
    }
    return {
      modelLevel: "Level C — Bernoulli orifice approximation",
      mode: input.mode,
      ideal_jet_velocity_m_s: round(vjIdeal, 1),
      effective_jet_velocity_m_s: round(vjEff, 1),
      estimated_flow_L_min: flowLpm !== null ? round(flowLpm, 2) : null,
      caution: "Pump gauge pressure is NOT nozzle pressure: hoses, rotary unions, and clogged filters cause pressure drop.",
      referenceUrl: "https://xrzpcd.com/product/through-coolant-carbide-drill",
    };
  }

  if (input.mode === "chamfer_effective_speed") {
    assertPositive("chamfer_width_C_mm", input.chamfer_width_C_mm);
    assertPositive("rpm", input.rpm);
    if (input.tip_offset_z_off_mm < 0) throw new Error("tip_offset_z_off_mm must be >= 0.");
    if (input.included_angle_deg <= 0 || input.included_angle_deg >= 180) {
      throw new Error("included_angle_deg must be in (0, 180).");
    }
    const halfRad = ((input.included_angle_deg / 2) * Math.PI) / 180;
    const dEff = 2 * (input.tip_offset_z_off_mm + input.chamfer_width_C_mm / 2) * Math.tan(halfRad);
    const vcEff = (Math.PI * dEff * input.rpm) / 1000;
    const dZ = input.z_datum_error_dZ_mm ?? 0.2;
    const dC = Math.abs(dZ) * Math.tan(halfRad);
    return {
      modelLevel: "Level C — deterministic geometry",
      mode: input.mode,
      effective_diameter_mm: round(dEff, 2),
      effective_vc_m_min: round(vcEff, 1),
      tan_half_angle: round(Math.tan(halfRad), 3),
      chamfer_width_error_mm_for_dZ: {
        dZ_mm: dZ,
        delta_C_mm: round(dC, 3),
      },
      guidance: "Avoid cutting near the dead tip center; probe raw cast/sawed Z faces, especially for 120° chamfer tools.",
      referenceUrl: "https://hcbrocas.com/guias/chaflanado-desbarbado-cnc-borde-uniforme/",
    };
  }

  // ball_nose_effective_speed
  assertPositive("tool_diameter_mm", input.tool_diameter_mm);
  assertPositive("axial_ap_mm", input.axial_ap_mm);
  assertPositive("rpm", input.rpm);
  const R = input.tool_diameter_mm / 2;
  if (input.axial_ap_mm > R) throw new Error("axial_ap_mm must be <= tool radius D/2.");
  const betaDeg = input.tilt_beta_deg ?? 0;
  if (betaDeg < 0 || betaDeg > 60) throw new Error("tilt_beta_deg must be in [0, 60].");
  const betaRad = (betaDeg * Math.PI) / 180;
  const contactAngle = betaRad + Math.acos((R - input.axial_ap_mm) / R);
  const dEff = Math.min(input.tool_diameter_mm, 2 * R * Math.sin(Math.min(contactAngle, Math.PI / 2)));
  const vcNom = (Math.PI * input.tool_diameter_mm * input.rpm) / 1000;
  const vcEff = (Math.PI * dEff * input.rpm) / 1000;
  return {
    modelLevel: "Level C — deterministic ball-nose geometry",
    mode: input.mode,
    effective_diameter_mm: round(dEff, 2),
    effective_vc_m_min: round(vcEff, 1),
    nominal_vc_m_min: round(vcNom, 1),
    pct_of_nominal_vc: round((vcEff / vcNom) * 100, 1),
    guidance:
      betaDeg === 0
        ? "Vertical cutting (0° tilt) near center drops v_c sharply. Tilt 15°–30° on 5-axis machines or switch to a bull-nose (toric) end mill on flat 3-axis floors."
        : "Tilting lifts the contact point off the dead center and increases effective cutting speed.",
    referenceUrl: "https://hcbrocas.com/guias/fresado-aceros-templados-55-65-hrc-cnc/",
  };
}
