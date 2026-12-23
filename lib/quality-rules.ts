import type {
  ClarityLevel,
  ColorLevel,
  OdorLevel,
  QualityOverallStatus,
  TasteLevel,
  WaterSourceStatus,
} from "./types";

export interface QualityAssessmentInput {
  ph: number;
  clarity: ClarityLevel;
  odor: OdorLevel;
  color: ColorLevel;
  taste: TasteLevel;
}

/**
 * Evaluates physical water quality indicators according to the AirBersih badge rules:
 * - Hijau (LAYAK / Aman-Jernih): clarity = JERNIH dan odor = TIDAK_BERBAU (serta warna bening, rasa normal, pH 6.5-8.5)
 * - Kuning (PERLU_TINDAKAN / Waspada): clarity = AGAK_KERUH atau odor = BAU_KLORIN (berbau kaporit) atau pH di luar 6.5-8.5
 * - Merah (TIDAK_LAYAK / Perlu Perhatian): clarity = KERUH atau odor = BAU_BESI / BAU_TANAH / BAU_MENYENGAT
 */
export function evaluateWaterQuality(
  input: QualityAssessmentInput,
): {
  overallStatus: QualityOverallStatus;
  recommendedSourceStatus: WaterSourceStatus;
  recommendation: string;
} {
  const { ph, clarity, odor, color, taste } = input;

  const isRed =
    clarity === "KERUH" ||
    odor === "BAU_BESI" ||
    odor === "BAU_TANAH" ||
    odor === "BAU_MENYENGAT" ||
    color === "KECOKLATAN" ||
    color === "KEHIJAUAN" ||
    taste === "PAHIT_ASAM" ||
    taste === "BERASA_LOGAM" ||
    ph < 6.0 ||
    ph > 9.0;

  if (isRed) {
    return {
      overallStatus: "TIDAK_LAYAK",
      recommendedSourceStatus: "TERKENDALA",
      recommendation:
        "Merah (Perlu Perhatian): Segera jadwalkan pengurasan/pembersihan, hentikan konsumsi langsung, dan gunakan filtrasi bertingkat di menu Tips Filtrasi.",
    };
  }

  const isYellow =
    clarity === "AGAK_KERUH" ||
    odor === "BAU_KLORIN" ||
    color === "KEKUNINGAN" ||
    taste === "HAMBAR" ||
    ph < 6.5 ||
    ph > 8.5;

  if (isYellow) {
    return {
      overallStatus: "PERLU_TINDAKAN",
      recommendedSourceStatus: "WASPADA",
      recommendation:
        "Kuning (Waspada): Pantau ulang dalam 24 jam. Warga disarankan melakukan penyaringan/pengendapan atau mendiamkan air kaporit sebelum dipakai.",
    };
  }

  return {
    overallStatus: "LAYAK",
    recommendedSourceStatus: "LAYAK",
    recommendation:
      "Hijau (Aman / Jernih): Kualitas fisik memenuhi standar air bersih. Tetap rebus hingga mendidih sebelum diminum.",
  };
}
