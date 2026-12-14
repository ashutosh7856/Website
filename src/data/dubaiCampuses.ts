/**
 * ProCounsel's partner campuses in Dubai: verified profiles for
 * /dubai-colleges/<slug>. Every fact is from the institution's own website or
 * documents, listed in each campus's `sources`. Fees stay in the currency the
 * institution publishes (AED or USD): they are never converted to rupees.
 * Anything not published is left out (null), never estimated.
 *
 * The slugs must match src/lib/dubaiCampusRoutes.mjs (tested).
 */

export interface DubaiProgramme {
  name: string;
  level: "UG" | "PG";
  durationYears: number | null;
  /** The fee as published, in its own currency ("AED 42,000 a year"), or null. */
  fee: string | null;
  feeNote: string | null;
  feeSourceUrl: string | null;
}

export interface DubaiCampus {
  slug: string;
  name: string;
  shortName: string;
  parentUniversity: string;
  /** Country of the university that awards the degree. */
  degreeCountry: string;
  city: string;
  /** Where in Dubai ("Dubai Knowledge Park"). */
  area: string;
  address: string | null;
  status: string;
  intakes: string | null;
  approval: string | null;
  degreeNote: string | null;
  website: string;
  admissionsUrl: string | null;
  /** Local copy of the official logo (public/campus-logos). */
  logo: string | null;
  /** Local copy of an official campus photo (public/campus-photos). */
  cover: string | null;
  coverCaption: string | null;
  /** The lowest published yearly fee, in its own currency, for cards ("AED 42,000"). */
  feeFrom: string | null;
  /** One line for promotion cards. */
  pitch: string;
  /** Courses named on cards ("BBA", "MBA"). */
  courses: string[];
  programmes: DubaiProgramme[];
  eligibility: string[];
  admissionProcess: string[];
  scholarships: string | null;
  highlights: string[];
  sources: { label: string; url: string }[];
  checked: string;
}

const SIU = "https://siu-dubai.ac.ae";
const SIU_UG = "Tuition per year, excluding 5% VAT (SIU Dubai).";
const SPJ = "https://www.spjain.ae";

export const DUBAI_CAMPUSES: DubaiCampus[] = [
  {
    slug: "siu-dubai",
    name: "Symbiosis International University, Dubai",
    shortName: "SIU Dubai",
    parentUniversity: "Symbiosis International (Deemed University), Pune",
    degreeCountry: "India",
    city: "Dubai",
    area: "Dubai Knowledge Park",
    address: "Block 14, Dubai Knowledge Park, Dubai Internet City, Dubai, UAE",
    status: "Admissions open for Fall (September) and Spring (January)",
    intakes: "Fall (September) and Spring (January). The first students joined in Fall 2024.",
    approval:
      "Licensed by the UAE Ministry of Higher Education and Scientific Research (31 July 2024 to 25 July 2027), permitted by KHDA and accredited by the Commission for Academic Accreditation (CAA). The parent university is UGC Category I and NAAC A++.",
    degreeNote: "Degrees are awarded by Symbiosis International (Deemed University), Pune.",
    website: `${SIU}/`,
    admissionsUrl: `${SIU}/admission`,
    logo: "/campus-logos/siu-dubai.svg",
    cover: "/campus-photos/siu-dubai.webp",
    coverCaption: "Student lounge, SIU Dubai",
    feeFrom: "AED 42,000",
    pitch: "Symbiosis's first international campus: BBA, BCA, B.Tech and an MBA by SIBM Pune.",
    courses: ["BBA", "BCA", "B.Tech", "MBA"],
    programmes: [
      { name: "BBA (General)", level: "UG", durationYears: 4, fee: "AED 42,000 a year", feeNote: SIU_UG, feeSourceUrl: `${SIU}/bba` },
      { name: "BBA (Accounting and Finance)", level: "UG", durationYears: 4, fee: "AED 42,000 a year", feeNote: SIU_UG, feeSourceUrl: `${SIU}/bba` },
      {
        name: "BBA (Honours): Finance, Marketing, Logistics and Supply Chain, HR, or AI and Business Analytics",
        level: "UG",
        durationYears: 4,
        fee: "AED 42,000 a year",
        feeNote: SIU_UG,
        feeSourceUrl: `${SIU}/bba-honors`,
      },
      {
        name: "BBA Dual Degree with Aston University, UK (2 years Dubai + 2 years UK)",
        level: "UG",
        durationYears: 4,
        fee: "AED 42,000 a year in Dubai",
        feeNote: "Plus a one-time registration fee of AED 25,000 in year 2. Fees for the UK years are Aston University's.",
        feeSourceUrl: `${SIU}/bba-dual-degree`,
      },
      {
        name: "B.Com (Honours) with ACCA preparation",
        level: "UG",
        durationYears: 4,
        fee: "AED 42,000 a year",
        feeNote: "Plus AED 9,000 + VAT for ACCA.",
        feeSourceUrl: `${SIU}/bcom-honors`,
      },
      { name: "BCA: AI and Machine Learning, Cloud Computing, or Data Science", level: "UG", durationYears: 4, fee: "AED 42,000 a year", feeNote: SIU_UG, feeSourceUrl: `${SIU}/bca` },
      { name: "BA (Honours) Media and Communication", level: "UG", durationYears: 4, fee: "AED 42,000 a year", feeNote: SIU_UG, feeSourceUrl: `${SIU}/mass-communication` },
      { name: "B.Sc. (Honours) Psychology", level: "UG", durationYears: 4, fee: "AED 42,000 a year", feeNote: SIU_UG, feeSourceUrl: `${SIU}/bsc-psychology` },
      {
        name: "B.Tech Computer Engineering",
        level: "UG",
        durationYears: 4,
        fee: "AED 53,550 a year",
        feeNote: "Plus a refundable lab deposit of AED 2,000.",
        feeSourceUrl: `${SIU}/btech`,
      },
      { name: "MBA (powered by SIBM Pune)", level: "PG", durationYears: 2, fee: "AED 45,000 a year", feeNote: "Tuition per year.", feeSourceUrl: `${SIU}/mba-program` },
    ],
    eligibility: [
      "Undergraduate: 10+2 with at least 50% (Indian boards) or 60% (UAE curriculum).",
      "B.Tech: 10+2 with Physics, Chemistry and Mathematics, as set out in the undergraduate catalogue.",
      "English: IELTS 5.0, TOEFL iBT 61, or the SIU English test.",
      "MBA: a bachelor's degree with at least 50%, IELTS 6.0 where needed, and an interview.",
      "SET and SNAP scores are not needed for the Dubai campus.",
    ],
    admissionProcess: [
      "Apply online on the SIU Dubai website (application fee AED 250).",
      "Attend the admission interview.",
      "Receive your offer letter.",
      "Pay the first instalment to confirm your provisional admission.",
      "Complete document verification.",
    ],
    scholarships:
      "SIU Dubai does not publish its scholarship amounts; ask its admissions team. Other costs it publishes: student visa AED 6,000 a year if you apply from inside the UAE (AED 5,000 from outside, renewal AED 3,500) and a refundable caution deposit of AED 1,500 (plus AED 3,000 visa security for international students).",
    highlights: [
      "The first international campus of Symbiosis International University, inaugurated in November 2024.",
      "SIU Dubai says it is the first Indian university in the UAE to start full operations with full CAA accreditation.",
      "Indian degree from a UGC Category I, NAAC A++ university, earned in Dubai.",
      "B.Tech students learn with Cisco and IEEE.",
    ],
    sources: [
      { label: "SIU Dubai website", url: `${SIU}/` },
      { label: "Admissions", url: `${SIU}/admission` },
      { label: "Approvals and accreditation", url: `${SIU}/approvals` },
      { label: "About SIU Dubai", url: `${SIU}/aboutus-overview` },
      { label: "Undergraduate catalogue 2026-27 (PDF)", url: `${SIU}/assets/pdf/ug-catalog-26-27.pdf` },
      { label: "Graduate catalogue 2026-27 (PDF)", url: `${SIU}/assets/pdf/graduate-catalog-26-27.pdf` },
      { label: "MBA", url: `${SIU}/mba-program` },
      { label: "B.Tech", url: `${SIU}/btech` },
      { label: "Symbiosis: Dubai campus", url: "https://www.siu.edu.in/campus/uae-dubai" },
    ],
    checked: "2026-12-14",
  },
  {
    slug: "sp-jain-dubai",
    name: "S P Jain School of Global Management, Dubai",
    shortName: "SP Jain Dubai",
    parentUniversity: "S P Jain School of Global Management, Australia",
    degreeCountry: "Australia",
    city: "Dubai",
    area: "Dubai International Academic City",
    address: "Block 5, Dubai International Academic City, P.O. Box 502345, Dubai, UAE",
    status: "Admissions open for 2027",
    intakes:
      "BBA: January and September 2027. Global MBA and Master of Global Business: February 2027. Master of AI in Business: March and September 2027. Master of Applied Finance and Wealth Management: January 2027.",
    approval:
      "Permitted by KHDA, Dubai, and licensed by the UAE Ministry of Higher Education and Scientific Research; SP Jain says the BBA, Global MBA, MAIB and MFWM are accredited by the CAA. In Australia: TEQSA provider PRV12041, CRICOS 03335G.",
    degreeNote:
      "An Australian degree awarded by S P Jain School of Global Management, a TEQSA-registered Institute of Higher Education (BBA: AQF Level 7; master's: AQF Level 9).",
    website: `${SPJ}/`,
    admissionsUrl: `${SPJ}/apply-now`,
    logo: "/campus-logos/sp-jain-dubai.png",
    cover: "/campus-photos/sp-jain-dubai.webp",
    coverCaption: "Leadership Hall, SP Jain Dubai",
    feeFrom: "USD 20,240",
    pitch: "Australian degrees taught across Dubai, Singapore and Sydney: BBA, Global MBA and master's.",
    courses: ["BBA", "Global MBA", "Master's"],
    programmes: [
      {
        name: "Bachelor of Business Administration (BBA): Dubai or Singapore, then Sydney",
        level: "UG",
        durationYears: 4,
        fee: "USD 30,500 (year 1, Dubai)",
        feeNote:
          "September 2027 intake, total compulsory fees: year 2 in Dubai USD 33,000; years 3 and 4 in Sydney AUD 45,400 and AUD 48,200. Dubai years include visa (USD 1,700 with a USD 500 refundable deposit) and insurance. USD 1,000 rebate if you apply and enrol by 31 January 2027.",
        feeSourceUrl: `${SPJ}/programs/undergraduate/bba/fees-sep-2027`,
      },
      {
        name: "Global MBA: Singapore and Dubai",
        level: "PG",
        durationYears: 1,
        fee: "USD 44,720 in total",
        feeNote: "February 2027 intake: 4 months in Singapore, then 8 months in Dubai. Includes visas and insurance. For graduates with 2 or more years of work experience.",
        feeSourceUrl: `${SPJ}/programs/postgraduate/gmba/fees`,
      },
      {
        name: "Master of Global Business: Singapore and Dubai",
        level: "PG",
        durationYears: null,
        fee: "USD 41,030 in total",
        feeNote: "February 2027 intake: 4 months in Singapore, 8 months in Dubai and a 4-month internship (16 months). Includes visas and insurance.",
        feeSourceUrl: `${SPJ}/programs/postgraduate/mgb/fees`,
      },
      {
        name: "Master of Artificial Intelligence in Business",
        level: "PG",
        durationYears: 2,
        fee: "USD 20,240 (year 1, Dubai)",
        feeNote: "March 2027 intake in Dubai: year 2 USD 20,370, USD 40,610 in total, including visa and insurance.",
        feeSourceUrl: `${SPJ}/programs/postgraduate/master-of-artificial-intelligence-in-business/fees`,
      },
      {
        name: "Master of Applied Finance and Wealth Management: Mumbai and Dubai",
        level: "PG",
        durationYears: 1,
        fee: "USD 22,500 for the Dubai term",
        feeNote: "January 2027 intake: 6 months in Mumbai (INR 8,84,000 including GST), then 6 months in Dubai.",
        feeSourceUrl: `${SPJ}/programs/postgraduate/master-of-applied-finance-and-wealth-management/fees`,
      },
    ],
    eligibility: [
      "BBA: Class 12 (CBSE, ISC or a state board) with 60% or more, IB Diploma 24+, or an equivalent qualification.",
      "BBA: an SAT, ACT or SP Jain Entrance Test (SPJET) score.",
      "BBA English, if your schooling was not in English: IELTS 6, TOEFL iBT 60, PTE 50 or Duolingo 85.",
      "Global MBA: a bachelor's degree and at least 2 years of full-time work experience.",
      "Master of Global Business: a bachelor's degree; no work experience needed.",
      "Global MBA and MGB tests: GMAT or GRE (within 5 years), or CAT or SPJAT (within 2 years); MGB also accepts NMAT.",
      "Master of AI in Business: a bachelor's degree with quantitative subjects, plus GMAT, GRE, CAT or SPJAT.",
      "Master's English, if your last degree was not in English: IELTS 6.5, TOEFL iBT 70 or PTE 60.",
    ],
    admissionProcess: [
      "Check the academic and English requirements for your programme.",
      "Submit one online application (no application fee for the BBA).",
      "Take the entrance test: SAT, ACT or SPJET for the BBA; GMAT, GRE, CAT, NMAT or SPJAT for master's.",
      "If shortlisted, complete the evaluation: essays and a personal interview.",
      "SP Jain emails its decision about 14 days after the interview.",
    ],
    scholarships:
      "Scholarships cover tuition only. BBA: merit and diversity scholarships, and a 10% Dean's List scholarship from year 2. Global MBA and MGB: merit, leadership and diversity scholarships; merit scholarships of up to USD 5,000 (CAT 90 to 94 percentile, GMAT 670 to 700) or up to USD 10,000 (CAT 95 percentile or more, GMAT 710 or more).",
    highlights: [
      "SP Jain's first international campus, opened in Dubai in 2004.",
      "A 60,000 sq ft building in Dubai International Academic City with a 126-seat auditorium, a 250-seat Leadership Hall, a simulation centre and a library.",
      "Multi-city programmes: study in Dubai and Singapore or Sydney, or Mumbai and Dubai.",
      "SP Jain also has campuses in Mumbai, Singapore and Sydney.",
    ],
    sources: [
      { label: "SP Jain Dubai website", url: `${SPJ}/` },
      { label: "Programmes", url: `${SPJ}/programs` },
      { label: "Dubai campus", url: "https://www.spjain.org/global-campus/dubai" },
      { label: "BBA admissions", url: `${SPJ}/programs/undergraduate/bba/admissions` },
      { label: "BBA fees, September 2027", url: `${SPJ}/programs/undergraduate/bba/fees-sep-2027` },
      { label: "Global MBA admissions", url: `${SPJ}/programs/postgraduate/gmba/admissions` },
      { label: "Global MBA fees", url: `${SPJ}/programs/postgraduate/gmba/fees` },
      { label: "Master of Global Business fees", url: `${SPJ}/programs/postgraduate/mgb/fees` },
      { label: "Master of AI in Business fees", url: `${SPJ}/programs/postgraduate/master-of-artificial-intelligence-in-business/fees` },
      { label: "Master of Applied Finance and Wealth Management fees", url: `${SPJ}/programs/postgraduate/master-of-applied-finance-and-wealth-management/fees` },
      { label: "Undergraduate scholarships", url: `${SPJ}/programs/undergraduate/scholarships` },
      { label: "Postgraduate scholarships", url: `${SPJ}/programs/postgraduate/scholarships` },
    ],
    checked: "2026-12-14",
  },
];
