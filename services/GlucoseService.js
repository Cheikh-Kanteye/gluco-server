const { GLUCOSE_THRESHOLDS } = require("../utils/constants");

class GlucoseService {
  // Fonction pour déterminer le niveau de risque
  static evaluerRisque(valeurGlucose) {
    if (valeurGlucose < GLUCOSE_THRESHOLDS.HYPOGLYCEMIE_SEVERE) {
      return {
        niveau: "danger",
        type: "hypoglycémie sévère",
        urgence: "critique",
      };
    } else if (valeurGlucose < GLUCOSE_THRESHOLDS.HYPOGLYCEMIE) {
      return {
        niveau: "warning",
        type: "hypoglycémie",
        urgence: "modérée",
      };
    } else if (valeurGlucose > GLUCOSE_THRESHOLDS.HYPERGLYCEMIE_SEVERE) {
      return {
        niveau: "danger",
        type: "hyperglycémie sévère",
        urgence: "critique",
      };
    } else if (valeurGlucose > GLUCOSE_THRESHOLDS.HYPERGLYCEMIE) {
      return {
        niveau: "warning",
        type: "hyperglycémie",
        urgence: "modérée",
      };
    } else {
      return {
        niveau: "normal",
        type: "normale",
        urgence: "aucune",
      };
    }
  }

  // Vérifier si une mesure nécessite une alerte
  static requiresAlert(risque) {
    return risque.niveau === "danger" || risque.niveau === "warning";
  }

  // Valider une valeur de glycémie
  static validateGlucoseValue(value) {
    const numValue = parseFloat(value);
    if (isNaN(numValue) || numValue < 0 || numValue > 1000) {
      throw new Error("Valeur de glycémie invalide");
    }
    return numValue;
  }
}

module.exports = GlucoseService;
