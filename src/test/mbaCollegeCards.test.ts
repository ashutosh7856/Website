import { describe, expect, it } from "vitest";
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { ALL_COLLEGES, flagship } from "@/lib/mbaPublic";
import { MBA_EXAMS } from "@/lib/mbaRoutes.mjs";
import { MBA_COLLEGE_CARDS, type MbaCollegeCard } from "@/data/mbaCollegeCards";

/**
 * src/data/mbaCollegeCards.ts is a small summary of every MBA college page
 * (name, city, degree, fee, exams, deadline) for the home page, which must not load the
 * 1 MB MBA snapshot. It is derived from the snapshot; this test fails when the
 * two drift. Regenerate with: UPDATE_COLLEGE_CARDS=1 npx vitest run src/test/mbaCollegeCards.test.ts
 */

function degreeOf(names: string): string {
  if (/\bPGDM\b|Post Graduate Diploma in Management/i.test(names)) return "PGDM";
  if (/\bPGPM\b|Post Graduate Program(me)? in Management/i.test(names)) return "PGPM";
  if (/\bPGP\b|Post Graduate Programme in Management/i.test(names)) return "MBA / PGP";
  if (/\bMBA\b|Master of Business Administration/i.test(names)) return "MBA";
  if (/\bMMS\b/i.test(names)) return "MMS";
  if (/\bPG (Diploma|Certificate)\b|\bPGD\b/i.test(names)) return "PG Diploma";
  return "MBA";
}

function expected(): Record<string, MbaCollegeCard> {
  const out: Record<string, MbaCollegeCard> = {};
  for (const c of [...ALL_COLLEGES].sort((a, b) => a.slug.localeCompare(b.slug))) {
    const main = flagship(c);
    out[c.slug] = {
      name: c.name,
      shortName: c.shortName,
      city: c.city ?? null,
      state: c.state ?? null,
      website: c.website ?? null,
      degree: degreeOf(c.programs.map((p) => p.name).join(" ")),
      fee: main?.feeTotal ?? null,
      exams: c.acceptedExams.map((id) => MBA_EXAMS.find((e) => e.id === id)?.short ?? id.toUpperCase()),
      deadline: c.keyDates?.applicationDeadline ?? null,
    };
  }
  return out;
}

describe("MBA college cards (home page summary)", () => {
  it("match the MBA snapshot", () => {
    const want = expected();
    if (process.env.UPDATE_COLLEGE_CARDS) {
      const body =
        `/**\n * Generated from the MBA snapshot by src/test/mbaCollegeCards.test.ts\n` +
        ` * (UPDATE_COLLEGE_CARDS=1 npx vitest run src/test/mbaCollegeCards.test.ts). Do not edit by hand.\n` +
        ` * A small summary of every MBA college page for the home page, which must not load the snapshot.\n */\n\n` +
        `export interface MbaCollegeCard {\n  name: string;\n  shortName: string;\n  city: string | null;\n  state: string | null;\n  website: string | null;\n  /** "MBA", "PGDM", "PGPM", "MBA / PGP", "MMS" or "PG Diploma". */\n  degree: string;\n  /** Flagship programme's total fee (INR), from the college's own documents. */\n  fee: number | null;\n  exams: string[];\n  /** Application deadline (YYYY-MM-DD or YYYY-MM), from the admission page. */\n  deadline: string | null;\n}\n\n` +
        `export const MBA_COLLEGE_CARDS: Record<string, MbaCollegeCard> = ${JSON.stringify(want, null, 2)};\n`;
      writeFileSync(join(process.cwd(), "src/data/mbaCollegeCards.ts"), body);
      return;
    }
    expect(MBA_COLLEGE_CARDS).toEqual(want);
  });

  it("stays small enough for the home page", () => {
    expect(readFileSync(join(process.cwd(), "src/data/mbaCollegeCards.ts"), "utf8").length).toBeLessThan(40_000);
  });
});
