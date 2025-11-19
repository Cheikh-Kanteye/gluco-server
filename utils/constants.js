// Configuration des seuils glycémiques (en mg/dL)
const GLUCOSE_THRESHOLDS = {
  HYPOGLYCEMIE_SEVERE: 54, // < 54 mg/dL
  HYPOGLYCEMIE: 70, // 54-70 mg/dL
  NORMAL_MIN: 70, // 70 mg/dL
  NORMAL_MAX: 180, // 180 mg/dL
  HYPERGLYCEMIE: 180, // 180-250 mg/dL
  HYPERGLYCEMIE_SEVERE: 250, // > 250 mg/dL
};

module.exports = {
  GLUCOSE_THRESHOLDS,
};
