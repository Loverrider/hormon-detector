/** Totali di un pasto (non per 100 g). */
export type Nutrients = {
  kcal: number;
  protein: number; // g
  carbs: number; // g
  sugar: number; // g, totali
  freeSugar: number; // g, aggiunti o liberi (miele, succhi, dolci)
  fiber: number; // g
  fat: number; // g
  satFat: number; // g
  salt: number; // g di sale (non sodio)
  gi: number; // indice glicemico medio pesato sui carboidrati, 0-100
  potassium: number; // mg
  magnesium: number; // mg
  zinc: number; // mg
  omega3: number; // g, EPA + DHA
  vitaminD: number; // µg
  vitaminC: number; // mg
  iodine: number; // µg
  selenium: number; // µg
  dairyProtein: number; // g, da latte, whey e formaggi
  caffeine: number; // mg
  alcohol: number; // g di etanolo
  upf: number; // 0-1, quota ultra-processata
};

export const EMPTY: Nutrients = {
  kcal: 0, protein: 0, carbs: 0, sugar: 0, freeSugar: 0, fiber: 0, fat: 0, satFat: 0,
  salt: 0, gi: 0, potassium: 0, magnesium: 0, zinc: 0, omega3: 0, vitaminD: 0,
  vitaminC: 0, iodine: 0, selenium: 0, dairyProtein: 0, caffeine: 0, alcohol: 0, upf: 0,
};

/** Limiti plausibili per un singolo pasto: proteggono motore e database da valori assurdi. */
export const MAX: Nutrients = {
  kcal: 5000, protein: 300, carbs: 600, sugar: 500, freeSugar: 500, fiber: 120, fat: 350,
  satFat: 200, salt: 50, gi: 100, potassium: 12000, magnesium: 2000, zinc: 100, omega3: 20,
  vitaminD: 250, vitaminC: 3000, iodine: 3000, selenium: 1000, dairyProtein: 200,
  caffeine: 1200, alcohol: 200, upf: 1,
};

export const NUTRIENT_KEYS = Object.keys(EMPTY) as (keyof Nutrients)[];

export function sanitize(input: Partial<Record<keyof Nutrients, unknown>>): Nutrients {
  const out = { ...EMPTY };
  for (const k of NUTRIENT_KEYS) {
    const v = Number(input[k]);
    out[k] = Number.isFinite(v) ? Math.min(MAX[k], Math.max(0, v)) : 0;
  }
  out.sugar = Math.min(out.sugar, out.carbs);
  out.freeSugar = Math.min(out.freeSugar, out.sugar);
  out.satFat = Math.min(out.satFat, out.fat);
  out.dairyProtein = Math.min(out.dairyProtein, out.protein);
  if (out.carbs > 0 && out.gi === 0) out.gi = 55;
  return out;
}

export const MOMENTI = ["colazione", "pranzo", "merenda", "cena", "notte"] as const;
export type Momento = (typeof MOMENTI)[number];
export const MOMENTO_LABEL: Record<Momento, string> = {
  colazione: "Colazione",
  pranzo: "Pranzo",
  merenda: "Merenda",
  cena: "Cena",
  notte: "Dopo cena",
};

export function momentoDaOra(ora: number): Momento {
  if (ora >= 5 && ora < 11) return "colazione";
  if (ora < 15 && ora >= 11) return "pranzo";
  if (ora < 19 && ora >= 15) return "merenda";
  if (ora < 22 && ora >= 19) return "cena";
  return "notte";
}

/** Quantità che l'utente può inserire a mano: vincono sempre sulla stima. */
export const MANUALI = [
  { key: "salt", label: "Sale", unit: "g", step: 0.1, hint: "sodio × 2,5" },
  { key: "sugar", label: "Zuccheri", unit: "g", step: 1, hint: "" },
  { key: "carbs", label: "Carboidrati", unit: "g", step: 1, hint: "" },
  { key: "protein", label: "Proteine", unit: "g", step: 1, hint: "" },
  { key: "fat", label: "Grassi", unit: "g", step: 1, hint: "" },
  { key: "satFat", label: "di cui saturi", unit: "g", step: 0.5, hint: "" },
  { key: "fiber", label: "Fibre", unit: "g", step: 0.5, hint: "" },
  { key: "kcal", label: "Calorie", unit: "kcal", step: 10, hint: "" },
  { key: "caffeine", label: "Caffeina", unit: "mg", step: 10, hint: "espresso ≈ 65" },
  { key: "alcohol", label: "Alcol", unit: "g", step: 1, hint: "calice di vino ≈ 12" },
] as const satisfies readonly {
  key: keyof Nutrients; label: string; unit: string; step: number; hint: string;
}[];

export type ManualKey = (typeof MANUALI)[number]["key"];

/** Applica i valori dell'utente e tiene coerenti quelli collegati. */
export function applyManual(base: Nutrients, manual: Partial<Record<ManualKey, number>>): Nutrients {
  const n: Nutrients = { ...base };
  for (const [k, v] of Object.entries(manual)) n[k as ManualKey] = v;

  if (manual.sugar !== undefined) {
    // Se il piatto non aveva zuccheri stimati, quelli dichiarati sono quasi sempre aggiunti.
    const quota = base.sugar > 0 ? base.freeSugar / base.sugar : 0.7;
    n.freeSugar = manual.sugar * quota;
    if (manual.carbs === undefined) n.carbs = Math.max(n.carbs + (manual.sugar - base.sugar), manual.sugar);
  }
  if (manual.fat !== undefined && manual.satFat === undefined) {
    n.satFat = base.fat > 0 ? (manual.fat * base.satFat) / base.fat : manual.fat * 0.35;
  }
  if (manual.satFat !== undefined && manual.fat === undefined) n.fat = Math.max(n.fat, manual.satFat);
  if (manual.kcal === undefined) {
    const atwater = (x: Nutrients) => 4 * x.protein + 4 * x.carbs + 9 * x.fat + 7 * x.alcohol + 2 * x.fiber;
    n.kcal = base.kcal + atwater(n) - atwater(base);
  }
  return sanitize(n);
}
