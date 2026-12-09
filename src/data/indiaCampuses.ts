/**
 * International university campuses in India: verified profiles for
 * /international-campuses/<slug>. Every fact is from the university's own
 * India-campus pages or documents, or a UGC / government notice, listed in
 * each campus's `sources`; anything not published there is left out (null),
 * never estimated. Checked on `checked`.
 *
 * The slugs must match src/lib/indiaCampusRoutes.mjs (tested).
 */

export interface CampusProgramme {
  name: string;
  level: "UG" | "PG";
  durationYears: number | null;
  /** INR per year as published, or null when not published in INR. */
  feePerYear: number | null;
  /** What the published fee covers, its year, or the original currency. */
  feeNote: string | null;
  feeSourceUrl: string | null;
}

export interface CampusSource {
  label: string;
  url: string;
}

export interface IndiaCampus {
  slug: string;
  /** Official campus name. */
  name: string;
  shortName: string;
  /** "University of York, UK" */
  parentUniversity: string;
  /** Country the degree-awarding university is from ("UK", "USA", "Australia"). */
  country: string;
  city: string;
  state: string;
  address: string | null;
  /** "Admitting for August 2027", as the university says. */
  status: string;
  firstIntake: string | null;
  approval: string | null;
  degreeNote: string | null;
  website: string;
  admissionsUrl: string | null;
  /** Local copy of the official logo (public/campus-logos), or null. */
  logo: string | null;
  /** The only official logo is the white (reverse) version, so it is shown on a dark tile. */
  logoOnDark?: boolean;
  /** The logo is a crest (roughly square) rather than a wide wordmark. */
  logoSquare?: boolean;
  programmes: CampusProgramme[];
  eligibility: string[];
  admissionProcess: string[];
  scholarships: string | null;
  highlights: string[];
  sources: CampusSource[];
  /** Date the facts were checked (YYYY-MM-DD). */
  checked: string;
}

const LIVERPOOL_PROSPECTUS = "https://www.bengaluru.liverpool.ac.uk/wp-content/uploads/2026/10/University-of-Liverpool-Bengaluru-01-10-2026.pdf";
const ILLINOIS_FEES = "https://www.iit.edu/mumbai/admissions/tuition-and-aid";
const ILLINOIS_FEE_NOTE = "Tuition rate for the 2027 intake (Prospectus 2027). The university says what it covers will be shared later.";

export const INDIA_CAMPUSES: IndiaCampus[] = [
  {
    slug: "university-of-york-mumbai",
    name: "University of York, Mumbai",
    shortName: "University of York, Mumbai",
    parentUniversity: "University of York, UK",
    country: "UK",
    city: "Mumbai",
    state: "Maharashtra",
    address: "One Boulevard, 3rd & 4th Floor, Hiranandani Gardens, Powai, Mumbai, Maharashtra 400076",
    status: "Admitting for 2027-28",
    firstIntake: "First students joined in September 2026; Round 2 applications for 2027 close 20 December 2026",
    approval: "UGC Letter of Approval, 9 June 2026 (Ministry of Education press release)",
    degreeNote: "The same University of York degree, with identical academic standards (university website)",
    website: "https://www.mumbai.york.ac.uk/",
    admissionsUrl: "https://www.mumbai.york.ac.uk/admissions/",
    logo: "/campus-logos/university-of-york-white.png",
    logoOnDark: true,
    programmes: [
      { name: "BA (Hons) Business and Management", level: "UG", durationYears: 3, feePerYear: 1250000, feeNote: "2027-28, domestic students; international ₹14,00,000. May rise up to 5% a year. Plus a ₹50,000 admission fee and a ₹50,000 security deposit (both refundable).", feeSourceUrl: "https://www.mumbai.york.ac.uk/programmes/business-and-management/" },
      { name: "BA (Hons) Business of the Creative Industries", level: "UG", durationYears: 3, feePerYear: 1250000, feeNote: "2027-28, domestic students; international ₹14,00,000. May rise up to 5% a year.", feeSourceUrl: "https://www.mumbai.york.ac.uk/programmes/business-of-the-creative-industries/" },
      { name: "BSc (Hons) Computer Science", level: "UG", durationYears: 3, feePerYear: 1250000, feeNote: "2027-28, domestic students; international ₹14,00,000. May rise up to 5% a year.", feeSourceUrl: "https://www.mumbai.york.ac.uk/programmes/computer-science/" },
      { name: "BSc (Hons) Computer Science with Artificial Intelligence", level: "UG", durationYears: 3, feePerYear: 1250000, feeNote: "2027-28, domestic students; international ₹14,00,000. May rise up to 5% a year.", feeSourceUrl: "https://www.mumbai.york.ac.uk/programmes/computer-science-with-artificial-intelligence/" },
      { name: "BSc (Hons) Computer Science with Cyber Security", level: "UG", durationYears: 3, feePerYear: 1250000, feeNote: "2027-28, domestic students; international ₹14,00,000. May rise up to 5% a year.", feeSourceUrl: "https://www.mumbai.york.ac.uk/programmes/computer-science-with-cyber-security/" },
      { name: "MSc Artificial Intelligence", level: "PG", durationYears: 1, feePerYear: 1650000, feeNote: "2027-28, domestic students; international ₹18,50,000. Plus the one-time admission fee and deposit.", feeSourceUrl: "https://www.mumbai.york.ac.uk/programmes/artificial-intelligence/" },
      { name: "MSc Finance", level: "PG", durationYears: 1, feePerYear: 1600000, feeNote: "2027-28, domestic students; international ₹18,00,000. Plus the one-time admission fee and deposit.", feeSourceUrl: "https://www.mumbai.york.ac.uk/programmes/finance/" },
      { name: "MSc Management", level: "PG", durationYears: 1, feePerYear: 1500000, feeNote: "2027-28, domestic students; international ₹17,00,000. Plus the one-time admission fee and deposit.", feeSourceUrl: "https://www.mumbai.york.ac.uk/programmes/management/" },
    ],
    eligibility: [
      "Bachelor's: 70% overall in Class XII (CBSE, ISC or state board); Computer Science programmes need 75% in Maths, and Business and Management needs 50% in Class X Maths. A-levels ABB or IB 32 are also accepted.",
      "English: 75% in Class XII English (any Indian board) or IELTS 6.5 with 6.0 in each part.",
      "Master's: a bachelor's degree with more than 60%. MSc Finance needs a quantitative subject; MSc AI needs a BE, BTech, BSc or BCA in a relevant field.",
    ],
    admissionProcess: [
      "Apply online on the York Mumbai application portal (₹1,500 application fee).",
      "Shortlisted applicants have an interview with the admissions panel; outstanding undergraduates may get an offer without one, and strong CAT, XAT, MAT, NMAT, GMAT or CMAT scores can replace the master's interview.",
      "Accept the provisional offer. No CUET or SAT is required.",
    ],
    scholarships:
      "York Academic Excellence Scholarship (2027-28): up to 25% of tuition a year for bachelor's and master's students, based on marks, profile and interview, renewed with 70% each year. A merit-cum-need award may be available for family incomes below ₹12 lakh.",
    highlights: [
      "The University of York's first overseas campus, in Powai.",
      "Opened with its first students in September 2026.",
      "York advertises one degree across three campuses: Mumbai, York and Greece, with options to study abroad.",
      "30 seats per programme in Year 1 (20 for Business of the Creative Industries), per the UGC prospectus.",
    ],
    sources: [
      { label: "York Mumbai admissions", url: "https://www.mumbai.york.ac.uk/admissions/" },
      { label: "York Mumbai programmes and fees", url: "https://www.mumbai.york.ac.uk/programmes/" },
      { label: "Scholarships", url: "https://www.mumbai.york.ac.uk/admissions/scholarships/" },
      { label: "UGC prospectus, University of York Mumbai (PDF)", url: "https://www.mumbai.york.ac.uk/wp-content/uploads/2026/08/UGC_Prospectus_University-of-York-Mumbai.pdf" },
      { label: "York news: official approval (9 Jun 2026)", url: "https://www.york.ac.uk/news-and-events/news/2026/campus/york-mumbai-official-approval/" },
      { label: "York news: Mumbai campus opens (16 Sep 2026)", url: "https://www.york.ac.uk/news-and-events/news/2026/campus/york-mumbai-opens-inaugural-year/" },
      { label: "PIB: Letters of Approval to Bristol, York and UNSW (9 Jun 2026)", url: "https://www.pib.gov.in/PressReleasePage.aspx?PRID=2270836" },
    ],
    checked: "2026-12-09",
  },
  {
    slug: "university-of-liverpool-bengaluru",
    name: "University of Liverpool Bengaluru",
    shortName: "University of Liverpool, Bengaluru",
    parentUniversity: "University of Liverpool, UK",
    country: "UK",
    city: "Bengaluru",
    state: "Karnataka",
    address: "Alembic City, Whitefield, Bengaluru, Karnataka 560067",
    status: "Admitting for 2027-28",
    firstIntake: "Opened in August 2026; Round 2 applications for 2027 close 21 December 2026",
    approval: "UGC Letter of Intent 26 May 2025 and Letter of Approval 4 June 2026 (Ministry of Education press release)",
    degreeNote: "A University of Liverpool degree (Prospectus 2027); professional accreditations such as BCS apply to the UK campus only",
    website: "https://www.bengaluru.liverpool.ac.uk/",
    admissionsUrl: "https://www.bengaluru.liverpool.ac.uk/admissions/",
    logo: "/campus-logos/university-of-liverpool-crest.svg",
    logoSquare: true,
    programmes: [
      { name: "Computer Science BSc (Hons)", level: "UG", durationYears: 3, feePerYear: 1150000, feeNote: "2027-28, domestic students; international ₹13,00,000. Covers teaching, assessment, libraries, IT and support. Plus a ₹50,000 admission fee and a ₹50,000 security deposit (both refundable).", feeSourceUrl: "https://www.bengaluru.liverpool.ac.uk/programmes/computer-science-bsc/" },
      { name: "Computer Science with Software Development BSc (Hons)", level: "UG", durationYears: 3, feePerYear: 1150000, feeNote: "2027-28, domestic students; international ₹13,00,000.", feeSourceUrl: LIVERPOOL_PROSPECTUS },
      { name: "Business Management BA (Hons)", level: "UG", durationYears: 3, feePerYear: 1150000, feeNote: "2027-28, domestic students; international ₹13,00,000.", feeSourceUrl: LIVERPOOL_PROSPECTUS },
      { name: "Accounting and Finance BSc (Hons)", level: "UG", durationYears: 3, feePerYear: 1150000, feeNote: "2027-28, domestic students; international ₹13,00,000.", feeSourceUrl: LIVERPOOL_PROSPECTUS },
      { name: "Biomedical Sciences BSc (Hons)", level: "UG", durationYears: 3, feePerYear: 1150000, feeNote: "2027-28, domestic students; international ₹13,00,000.", feeSourceUrl: LIVERPOOL_PROSPECTUS },
      { name: "Game Design BSc (Hons)", level: "UG", durationYears: 3, feePerYear: 1150000, feeNote: "2027-28, domestic students; international ₹13,00,000.", feeSourceUrl: LIVERPOOL_PROSPECTUS },
      { name: "Computer Science MSc", level: "PG", durationYears: 1, feePerYear: 1500000, feeNote: "2027-28, domestic students (12 months); international ₹17,00,000. Plus the one-time admission fee and deposit.", feeSourceUrl: "https://www.bengaluru.liverpool.ac.uk/programmes/computer-science-msc/" },
      { name: "Accounting and Finance MSc", level: "PG", durationYears: 1, feePerYear: 1500000, feeNote: "2027-28, domestic students; international ₹17,00,000. Plus the one-time admission fee and deposit.", feeSourceUrl: LIVERPOOL_PROSPECTUS },
    ],
    eligibility: [
      "Bachelor's: at least 75% average across four core subjects in Class XII (CBSE, ISC or state board), or A-levels ABB, or IB 32. Computer Science needs the science stream and 75% in Class X Maths; Accounting and Finance needs 60% in Class X Maths.",
      "English: 70% in Class XII English. Predicted scores are accepted for conditional offers.",
      "Master's: a recognised bachelor's degree with at least 55% in a relevant subject; a statement of purpose is required.",
    ],
    admissionProcess: [
      "Choose a programme and apply online with transcripts, certificates and a statement of purpose (₹1,500 fee).",
      "The admissions committee reviews the whole application; virtual interviews are held where needed. There is no separate entrance test.",
      "After the offer, pay 20% of tuition on acceptance, 30% before Semester 1 and 50% before Semester 2.",
    ],
    scholarships:
      "Academic, need-based, sports, extracurricular, work-experience (master's) and discretionary scholarships for 2027-28, up to ₹5 lakh a year in total, usually set against tuition.",
    highlights: [
      "Campus in Alembic City, Whitefield, in Bengaluru's IT corridor.",
      "Game Design is offered alongside Computer Science, Business, Accounting and Finance, and Biomedical Sciences.",
      "Short-term study at the Liverpool campus and summer internships abroad are offered (Prospectus 2027).",
    ],
    sources: [
      { label: "Liverpool Bengaluru", url: "https://www.bengaluru.liverpool.ac.uk/" },
      { label: "Admissions", url: "https://www.bengaluru.liverpool.ac.uk/admissions/" },
      { label: "Scholarships", url: "https://www.bengaluru.liverpool.ac.uk/admissions/scholarships/" },
      { label: "Student Prospectus 2027 (PDF)", url: LIVERPOOL_PROSPECTUS },
      { label: "Liverpool news: Government of India approval (5 Jun 2026)", url: "https://news.liverpool.ac.uk/2026/06/05/bengaluru-campus-receives-approval-from-government-of-india-at-event-attended-by-uk-foreign-secretary/" },
      { label: "PIB: Liverpool receives Letter of Approval (4 Jun 2026)", url: "https://www.pib.gov.in/PressReleasePage.aspx?PRID=2269054" },
    ],
    checked: "2026-12-09",
  },
  {
    slug: "victoria-university-delhi-ncr",
    name: "Victoria University Delhi NCR",
    shortName: "Victoria University, Delhi NCR",
    parentUniversity: "Victoria University, Melbourne, Australia",
    country: "Australia",
    city: "Gurugram",
    state: "Haryana",
    address: "Building 3, Towers A and B, Candor TechSpace, Sector 21, Dundahera, Gurugram, Haryana 122016",
    status: "Admitting for July 2027",
    firstIntake: "First students joined in August 2026; Round 2 applications for 2027 close 21 December 2026",
    approval: "UGC Letter of Intent 30 July 2025; Letter of Approval welcomed in the India–Australia summit joint statement of 9 July 2026",
    degreeNote: "Awarded by Victoria University, with the same curriculum and learning outcomes (university website)",
    website: "https://www.delhi.vu.edu.au/",
    admissionsUrl: "https://www.delhi.vu.edu.au/admissions/",
    logo: "/campus-logos/victoria-university.png",
    programmes: [
      { name: "Bachelor of Business", level: "UG", durationYears: 3, feePerYear: 1100000, feeNote: "July 2027 intake, domestic students; international ₹13,20,000. Plus a ₹50,000 admission fee and a ₹50,000 security deposit (both refundable).", feeSourceUrl: "https://www.delhi.vu.edu.au/programmes/bachelor-of-business/" },
      { name: "Bachelor of Data Science", level: "UG", durationYears: 3, feePerYear: 1100000, feeNote: "July 2027 intake, domestic students; international ₹13,20,000.", feeSourceUrl: "https://www.delhi.vu.edu.au/programmes/bachelor-of-data-science/" },
      { name: "Bachelor of Cyber Security", level: "UG", durationYears: 3, feePerYear: 1100000, feeNote: "July 2027 intake, domestic students; international ₹13,20,000.", feeSourceUrl: "https://www.delhi.vu.edu.au/programmes/bachelor-of-cyber-security/" },
      { name: "Bachelor of Information Technology", level: "UG", durationYears: 3, feePerYear: 1100000, feeNote: "July 2027 intake, domestic students; international ₹13,20,000.", feeSourceUrl: "https://www.delhi.vu.edu.au/programmes/bachelor-of-information-technology/" },
      { name: "Master of Business Administration (Global)", level: "PG", durationYears: 2, feePerYear: 1350000, feeNote: "July 2027 intake, domestic students; international ₹16,50,000.", feeSourceUrl: "https://www.delhi.vu.edu.au/programmes/master-of-business-administration-global/" },
      { name: "Master of Applied Information Technology", level: "PG", durationYears: 2, feePerYear: 1350000, feeNote: "2027 intake, domestic students; international ₹16,50,000.", feeSourceUrl: "https://www.delhi.vu.edu.au/programmes/master-of-applied-information-technology/" },
    ],
    eligibility: [
      "Bachelor's: Class XII with at least 65% (CBSE/ICSE) or 70% (state boards) in the best four subjects, or IB Diploma 24, or A-levels. NIOS and open-school boards are not accepted.",
      "English for bachelor's: 70 marks in Class XII English, or IELTS Academic 6.0 (no band below 6), TOEFL iBT 67 or PTE 52.",
      "Master's: an Indian bachelor's degree with at least 55%; English through an English-medium degree, IELTS 6.5, TOEFL iBT 79 or PTE 60.",
    ],
    admissionProcess: [
      "Apply online from the programme page with transcripts, a passport copy and a statement of purpose.",
      "Applications are assessed as a whole; most programmes have no entrance exam, though some may ask for a portfolio or interview.",
    ],
    scholarships:
      "VU Block Model India Scholarship (up to ₹3 lakh a year, merit, automatic), a first-year Merit Scholarship (up to ₹2 lakh for 80%+ in bachelor's or 75%+ in master's) and the VU India Access Scholarship (up to ₹3 lakh a year by family income).",
    highlights: [
      "The ‘Delhi NCR’ campus is in Gurugram, Haryana (Candor TechSpace, Sector 21).",
      "Teaches the VU Block Model: one subject at a time, in four-week blocks.",
      "Students can spend up to two blocks at VU Melbourne while paying India-campus fees.",
    ],
    sources: [
      { label: "VU Delhi NCR", url: "https://www.delhi.vu.edu.au/" },
      { label: "Admissions", url: "https://www.delhi.vu.edu.au/admissions/" },
      { label: "Scholarships", url: "https://www.delhi.vu.edu.au/admissions/scholarships/" },
      { label: "Block Model and degree", url: "https://www.delhi.vu.edu.au/block-model/" },
      { label: "VU news: approval for India campus (9 Jul 2026)", url: "https://www.vu.edu.au/about-vu/news-events/news/victoria-university-gains-approval-for-india-campus" },
      { label: "VU news: first students at Delhi NCR (26 Aug 2026)", url: "https://www.vu.edu.au/about-vu/news-events/news/victoria-university-india-welcomes-inaugural-ug-cohort-at-the-delhi-ncr-campus" },
      { label: "PIB: India–Australia Annual Summit joint statement (9 Jul 2026)", url: "https://www.pib.gov.in/PressReleasePage.aspx?PRID=2282687" },
    ],
    checked: "2026-12-09",
  },
  {
    slug: "illinois-tech-mumbai",
    name: "Illinois Tech Mumbai",
    shortName: "Illinois Tech Mumbai",
    parentUniversity: "Illinois Institute of Technology, USA",
    country: "USA",
    city: "Mumbai",
    state: "Maharashtra",
    address: "06GBD Godrej Business District, Vikhroli West, Mumbai, Maharashtra 400079",
    status: "Admitting for Fall 2027",
    firstIntake: "First term began 7 September 2026; applications open for Fall 2027",
    approval: "UGC Letter of Approval, announced by the university on 14 July 2026",
    degreeNote: "Degree from Illinois Institute of Technology (Chicago)",
    website: "https://www.iit.edu/mumbai",
    admissionsUrl: "https://www.iit.edu/mumbai/admissions/apply",
    logo: "/campus-logos/illinois-tech.svg",
    programmes: [
      { name: "B.S. Computer Science", level: "UG", durationYears: 4, feePerYear: 1400000, feeNote: ILLINOIS_FEE_NOTE, feeSourceUrl: ILLINOIS_FEES },
      { name: "B.S. Computer Science (focus: Artificial Intelligence)", level: "UG", durationYears: 4, feePerYear: 1400000, feeNote: ILLINOIS_FEE_NOTE, feeSourceUrl: ILLINOIS_FEES },
      { name: "B.S. Artificial Intelligence", level: "UG", durationYears: 4, feePerYear: 1400000, feeNote: ILLINOIS_FEE_NOTE, feeSourceUrl: ILLINOIS_FEES },
      { name: "B.S. Business Administration", level: "UG", durationYears: 4, feePerYear: 1200000, feeNote: `Focus areas: Finance and FinTech, Marketing Analytics, or Artificial Intelligence. ${ILLINOIS_FEE_NOTE}`, feeSourceUrl: ILLINOIS_FEES },
      { name: "B.S. Business and Information Technology", level: "UG", durationYears: 4, feePerYear: 1200000, feeNote: `Focus area: AI and Business Analytics. ${ILLINOIS_FEE_NOTE}`, feeSourceUrl: ILLINOIS_FEES },
      { name: "M.S. Computer Science (focus: Artificial Intelligence)", level: "PG", durationYears: 2, feePerYear: 1000000, feeNote: ILLINOIS_FEE_NOTE, feeSourceUrl: ILLINOIS_FEES },
      { name: "M.A.S. Artificial Intelligence", level: "PG", durationYears: 2, feePerYear: 1000000, feeNote: `Full-time or Flex track. ${ILLINOIS_FEE_NOTE}`, feeSourceUrl: ILLINOIS_FEES },
      { name: "M.A.S. Data Science", level: "PG", durationYears: 2, feePerYear: 1000000, feeNote: ILLINOIS_FEE_NOTE, feeSourceUrl: ILLINOIS_FEES },
      { name: "M.B.A.", level: "PG", durationYears: 2, feePerYear: 1200000, feeNote: `Focus areas: Finance and FinTech, Marketing Analytics, or Artificial Intelligence. No GMAT or GRE needed. ${ILLINOIS_FEE_NOTE}`, feeSourceUrl: ILLINOIS_FEES },
    ],
    eligibility: [
      "Undergraduate: holistic review of school performance, essays and choice of major. Recommended GPA 3.5–4.0+ for the STEM track (four years of maths and science) and 3.4–4.0+ for the Innovation and Society track; commerce students are eligible if they meet the subject prerequisites.",
      "English: TOEFL iBT 80, IELTS 6.5 or Duolingo 115, waived for students with 60% or more in Class XII English (other waivers apply).",
      "M.S. Computer Science: a four-year degree in computer science or a related subject with a GPA of 3.0/4.0.",
      "M.A.S. AI, M.A.S. Data Science and MBA: three-year Indian degrees from NAAC ‘A’ institutions are accepted; otherwise a four-year degree with a GPA of 3.0/4.0.",
    ],
    admissionProcess: [
      "Apply online through the Illinois Tech portal (the ₹5,000 application fee is waived).",
      "Send official transcripts and any optional material: SAT/ACT and up to three recommendations for undergraduates; CV, statement of purpose and one recommendation for master's (GRE optional, no GMAT/GRE for the MBA).",
      "Interview with the admission team. Admission is rolling, and decisions usually come within a week.",
      "Scholarship priority round deadline: 21 December 2026.",
    ],
    scholarships:
      "Up to 30% of tuition over a four-year bachelor's and up to 20% over a two-year master's (merit, need-based and special-achievement), decided at admission with no separate application, from AY 2027-28.",
    highlights: [
      "Illinois Tech says it is the first US university approved by UGC to set up a degree-granting campus in India.",
      "About 90,000 sq ft campus in Godrej Business District, Vikhroli.",
      "Mobility to Chicago: 2+2 or 3+1 bachelor's routes and a 1+1 master's route, paying the tuition of the campus you study at.",
      "SAT, ACT and GRE are optional.",
    ],
    sources: [
      { label: "Illinois Tech Mumbai: About", url: "https://www.iit.edu/mumbai/about" },
      { label: "Tuition and aid", url: ILLINOIS_FEES },
      { label: "Undergraduate admission requirements", url: "https://www.iit.edu/mumbai/admissions/undergraduate-admissions-and-degree-requirements" },
      { label: "Graduate admission requirements", url: "https://www.iit.edu/mumbai/admissions/graduate-admissions-and-degree-requirements" },
      { label: "Academic calendar 2026-27", url: "https://www.iit.edu/mumbai/academics/academic-calendar-illinois-tech-mumbai" },
      { label: "Prospectus 2027 (PDF)", url: "https://webmaster.iit.edu/files/mumbai/pdfs/illinois-tech-mumbai-brochure.pdf" },
      { label: "UGC Letter of Approval (Illinois Tech news, 14 Jul 2026)", url: "https://www.iit.edu/news/illinois-tech-mumbai-receives-ugc-letter-approval-becoming-first-us-university-offer-us-degrees" },
    ],
    checked: "2026-12-09",
  },
  {
    slug: "university-of-bristol-mumbai",
    name: "University of Bristol Mumbai Enterprise Campus",
    shortName: "University of Bristol, Mumbai",
    parentUniversity: "University of Bristol, UK",
    country: "UK",
    city: "Mumbai",
    state: "Maharashtra",
    address: "18th Floor, Cignus Powai, Mumbai, Maharashtra 400087",
    status: "Admitting for 2027 entry",
    firstIntake: "Opened September 2026; Round 2 applications for 2027 close 23 December 2026",
    approval: "UGC Letter of Approval, announced by the university on 9 June 2026",
    degreeNote: "The same University of Bristol degree as the UK campus (university guidance)",
    website: "https://www.mumbai.bristol.ac.uk/",
    admissionsUrl: "https://www.mumbai.bristol.ac.uk/admissions/",
    logo: "/campus-logos/university-of-bristol.svg",
    programmes: [
      { name: "BSc Data Science", level: "UG", durationYears: 3, feePerYear: 1100000, feeNote: "2027 entry, Indian (home) students; international ₹13,00,000. Covers teaching, resources, exams and graduation. Plus a ₹50,000 admission fee and a ₹50,000 refundable deposit; accommodation extra.", feeSourceUrl: "https://www.mumbai.bristol.ac.uk/programmes/bsc-data-science/" },
      { name: "MSc Finance and Investment", level: "PG", durationYears: 1, feePerYear: 1800000, feeNote: "2027 entry, Indian (home) students; international ₹20,00,000. Plus the one-time admission fee and deposit.", feeSourceUrl: "https://www.mumbai.bristol.ac.uk/programmes/msc-finance-and-investment/" },
      { name: "MSc Financial Technology with Data Science", level: "PG", durationYears: 1, feePerYear: 1800000, feeNote: "2027 entry, Indian (home) students; international ₹20,00,000. Plus the one-time admission fee and deposit.", feeSourceUrl: "https://www.mumbai.bristol.ac.uk/programmes/msc-financial-technology-with-data-science/" },
      { name: "MA Immersive Arts", level: "PG", durationYears: 1, feePerYear: 1400000, feeNote: "2027 entry, Indian (home) students; international ₹16,00,000. Plus the one-time admission fee and deposit.", feeSourceUrl: "https://www.mumbai.bristol.ac.uk/programmes/ma-immersive-arts/" },
    ],
    eligibility: [
      "BSc Data Science: 90% average in the best four subjects (CBSE, ISC or state board), with 90% in Mathematics and 85% in Further Maths or a related subject; A-levels A*AA (A* in Maths); IB 38.",
      "English for the BSc: 70% in Class XII English (CBSE/CISCE) or 85% (listed state boards), or IELTS 6.5 with no band below 6.0.",
      "Master's: an Indian bachelor's degree averaging 60–70% depending on the institution (UK 2:1 equivalent); a quantitative subject for MSc Finance and Investment, a numerate science for MSc FinTech with Data Science, any discipline for MA Immersive Arts.",
    ],
    admissionProcess: [
      "Apply online on the university's Mumbai application portal (₹1,500 application fee, waived until 23 December 2026).",
      "Upload Class XII marksheets, proof of English, a personal statement and an academic reference; some programmes add an interview or assessment.",
      "After the final offer, pay 20% of the annual tuition within 7 days, then the balance in two instalments before each semester.",
    ],
    scholarships:
      "Future Leaders Scholarship (master's, with 2–4 years' work experience), Think Big India Scholarships (bachelor's and master's), and the Chief Minister of Maharashtra's Scholarship (bachelor's, Maharashtra state-board students, 100% tuition waiver, up to 10 a year). Application details are still to be published.",
    highlights: [
      "The University of Bristol's first international campus, opened in September 2026 at Cignus Powai, opposite IIT Bombay.",
      "Selected undergraduates can study a semester in Bristol at Mumbai fees, or the final year in Bristol at UK international fees less 20%.",
      "Strategic partnership with IIT Bombay.",
    ],
    sources: [
      { label: "Mumbai Enterprise Campus", url: "https://www.mumbai.bristol.ac.uk/" },
      { label: "Fees", url: "https://www.mumbai.bristol.ac.uk/admissions/fees/" },
      { label: "Admissions", url: "https://www.mumbai.bristol.ac.uk/admissions/" },
      { label: "Scholarships", url: "https://www.mumbai.bristol.ac.uk/admissions/scholarships/" },
      { label: "Global mobility", url: "https://www.mumbai.bristol.ac.uk/student-services/global-mobility/" },
      { label: "Same degree: guidance for Mumbai programmes", url: "https://www.bristol.ac.uk/academic-quality/approve/mec-progs-units/" },
      { label: "UGC Letter of Approval (Bristol news, 9 Jun 2026)", url: "https://www.bristol.ac.uk/news/2026/june/mec-receives-letter-of-approval.html" },
      { label: "Campus opening (Bristol news, 10 Sep 2026)", url: "https://www.bristol.ac.uk/news/2026/september/mec-opens.html" },
    ],
    checked: "2026-12-09",
  },
  {
    slug: "university-of-aberdeen-mumbai",
    name: "University of Aberdeen Mumbai",
    shortName: "University of Aberdeen, Mumbai",
    parentUniversity: "University of Aberdeen, UK",
    country: "UK",
    city: "Mumbai",
    state: "Maharashtra",
    address: "Chromium, Jogeshwari–Vikhroli Link Road, Powai, Mumbai, Maharashtra 400072",
    status: "Admitting for September 2027",
    firstIntake: "September intake; Round 2 applications for 2027 close 23 December 2026",
    approval: "UGC Letter of Approval, announced by the university on 28 July 2026",
    degreeNote: "Identical UK degree awarded by the University of Aberdeen (programme pages)",
    website: "https://www.abdn.ac.uk/mumbai/",
    admissionsUrl: "https://www.abdn.ac.uk/mumbai/admissions/",
    logo: "/campus-logos/university-of-aberdeen-white.png",
    logoOnDark: true,
    programmes: [
      { name: "MA (Hons) Business Management", level: "UG", durationYears: 4, feePerYear: 1000000, feeNote: "2027 intake, domestic students; international ₹11 lakh. Also a 3-year advanced-entry route. Accommodation not included.", feeSourceUrl: "https://www.abdn.ac.uk/mumbai/programmes/ug/ma-business-management/" },
      { name: "BSc (Hons) Computing Science", level: "UG", durationYears: 4, feePerYear: 1000000, feeNote: "2027 intake, domestic students; international ₹11 lakh. Also a 3-year advanced-entry route.", feeSourceUrl: "https://www.abdn.ac.uk/mumbai/programmes/ug/bsc-computing-science/" },
      { name: "BSc (Hons) Data Science", level: "UG", durationYears: 4, feePerYear: 1000000, feeNote: "2027 intake, domestic students; international ₹11 lakh. Also a 3-year advanced-entry route.", feeSourceUrl: "https://www.abdn.ac.uk/mumbai/programmes/ug/bsc-data-science/" },
      { name: "MSc Artificial Intelligence", level: "PG", durationYears: 1, feePerYear: 1200000, feeNote: "2027 intake, domestic students; international ₹13.2 lakh.", feeSourceUrl: "https://www.abdn.ac.uk/mumbai/programmes/pg/msc-artificial-intelligence/" },
      { name: "MBA", level: "PG", durationYears: 1, feePerYear: 1500000, feeNote: "2027 intake, domestic students; international ₹16.5 lakh.", feeSourceUrl: "https://www.abdn.ac.uk/mumbai/programmes/pg/mba/" },
    ],
    eligibility: [
      "Four-year degrees: Class XII with at least 65% overall and 70% in English; Computing Science and Data Science also need 65% in Maths or two sciences. A-levels BBC; IB 30.",
      "Three-year advanced entry: 75% overall, 80% in English and 75% in a relevant subject. A-levels BBB; IB 32.",
      "MSc Artificial Intelligence: a bachelor's degree with at least 55–65% depending on the institution, plus Python, problem solving and data structures.",
      "MBA: a bachelor's degree in any subject with at least 40%, and at least two years' work experience after the degree.",
    ],
    admissionProcess: [
      "Apply online on the university's Mumbai application portal: create a profile, upload documents and pay the ₹1,500 fee (waived until 23 December 2026).",
      "The admissions team reviews the application and holds an interview. No entrance test is required.",
      "A decision and offer letter usually follow within four weeks; accept the offer and pay the deposit.",
    ],
    scholarships:
      "For the 2027-28 intake, with no separate application: undergraduate merit awards of ₹1.5–2.5 lakh a year by Class XII score (70% and above), a Cambridge A Level scholarship of up to 10% of tuition, a need-based scholarship, ₹3 lakh for the MBA and ₹2 lakh for the MSc AI.",
    highlights: [
      "The first Scottish university licensed by UGC to operate in India.",
      "Same curriculum and academic standards as the Aberdeen campus in Scotland.",
      "Selected undergraduates can spend a semester of Year 2 in Aberdeen with no extra tuition.",
      "Run as a joint venture with EruLearning Solutions (Eruditus group), signed in January 2026.",
    ],
    sources: [
      { label: "University of Aberdeen Mumbai", url: "https://www.abdn.ac.uk/mumbai/" },
      { label: "About", url: "https://www.abdn.ac.uk/mumbai/about/" },
      { label: "Admissions", url: "https://www.abdn.ac.uk/mumbai/admissions/" },
      { label: "Scholarships", url: "https://www.abdn.ac.uk/mumbai/admissions/aberdeen-mumbai-scholarships/" },
      { label: "Global Mobility Programme", url: "https://www.abdn.ac.uk/mumbai/admissions/global-mobility-programme/" },
      { label: "UGC Letter of Approval (Aberdeen news, 28 Jul 2026)", url: "https://www.abdn.ac.uk/news/25937/" },
    ],
    checked: "2026-12-09",
  },
];
