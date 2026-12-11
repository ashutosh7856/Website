import { describe, expect, it } from "vitest";
import {
  DESCRIPTION_BUDGET,
  TITLE_BUDGET,
  collegeDetailsDescription,
  collegeDetailsTitle,
  naacGrade,
  parseNirf,
  shortNameFrom,
  type CollegeSerpFacts,
} from "@/lib/collegeDetailsText";

const DJSCE: CollegeSerpFacts = {
  name: "D. J. Sanghvi College of Engineering",
  city: " Mumbai",
  collegeInfo: "<p>Established in 1994, Dwarkadas J. Sanghvi College of Engineering (DJSCE) is a premier private engineering college in Mumbai.</p>",
  naacGrade: "A+",
  nirfOverallRank: "101-150 band (Engineering, 2023)",
  establishedYear: "1994",
  exams: [],
  hasImportantDates: true,
  admissionYear: 2027,
};

const RAIT: CollegeSerpFacts = {
  name: "Ramrao Adik Institute of Technology",
  city: "Navi Mumbai",
  collegeInfo: "<p>Ramrao Adik Institute of Technology (RAIT), established in 1983, is one of the oldest engineering colleges in Navi Mumbai.</p>",
  naacGrade: "A",
  nirfOverallRank: "201-250 band (Engineering, 2023)",
  establishedYear: "1983",
  exams: ["MHT CET", "JEE Main", "MHT CET"],
  hasImportantDates: true,
  admissionYear: 2027,
};

describe("college-details titles carry the figures the record has", () => {
  it("puts the short name, city, NAAC grade and NIRF band in the title", () => {
    expect(collegeDetailsTitle(DJSCE)).toBe("DJSCE Mumbai: NAAC A+, NIRF 101-150 (2023)");
    expect(collegeDetailsTitle(RAIT)).toBe("RAIT Navi Mumbai: NAAC A, NIRF 201-250 (2023)");
  });

  it("shows a single NIRF rank with a # and the year it is from", () => {
    const coep = {
      ...DJSCE,
      name: "College of Engineering Pune",
      city: "Pune",
      collegeInfo: "<p>Established in 1854, COEP is one of Asia’s oldest engineering colleges.</p>",
      nirfOverallRank: "ranked 73rd (Engineering, NIRF 2023)",
    };
    expect(collegeDetailsTitle(coep)).toBe("COEP Pune: NAAC A+, NIRF #73 (2023)");
  });

  it("falls back to admission wording when there are no figures", () => {
    const bare = { ...DJSCE, naacGrade: "NA", nirfOverallRank: "NA" };
    expect(collegeDetailsTitle(bare)).toBe("DJSCE Mumbai: Admission 2027, Courses & Exams");
    expect(collegeDetailsDescription({ ...bare, establishedYear: "", exams: [] })).toBeNull();
  });

  it("uses the full name when the write-up gives no short name, and never exceeds the budget", () => {
    const vjti = { ...DJSCE, name: "Veermata Jijabai Technological Institute", collegeInfo: "<p>One of Asia's oldest technical institutes.</p>" };
    const title = collegeDetailsTitle(vjti);
    expect(title).toBe("Veermata Jijabai Technological Institute");
    const long = { ...vjti, name: "K.J. Somaiya Institute of Management Studies and Research" };
    expect(collegeDetailsTitle(long)).toBe(long.name);
    for (const f of [DJSCE, RAIT, vjti]) expect(collegeDetailsTitle(f).length).toBeLessThanOrEqual(TITLE_BUDGET);
  });

  it("writes one sentence with the figures and a reason to click", () => {
    const d = collegeDetailsDescription(RAIT)!;
    expect(d).toBe(
      "RAIT Navi Mumbai: NIRF 2023 Engineering band 201-250, NAAC A, admission via MHT-CET or JEE Main. See 2027 admission dates and courses, and talk to a counsellor.",
    );
    expect(d.length).toBeLessThanOrEqual(DESCRIPTION_BUDGET);
    expect(collegeDetailsDescription(DJSCE)!.length).toBeLessThanOrEqual(DESCRIPTION_BUDGET);
  });
});

describe("bad values never reach the title", () => {
  it("rejects grades that are not NAAC grades", () => {
    expect(naacGrade("NA")).toBeNull();
    expect(naacGrade("")).toBeNull();
    expect(naacGrade("Applied")).toBeNull();
    expect(naacGrade(" a+ ")).toBe("A+");
  });

  it("reads only NIRF ranks, and not a parent university's", () => {
    expect(parseNirf("NA")).toBeNull();
    expect(parseNirf("78th (IIRF Ranking, 2024)")).toBeNull();
    expect(parseNirf("31st (University Rankings, 2024)")).toBeNull();
    expect(parseNirf("130th by NIRF")).toEqual({ rank: "130", isBand: false, category: null, year: null });
    expect(parseNirf("5th in Pharmacy, 25th in Engineering by NIRF (2023)")).toMatchObject({ rank: "25", category: "Engineering", year: 2023 });
    expect(parseNirf("Ranked in 101–150 band (Engineering, NIRF 2023)")).toMatchObject({ rank: "101-150", isBand: true });
    // A year is not a rank, and a band must run low to high within the table.
    expect(parseNirf("2023")).toBeNull();
    expect(parseNirf("150-101 band (Engineering, 2023)")).toBeNull();
    expect(parseNirf("0th (Engineering, 2023)")).toBeNull();
  });

  it("only takes a short name that really abbreviates the college", () => {
    // "IIM" is not short for the whole name, so it must not become "IIM Mumbai".
    expect(shortNameFrom("<p>IIM Nagpur is a premier institute.</p>", "Indian Institute of Management Nagpur")).toBeNull();
    expect(shortNameFrom("<p>VJTI Mumbai is old.</p>", "Veermata Jijabai Technological Institute")).toBe("VJTI");
    expect(shortNameFrom("<p>It is a college (in Mumbai).</p>", "Some College")).toBeNull();
  });
});
