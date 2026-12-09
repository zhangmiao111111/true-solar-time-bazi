/**
 * Standalone True Solar Time (Apparent Solar Time / 真太阳时) converter
 * for classical BaZi (Four Pillars) & Zi Wei Dou Shu hour-pillar accuracy.
 *
 * Reference implementation by CyberTaoist (https://cybertaoist.com/bazi)
 * License: MIT
 */

export interface TrueSolarTimeInput {
  year: number;
  month: number; // 1-12
  day: number; // 1-31
  hour: number; // 0-23 (civil local clock hour)
  minute: number; // 0-59
  /** East is positive, West is negative (e.g. New York = -74.006, Tokyo = 139.6917) */
  longitudeDeg: number;
  /** Effective UTC offset in hours at birth instant (including DST if active, e.g. EDT = -4) */
  utcOffsetHours: number;
}

export interface TrueSolarTimeResult {
  /** Longitude offset relative to civil timezone meridian, in minutes */
  longitudeOffsetMin: number;
  /** Equation of Time correction for Earth's orbital eccentricity & axial tilt, in minutes */
  equationOfTimeMin: number;
  /** Total correction applied to civil clock time, in minutes */
  totalCorrectionMin: number;
  /** True solar time of day in minutes [0, 1440) */
  solarMinutes: number;
  /** Day shift relative to civil date (-1, 0, or +1) */
  dayShift: -1 | 0 | 1;
  /** Formatted HH:MM true solar clock */
  formatted: string;
}

export interface ShichenBranch {
  index: number; // 0 = Zi ... 11 = Hai
  hanzi: string;
  pinyin: string;
  animal: string;
  range: string;
}

export const SHICHEN: readonly ShichenBranch[] = [
  { index: 0, hanzi: "子", pinyin: "Zi", animal: "Rat", range: "23:00–01:00" },
  { index: 1, hanzi: "丑", pinyin: "Chou", animal: "Ox", range: "01:00–03:00" },
  { index: 2, hanzi: "寅", pinyin: "Yin", animal: "Tiger", range: "03:00–05:00" },
  { index: 3, hanzi: "卯", pinyin: "Mao", animal: "Rabbit", range: "05:00–07:00" },
  { index: 4, hanzi: "辰", pinyin: "Chen", animal: "Dragon", range: "07:00–09:00" },
  { index: 5, hanzi: "巳", pinyin: "Si", animal: "Snake", range: "09:00–11:00" },
  { index: 6, hanzi: "午", pinyin: "Wu", animal: "Horse", range: "11:00–13:00" },
  { index: 7, hanzi: "未", pinyin: "Wei", animal: "Goat", range: "13:00–15:00" },
  { index: 8, hanzi: "申", pinyin: "Shen", animal: "Monkey", range: "15:00–17:00" },
  { index: 9, hanzi: "酉", pinyin: "You", animal: "Rooster", range: "17:00–19:00" },
  { index: 10, hanzi: "戌", pinyin: "Xu", animal: "Dog", range: "19:00–21:00" },
  { index: 11, hanzi: "亥", pinyin: "Hai", animal: "Pig", range: "21:00–23:00" },
] as const;

export function dayOfYear(year: number, month: number, day: number): number {
  const start = Date.UTC(year, 0, 0);
  const current = Date.UTC(year, month - 1, day);
  return Math.floor((current - start) / 86_400_000);
}

/**
 * Equation of Time (minutes) via Spencer/NOAA approximation.
 */
export function equationOfTimeMinutes(doy: number): number {
  const b = ((2 * Math.PI) / 365) * (doy - 81);
  return 9.87 * Math.sin(2 * b) - 7.53 * Math.cos(b) - 1.5 * Math.sin(b);
}

export function computeTrueSolarTime(input: TrueSolarTimeInput): TrueSolarTimeResult {
  const standardMeridianDeg = input.utcOffsetHours * 15;
  const longitudeOffsetMin = 4 * (input.longitudeDeg - standardMeridianDeg);
  const eotMin = equationOfTimeMinutes(dayOfYear(input.year, input.month, input.day));
  const totalCorrectionMin = longitudeOffsetMin + eotMin;

  const rawMin = input.hour * 60 + input.minute + totalCorrectionMin;
  let dayShift: -1 | 0 | 1 = 0;
  let wrapped = rawMin;
  if (wrapped < 0) {
    wrapped += 1440;
    dayShift = -1;
  } else if (wrapped >= 1440) {
    wrapped -= 1440;
    dayShift = 1;
  }

  const hh = Math.floor(wrapped / 60);
  const mm = Math.round(wrapped % 60) % 60;
  const formatted = `${String(hh).padStart(2, "0")}:${String(mm).padStart(2, "0")}`;

  return {
    longitudeOffsetMin: Math.round(longitudeOffsetMin * 10) / 10,
    equationOfTimeMin: Math.round(eotMin * 10) / 10,
    totalCorrectionMin: Math.round(totalCorrectionMin * 10) / 10,
    solarMinutes: Math.round(wrapped),
    dayShift,
    formatted,
  };
}

export function shichenFromSolarMinutes(solarMinutes: number): ShichenBranch {
  const norm = ((solarMinutes % 1440) + 1440) % 1440;
  const idx = Math.floor(((norm + 60) % 1440) / 120);
  return SHICHEN[idx];
}
