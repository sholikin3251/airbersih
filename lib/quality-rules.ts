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
 * Evaluates physical water quality indicators against clean water thresholds
 * (Permenkes clean water guidelines: pH 6.5 - 8.5, clear, odorless, colorless, tasteless).
 */
export function evaluateWaterQuality(
    input: QualityAssessmentInput,
): {
    overallStatus: QualityOverallStatus;
    recommendedSourceStatus: WaterSourceStatus;
    recommendation: string;
} {
    const { ph, clarity, odor, color, taste } = input;

    const isSevere =
        clarity === "KERUH" ||
        odor === "BAU_MENYENGAT" ||
        color === "KECOKLATAN" ||
        color === "KEHIJAUAN" ||
        taste === "PAHIT_ASAM" ||
        taste === "BERASA_LOGAM" ||
        ph < 6.0 ||
        ph > 9.0;

    if (isSevere) {
        return {
            overallStatus: "TIDAK_LAYAK",
            recommendedSourceStatus: "TERKENDALA",
            recommendation:
                "Segera jadwalkan pengurasan tandon/sumur, lakukan pengendapan & filtrasi, dan hentikan pemakaian untuk konsumsi langsung.",
        };
    }

    const needsAttention =
        clarity === "AGAK_KERUH" ||
        odor === "BAU_TANAH" ||
        odor === "BAU_BESI" ||
        color === "KEKUNINGAN" ||
        taste === "HAMBAR" ||
        ph < 6.5 ||
        ph > 8.5;

    if (needsAttention) {
        return {
            overallStatus: "PERLU_TINDAKAN",
            recommendedSourceStatus: "WASPADA",
            recommendation:
                "Pantau ulang dalam 24 jam, siapkan penyaringan karbon/pasir atau klorinasi ringan bila berbau tanah/besi.",
        };
    }

    return {
        overallStatus: "LAYAK",
        recommendedSourceStatus: "LAYAK",
        recommendation:
            "Kualitas fisik memenuhi standar air bersih. Untuk air minum, tetap lakukan perebusan hingga mendidih.",
    };
}

