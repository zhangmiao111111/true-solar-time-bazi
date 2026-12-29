# True Solar Time for BaZi (Four Pillars) & Zi Wei Dou Shu

A lightweight, zero-dependency reference implementation and astronomical guide for converting civil clock time into **True Solar Time (真太阳时 / Apparent Solar Time)** for classical Chinese metaphysics calculations — including **BaZi (Four Pillars of Destiny)**, **12-Palace Zi Wei Dou Shu (紫微斗数)**, and **24-Hour Chinese Body Clock (子午流注)**.

> **Live Interactive Calculators (Free, 288 Global Cities + Historical DST):**
> - [Free True Solar Time BaZi Calculator](https://cybertaoist.com/bazi) — Four Pillars, Day Master, Ten Gods, Luck Pillars & 2027 Ding-Wei outlook
> - [BaZi Compatibility Checker](https://cybertaoist.com/compatibility) — Two-chart Day Master & Spouse Palace comparison
> - [12-Palace Zi Wei Dou Shu Chart](https://cybertaoist.com/ziwei) — Deterministic 14 Major Stars & Four Transformations (Si Hua)
> - [Six-Line Liu Yao I Ching Oracle](https://cybertaoist.com/iching) — Jing Fang NaJia calendar & moving lines
> - [24-Hour Chinese Body Clock](https://cybertaoist.com/wellness/body-clock) — Interactive meridian clock & Five-Element Yangsheng guide
> - [2027 Flying Stars & Room Feng Shui](https://cybertaoist.com/feng-shui) — Period 9 & 2027 Fire Goat Lo Shu map

---

## Why ~1 in 3 Online BaZi Charts Get the Hour Pillar Wrong

Most free online BaZi calculators treat your local wall-clock birth time as if the sun were directly overhead at `12:00 PM` everywhere inside a political time zone. In reality, three astronomical and political offsets shift your real solar hour:

| Offset Source | Magnitude | Real-World Example |
| :--- | :--- | :--- |
| **Longitude Offset** (`4 min / degree`) | Up to ±90 min | Urumqi (`87.6°E`) on Beijing Time (`120°E`) is **−130 minutes** behind standard clock time; Vigo, Spain (`8.7°W`) on CET (`15°E`) is **−95 minutes** behind. |
| **Daylight Saving Time (DST)** | −60 min | Summer births in the US, Europe, UK, Australia, or China (1986–1991) are shifted 1 full hour forward on paper. |
| **Equation of Time (EoT)** | −14 to +16 min | Earth's elliptical orbit and axial tilt shift solar noon by up to +16 min in early November and −14 min in mid-February. |

Because classical Chinese **Shichen (时辰 / two-hour branches)** flip every 120 minutes at odd hours (`01:00, 03:00, 05:00, ... 23:00`), any birth within 30–60 minutes of a boundary frequently lands in the **wrong Hour Pillar (时柱)** — and in Zi Wei Dou Shu, a shifted birth hour rotates the **entire 12-Palace board**.

---

## Formula Summary

```text
True Solar Time = Standard Local Time
                  - DST Offset (60 min if active)
                  + 4 × (Birth Longitude − Time Zone Standard Meridian)
                  + Equation of Time(Day of Year)
```

Where the Spencer / NOAA Equation of Time approximation (accurate within ~30 seconds) is:

```text
B = (2π / 365) × (dayOfYear − 81)
EoT (minutes) = 9.87 × sin(2B) − 7.53 × cos(B) − 1.5 × sin(B)
```

See [`true_solar_time.ts`](./true_solar_time.ts) for the standalone TypeScript implementation.

---

## Solar Year Boundary: Li Chun vs. Lunar New Year

A second common bug in zodiac-only calculators is flipping the Year Pillar on Lunar New Year instead of **Li Chun (立春, Start of Spring, solar longitude 315°)**:

| Year | Li Chun (BaZi Year Starts) | Lunar New Year (Festival) | Gap Window |
| :--- | :--- | :--- | :--- |
| **2026 (Bing Wu · Fire Horse)** | Feb 4, 2026 | Feb 17, 2026 | Feb 4–16 |
| **2027 (Ding Wei · Fire Goat)** | Feb 4, 2027 | Feb 6, 2027 | Feb 4–5 |

In classical Four Pillars (BaZi), a person born between Li Chun and Lunar New Year already carries the incoming **Solar Year Pillar**, whereas Lunar calendar systems (including Zi Wei Dou Shu) follow the Lunar New Year and lunar month boundaries.

---

## Quick Usage (TypeScript)

```ts
import { computeTrueSolarTime, shichenFromSolarMinutes } from "./true_solar_time";

// Example: Born 1995-07-15 at 23:20 local time in New York (EDT, UTC-4, lon -74.006)
const res = computeTrueSolarTime({
  year: 1995,
  month: 7,
  day: 15,
  hour: 23,
  minute: 20,
  longitudeDeg: -74.006,
  utcOffsetHours: -4, // includes EDT
});

console.log(res);
// -> solarMinutes shifts back ~62 min -> 22:18 (Hai Hour 亥时 instead of Zi Hour 子时!)
console.log(shichenFromSolarMinutes(res.solarMinutes));
```

---

## About CyberTaoist

Maintained by **[CyberTaoist](https://cybertaoist.com)** — an English-language classical Chinese metaphysics, Yangsheng, and quiet-focus platform combining deterministic astronomical engines with classical texts (*Di Tian Sui*, *Qiong Tong Bao Jian*, *Jing Fang NaJia*, and *Huangdi Neijing*).

## Companion Open Dataset

- **CC0 Astronomical Dataset (1900–2100 Li Chun vs. Lunar New Year)**: [Web Table & JSON/CSV](https://cybertaoist.com/bazi/data/solar-year-boundaries) · [GitHub Repository](https://github.com/zhangmiao111111/chinese-solar-year-boundaries)

## License

MIT

## Related CyberTaoist Research & Open Data

- **Research Essay #1 — The Three-Boundary Problem in Digital BaZi**: https://cybertaoist.com/essays/three-boundary-problem-bazi
- **Research Essay #2 — 2027 Fire Goat (Ding-Wei) Playbook**: https://cybertaoist.com/essays/2027-fire-goat-ding-wei-playbook
- **1900–2100 Li Chun vs. Lunar New Year CC0 Dataset**: https://github.com/zhangmiao111111/chinese-solar-year-boundaries (interactive view: https://cybertaoist.com/bazi/data/solar-year-boundaries)
- **Read-Only Remote MCP Server**: https://github.com/zhangmiao111111/cybertaoist-mcp (`io.github.zhangmiao111111/cybertaoist-mcp`)
