// Default branch colors for each main branch
export const BRANCH_COLORS = [
  "#FF6B6B", // coral red
  "#4ECDC4", // teal
  "#45B7D1", // sky blue
  "#96CEB4", // mint
  "#FFEAA7", // soft yellow
  "#DDA0DD", // plum
  "#98D8C8", // seafoam
  "#F7DC6F", // golden
  "#BB8FCE", // lavender
  "#82E0AA", // light green
];

// Number-Rhyme mnemonic system (Spanish)
export const NUMBER_RHYME_SYSTEM: Record<number, { word: string; example: string }> = {
  1: { word: "sol",    example: "El sol brilla sobre el concepto" },
  2: { word: "dos",    example: "Dos manos sosteniendo la idea" },
  3: { word: "tres",   example: "Tres patas de la silla" },
  4: { word: "cuatro", example: "Cuatro esquinas del cuadro" },
  5: { word: "cinco",  example: "Cinco dedos en la mano" },
  6: { word: "seis",   example: "Seis pétalos de la flor" },
  7: { word: "cielo",  example: "El cielo sobre el concepto" },
  8: { word: "ocho",   example: "Ocho tentáculos del pulpo" },
  9: { word: "nieve",  example: "La nieve cayendo sobre la idea" },
  10: { word: "diez",  example: "Diez pasos al objetivo" },
};

// Forgetting curve critical review points (days after first study)
export const FORGETTING_CURVE_INTERVALS = [1, 6, 14, 30, 66];

// Auto-save debounce delay (ms)
export const AUTOSAVE_DELAY_MS = 1500;
