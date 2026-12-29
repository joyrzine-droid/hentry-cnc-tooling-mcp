import assert from "node:assert/strict";
import test from "node:test";
import {
  calcFaceMillingAndCoolant,
  calcMillingChipThinning,
  calcTurningAndBoringStability,
} from "../src/calculators.js";
import { collectAllCatalogUrls, findHentryToolingSolution } from "../src/catalog.js";
import { decodeIsoTurningInsert } from "../src/iso.js";

test("calcMillingChipThinning matches HC V3.0 dual-method reference values", () => {
  const r10 = calcMillingChipThinning({
    diameter_mm: 10,
    flutes: 4,
    radial_ae_mm: 1,
    target_hex_mm: 0.05,
    rpm: 6000,
    axial_ap_mm: 20,
  });
  assert.equal(r10.engagement.engagement_arc_phi_deg, 36.87);
  assert.equal(r10.engagement.cooling_pct, 89.8);
  assert.equal(r10.radialChipThinning.active, true);
  assert.equal(r10.radialChipThinning.k_ct_factor, 1.667);
  assert.equal(r10.radialChipThinning.fz_compensated_mm, 0.0833);
  assert.equal(r10.kinematics?.mrr_Q_cm3_min, 40);

  // Clamp check when ae >= 50% D
  const r50 = calcMillingChipThinning({
    diameter_mm: 10,
    flutes: 4,
    radial_ae_mm: 5,
    target_hex_mm: 0.05,
  });
  assert.equal(r50.radialChipThinning.active, false);
  assert.equal(r50.radialChipThinning.k_ct_factor, 1);

  // Axial chip thinning on Rc = 2.0 mm, ap = 0.4 mm -> 1.667x
  const rAx = calcMillingChipThinning({
    diameter_mm: 10,
    flutes: 4,
    radial_ae_mm: 2.5,
    target_hex_mm: 0.05,
    axial_ap_mm: 0.4,
    corner_radius_rc_mm: 2.0,
  });
  assert.equal(rAx.axialChipThinning?.applied, true);
  assert.equal(rAx.axialChipThinning?.k_ax, 1.667);

  // Reject ae > D
  assert.throws(() =>
    calcMillingChipThinning({
      diameter_mm: 10,
      flutes: 4,
      radial_ae_mm: 12,
      target_hex_mm: 0.05,
    })
  );
});

test("calcTurningAndBoringStability matches HC V3.0 Batch_03/04 reference values", () => {
  const part = calcTurningAndBoringStability({
    mode: "parting_center_height",
    diameter_mm: 4,
    height_offset_dh_mm: 0.3,
  });
  assert.equal(part.clearance_change_deg, -8.63);

  assert.throws(() =>
    calcTurningAndBoringStability({
      mode: "parting_center_height",
      diameter_mm: 4,
      height_offset_dh_mm: 2.5,
    })
  );

  const g96 = calcTurningAndBoringStability({
    mode: "g96_rpm_clamp",
    vc_programmed_m_min: 120,
    n_max_rpm: 3000,
    current_diameter_mm: 4,
  });
  assert.equal(g96.D_clamp_mm, 12.73);
  assert.equal(g96.is_clamped, true);
  assert.equal(g96.vc_real_m_min, 37.7);

  const bar = calcTurningAndBoringStability({
    mode: "boring_bar_ld",
    bar_diameter_mm: 20,
    overhang_mm: 100,
    radial_force_N: 150,
    entering_angle_kappa_deg: 90,
  });
  assert.equal(bar.L_over_D, 5);
  assert.equal(bar.stiffness_advantage_carbide_vs_steel, 2.86);
  assert.equal(bar.steel_deflection_um, 30.32);
  assert.equal(bar.carbide_deflection_um, 10.61);

  const cbn = calcTurningAndBoringStability({
    mode: "cbn_passive_deflection",
    cutting_force_Fc_N: 250,
    fp_to_fc_ratio: 1.8,
    system_stiffness_N_um: 20,
  });
  assert.equal(cbn.passive_force_Fp_N, 450);
  assert.equal(cbn.radial_deflection_um, 22.5);
});

test("calcFaceMillingAndCoolant matches HC V3.0 Batch_05/06 reference values", () => {
  const fm400 = calcFaceMillingAndCoolant({
    mode: "face_milling_power",
    cutter_diameter_mm: 63,
    teeth_z: 4,
    ae_mm: 50,
    ap_mm: 2,
    rpm: 1200,
    fz_mm: 0.15,
    entering_angle_kappa_deg: 90,
    specific_cutting_force_kc_MPa: 1800,
    spindle_efficiency: 0.85,
  });
  assert.equal(fm400.mrr_Q_cm3_min, 72);
  assert.equal(fm400.net_power_Pc_kW, 2.54);
  assert.equal(fm400.force_split_for_Fra_N?.Fa_axial_N, 0);

  const jet10 = calcFaceMillingAndCoolant({
    mode: "through_coolant_jet",
    pressure_bar: 10,
  });
  const jet40 = calcFaceMillingAndCoolant({
    mode: "through_coolant_jet",
    pressure_bar: 40,
  });
  assert.ok(Math.abs(jet40.ideal_jet_velocity_m_s / jet10.ideal_jet_velocity_m_s - 2) < 0.01);

  const chf = calcFaceMillingAndCoolant({
    mode: "chamfer_effective_speed",
    included_angle_deg: 120,
    chamfer_width_C_mm: 1,
    tip_offset_z_off_mm: 1.5,
    rpm: 8000,
    z_datum_error_dZ_mm: 0.2,
  });
  assert.equal(chf.chamfer_width_error_mm_for_dZ?.delta_C_mm, 0.346);

  const bn30 = calcFaceMillingAndCoolant({
    mode: "ball_nose_effective_speed",
    tool_diameter_mm: 6,
    axial_ap_mm: 0.2,
    tilt_beta_deg: 30,
    rpm: 15000,
  });
  assert.equal(bn30.effective_vc_m_min, 219.9);
});

test("decodeIsoTurningInsert handles standard codes and rejects invalid inputs", () => {
  const cnmg = decodeIsoTurningInsert("CNMG 120408");
  assert.equal(cnmg.isPositive, false);
  assert.match(cnmg.positions["1_shape"], /80°/);
  assert.match(cnmg.positions["7_nose_radius"], /0\.8 mm/);

  const ccgt = decodeIsoTurningInsert("CCGT 09T304");
  assert.equal(ccgt.isPositive, true);
  assert.match(ccgt.positions["6_thickness"], /3\.97 mm/);

  const vnmg = decodeIsoTurningInsert("VNMG 160404");
  assert.match(vnmg.positions["1_shape"], /35°/);

  const dcmt = decodeIsoTurningInsert("DCMT 11T304");
  assert.equal(dcmt.isPositive, true);
  assert.match(dcmt.positions["1_shape"], /55°/);

  assert.throws(() => decodeIsoTurningInsert("BAD"));
});

test("catalog routes across all 4 official HENTRY domains", () => {
  const res = findHentryToolingSolution({
    operation: "milling",
    materialIso: "N",
    language: "all",
  });
  const domains = res.sites.map((s) => s.domain).sort();
  assert.deepEqual(domains, ["carbidedrillpro.com", "hcbrocas.com", "toolpcd.com", "xrzpcd.com"]);
  assert.ok(collectAllCatalogUrls().length >= 50);
});
