/**
 * Generated from the MBA snapshot by src/test/mbaCollegeCards.test.ts
 * (UPDATE_COLLEGE_CARDS=1 npx vitest run src/test/mbaCollegeCards.test.ts). Do not edit by hand.
 * A small summary of every MBA college page for the home page, which must not load the snapshot.
 */

export interface MbaCollegeCard {
  name: string;
  shortName: string;
  city: string | null;
  state: string | null;
  website: string | null;
  /** "MBA", "PGDM", "PGPM", "MBA / PGP", "MMS" or "PG Diploma". */
  degree: string;
  /** Flagship programme's total fee (INR), from the college's own documents. */
  fee: number | null;
  exams: string[];
  /** Application deadline (YYYY-MM-DD or YYYY-MM), from the admission page. */
  deadline: string | null;
}

export const MBA_COLLEGE_CARDS: Record<string, MbaCollegeCard> = {
  "akemi-business-school-pune": {
    "name": "Akemi Business School, Pune",
    "shortName": "Akemi Business School",
    "city": "Pune",
    "state": "Maharashtra",
    "website": "https://akemi.edu.in/businessschool/",
    "degree": "MBA",
    "fee": 300000,
    "exams": [
      "MAH-MBA/MMS CET",
      "CAT",
      "CMAT",
      "GMAT",
      "MAT"
    ],
    "deadline": null
  },
  "amsom-ahmedabad-university": {
    "name": "Amrut Mody School of Management, Ahmedabad University",
    "shortName": "AMSOM (Ahmedabad University)",
    "city": "Ahmedabad",
    "state": "Gujarat",
    "website": "https://ahduni.edu.in/academics/schools-centres/amrut-mody-school-of-management/",
    "degree": "MBA",
    "fee": 1400000,
    "exams": [
      "CAT",
      "XAT",
      "NMAT",
      "GMAT"
    ],
    "deadline": "2026-12-28"
  },
  "asbm-alard-pune": {
    "name": "ALARD School of Business Management (ASBM), ALARD University, Pune",
    "shortName": "ASBM, ALARD University",
    "city": "Pune",
    "state": "Maharashtra",
    "website": "https://alarduniversity.edu.in/alard-school-of-business-management/",
    "degree": "MBA",
    "fee": 810000,
    "exams": [],
    "deadline": null
  },
  "bk-school-ahmedabad": {
    "name": "B.K. School of Professional and Management Studies, Gujarat University",
    "shortName": "B.K. School (BKSPMS)",
    "city": "Ahmedabad",
    "state": "Gujarat",
    "website": "https://bkschool.org.in/",
    "degree": "MBA",
    "fee": 13000,
    "exams": [
      "CMAT"
    ],
    "deadline": null
  },
  "bvdu-imed-pune": {
    "name": "Bharati Vidyapeeth (Deemed to be University) Institute of Management and Entrepreneurship Development (IMED), Pune",
    "shortName": "BVDU IMED Pune",
    "city": "Pune",
    "state": "Maharashtra",
    "website": "https://www.bvuniversity.edu.in/imed/",
    "degree": "MBA",
    "fee": null,
    "exams": [],
    "deadline": "2027-04-12"
  },
  "calcutta-business-school": {
    "name": "Calcutta Business School",
    "shortName": "CBS Kolkata",
    "city": "Kolkata",
    "state": "West Bengal",
    "website": "https://www.calcuttabusinessschool.org/",
    "degree": "PGDM",
    "fee": 770000,
    "exams": [
      "CAT",
      "XAT",
      "MAT",
      "CMAT",
      "GMAT"
    ],
    "deadline": null
  },
  "dms-iit-delhi": {
    "name": "Department of Management Studies, IIT Delhi",
    "shortName": "DMS IIT Delhi",
    "city": "New Delhi",
    "state": "Delhi",
    "website": "https://dms.iitd.ac.in/",
    "degree": "MBA",
    "fee": 1200000,
    "exams": [
      "CAT"
    ],
    "deadline": "2027-01-25"
  },
  "dpu-gbsrc-pune": {
    "name": "Global Business School & Research Centre (GBSRC), Dr. D. Y. Patil Vidyapeeth, Pune",
    "shortName": "DPU GBSRC",
    "city": "Pune",
    "state": "Maharashtra",
    "website": "https://gbsrc.dpu.edu.in/",
    "degree": "MBA",
    "fee": 1050000,
    "exams": [
      "CAT",
      "CMAT",
      "MAT",
      "XAT",
      "MAH-MBA/MMS CET"
    ],
    "deadline": "2027-02-28"
  },
  "edii-gandhinagar": {
    "name": "Entrepreneurship Development Institute of India",
    "shortName": "EDII",
    "city": "Gandhinagar",
    "state": "Gujarat",
    "website": "https://ediindia.ac.in/",
    "degree": "PGDM",
    "fee": 1395000,
    "exams": [
      "CAT",
      "MAT",
      "XAT",
      "CMAT",
      "GMAT"
    ],
    "deadline": null
  },
  "fms-delhi": {
    "name": "Faculty of Management Studies, University of Delhi",
    "shortName": "FMS Delhi",
    "city": "New Delhi",
    "state": "Delhi",
    "website": "https://www.fms.edu",
    "degree": "MBA",
    "fee": 260300,
    "exams": [
      "CAT"
    ],
    "deadline": "2026-11-25"
  },
  "globsyn-kolkata": {
    "name": "Globsyn Business School",
    "shortName": "Globsyn (GBS) Kolkata",
    "city": "Kolkata",
    "state": "West Bengal",
    "website": "https://www.globsyn.edu.in/",
    "degree": "PGDM",
    "fee": 895000,
    "exams": [
      "CAT",
      "XAT",
      "MAT",
      "CMAT"
    ],
    "deadline": null
  },
  "great-lakes-chennai": {
    "name": "Great Lakes Institute of Management, Chennai",
    "shortName": "Great Lakes Chennai",
    "city": "Chennai",
    "state": "Tamil Nadu",
    "website": "https://www.greatlakes.edu.in/chennai/",
    "degree": "PGDM",
    "fee": 2250000,
    "exams": [
      "CAT",
      "XAT",
      "GMAT"
    ],
    "deadline": "2026-11-26"
  },
  "ibs-hyderabad": {
    "name": "ICFAI Business School, Hyderabad (IFHE)",
    "shortName": "IBS Hyderabad",
    "city": "Hyderabad",
    "state": "Telangana",
    "website": "https://www.ifheindia.org/icfai-business-school-hyderabad",
    "degree": "MBA",
    "fee": 1701000,
    "exams": [
      "CAT",
      "XAT",
      "NMAT",
      "GMAT"
    ],
    "deadline": "2026-12-22"
  },
  "ibs-mumbai": {
    "name": "ICFAI Business School (IBS), Mumbai",
    "shortName": "IBS Mumbai",
    "city": "Mumbai",
    "state": "Maharashtra",
    "website": "https://ibsindia.org/ibs-mumbai/",
    "degree": "PGPM",
    "fee": 909000,
    "exams": [
      "CAT",
      "NMAT",
      "GMAT",
      "XAT"
    ],
    "deadline": "2026-12-22"
  },
  "ibs-pune": {
    "name": "ICFAI Business School (IBS), Pune",
    "shortName": "IBS Pune",
    "city": "Pune",
    "state": "Maharashtra",
    "website": "https://ibsindia.org/ibs-pune/",
    "degree": "PGPM",
    "fee": 909000,
    "exams": [
      "CAT",
      "NMAT",
      "GMAT",
      "XAT"
    ],
    "deadline": "2026-12-22"
  },
  "iiebm-pune": {
    "name": "IIEBM, Indus Business School, Pune",
    "shortName": "IIEBM Pune",
    "city": "Pune",
    "state": "Maharashtra",
    "website": "https://iiebm.com/",
    "degree": "PGDM",
    "fee": 1190000,
    "exams": [
      "CAT",
      "XAT",
      "MAT",
      "CMAT",
      "MAH-MBA/MMS CET",
      "GMAT"
    ],
    "deadline": "2027-01-30"
  },
  "iiest-shibpur-soms": {
    "name": "School of Management Sciences, Indian Institute of Engineering Science and Technology, Shibpur",
    "shortName": "IIEST Shibpur SOMS",
    "city": "Howrah",
    "state": "West Bengal",
    "website": "https://www.iiests.ac.in/",
    "degree": "MBA",
    "fee": 477700,
    "exams": [
      "MAT",
      "CMAT",
      "CAT",
      "XAT",
      "GMAT"
    ],
    "deadline": "2026-03-30"
  },
  "iift-delhi": {
    "name": "Indian Institute of Foreign Trade, New Delhi",
    "shortName": "IIFT Delhi",
    "city": "New Delhi",
    "state": "Delhi",
    "website": "https://www.iift.ac.in",
    "degree": "MBA",
    "fee": 1973000,
    "exams": [
      "CAT"
    ],
    "deadline": "2026-11-25"
  },
  "iim-ahmedabad": {
    "name": "Indian Institute of Management Ahmedabad",
    "shortName": "IIM Ahmedabad",
    "city": "Ahmedabad",
    "state": "Gujarat",
    "website": "https://www.iima.ac.in",
    "degree": "PGPM",
    "fee": 2750000,
    "exams": [
      "CAT"
    ],
    "deadline": null
  },
  "iim-amritsar": {
    "name": "Indian Institute of Management Amritsar",
    "shortName": "IIM Amritsar",
    "city": "Amritsar",
    "state": "Punjab",
    "website": "https://iimamritsar.ac.in",
    "degree": "MBA",
    "fee": 1950000,
    "exams": [
      "CAT"
    ],
    "deadline": null
  },
  "iim-bangalore": {
    "name": "Indian Institute of Management Bangalore",
    "shortName": "IIM Bangalore",
    "city": "Bengaluru",
    "state": "Karnataka",
    "website": "https://www.iimb.ac.in",
    "degree": "PGPM",
    "fee": 2600000,
    "exams": [
      "CAT"
    ],
    "deadline": null
  },
  "iim-bodh-gaya": {
    "name": "Indian Institute of Management Bodh Gaya",
    "shortName": "IIM Bodh Gaya",
    "city": "Bodh Gaya",
    "state": "Bihar",
    "website": "https://iimbg.ac.in",
    "degree": "PGPM",
    "fee": 1796000,
    "exams": [
      "CAT"
    ],
    "deadline": null
  },
  "iim-calcutta": {
    "name": "Indian Institute of Management Calcutta",
    "shortName": "IIM Calcutta",
    "city": "Kolkata",
    "state": "West Bengal",
    "website": "https://www.iimcal.ac.in",
    "degree": "MBA / PGP",
    "fee": 2700000,
    "exams": [
      "CAT"
    ],
    "deadline": null
  },
  "iim-indore": {
    "name": "Indian Institute of Management Indore",
    "shortName": "IIM Indore",
    "city": "Indore",
    "state": "Madhya Pradesh",
    "website": "https://iimidr.ac.in",
    "degree": "PGPM",
    "fee": 2400000,
    "exams": [
      "CAT"
    ],
    "deadline": null
  },
  "iim-jammu": {
    "name": "Indian Institute of Management Jammu",
    "shortName": "IIM Jammu",
    "city": "Jammu",
    "state": "Jammu and Kashmir",
    "website": "https://www.iimj.ac.in",
    "degree": "MBA",
    "fee": 2280756,
    "exams": [
      "CAT"
    ],
    "deadline": null
  },
  "iim-kashipur": {
    "name": "Indian Institute of Management Kashipur",
    "shortName": "IIM Kashipur",
    "city": "Kashipur",
    "state": "Uttarakhand",
    "website": "https://www.iimkashipur.ac.in",
    "degree": "MBA",
    "fee": 2080000,
    "exams": [
      "CAT"
    ],
    "deadline": null
  },
  "iim-kozhikode": {
    "name": "Indian Institute of Management Kozhikode",
    "shortName": "IIM Kozhikode",
    "city": "Kozhikode",
    "state": "Kerala",
    "website": "https://iimk.ac.in",
    "degree": "PGPM",
    "fee": 2350000,
    "exams": [
      "CAT"
    ],
    "deadline": null
  },
  "iim-lucknow": {
    "name": "Indian Institute of Management Lucknow",
    "shortName": "IIM Lucknow",
    "city": "Lucknow",
    "state": "Uttar Pradesh",
    "website": "https://www.iiml.ac.in",
    "degree": "PGPM",
    "fee": 2050000,
    "exams": [
      "CAT"
    ],
    "deadline": null
  },
  "iim-mumbai": {
    "name": "Indian Institute of Management Mumbai",
    "shortName": "IIM Mumbai",
    "city": "Mumbai",
    "state": "Maharashtra",
    "website": "https://iimmumbai.ac.in",
    "degree": "MBA",
    "fee": 2100000,
    "exams": [
      "CAT"
    ],
    "deadline": null
  },
  "iim-nagpur": {
    "name": "Indian Institute of Management Nagpur",
    "shortName": "IIM Nagpur",
    "city": "Nagpur",
    "state": "Maharashtra",
    "website": "https://www.iimnagpur.ac.in",
    "degree": "PGPM",
    "fee": 2100000,
    "exams": [
      "CAT"
    ],
    "deadline": null
  },
  "iim-raipur": {
    "name": "Indian Institute of Management Raipur",
    "shortName": "IIM Raipur",
    "city": "Raipur",
    "state": "Chhattisgarh",
    "website": "https://iimraipur.ac.in",
    "degree": "MBA",
    "fee": 2008000,
    "exams": [
      "CAT"
    ],
    "deadline": null
  },
  "iim-ranchi": {
    "name": "Indian Institute of Management Ranchi",
    "shortName": "IIM Ranchi",
    "city": "Ranchi",
    "state": "Jharkhand",
    "website": "https://iimranchi.ac.in",
    "degree": "PGPM",
    "fee": 1920000,
    "exams": [
      "CAT"
    ],
    "deadline": null
  },
  "iim-rohtak": {
    "name": "Indian Institute of Management Rohtak",
    "shortName": "IIM Rohtak",
    "city": "Rohtak",
    "state": "Haryana",
    "website": "https://www.iimrohtak.ac.in",
    "degree": "PGPM",
    "fee": 1790000,
    "exams": [
      "CAT"
    ],
    "deadline": null
  },
  "iim-sambalpur": {
    "name": "Indian Institute of Management Sambalpur",
    "shortName": "IIM Sambalpur",
    "city": "Sambalpur",
    "state": "Odisha",
    "website": "https://iimsambalpur.ac.in",
    "degree": "MBA",
    "fee": 1955000,
    "exams": [
      "CAT"
    ],
    "deadline": null
  },
  "iim-shillong": {
    "name": "Indian Institute of Management Shillong",
    "shortName": "IIM Shillong",
    "city": "Shillong",
    "state": "Meghalaya",
    "website": "https://www.iimshillong.ac.in",
    "degree": "MBA / PGP",
    "fee": null,
    "exams": [
      "CAT"
    ],
    "deadline": null
  },
  "iim-sirmaur": {
    "name": "Indian Institute of Management Sirmaur",
    "shortName": "IIM Sirmaur",
    "city": "Paonta Sahib (Sirmaur)",
    "state": "Himachal Pradesh",
    "website": "https://iimsirmaur.ac.in",
    "degree": "MBA",
    "fee": 2100000,
    "exams": [
      "CAT"
    ],
    "deadline": null
  },
  "iim-tiruchirappalli": {
    "name": "Indian Institute of Management Tiruchirappalli",
    "shortName": "IIM Tiruchirappalli",
    "city": "Tiruchirappalli",
    "state": "Tamil Nadu",
    "website": "https://www.iimtrichy.ac.in",
    "degree": "PGPM",
    "fee": 1950000,
    "exams": [
      "CAT"
    ],
    "deadline": null
  },
  "iim-udaipur": {
    "name": "Indian Institute of Management Udaipur",
    "shortName": "IIM Udaipur",
    "city": "Udaipur",
    "state": "Rajasthan",
    "website": "https://www.iimu.ac.in",
    "degree": "MBA",
    "fee": null,
    "exams": [
      "CAT"
    ],
    "deadline": null
  },
  "iim-visakhapatnam": {
    "name": "Indian Institute of Management Visakhapatnam",
    "shortName": "IIM Visakhapatnam",
    "city": "Visakhapatnam",
    "state": "Andhra Pradesh",
    "website": "https://www.iimv.ac.in",
    "degree": "PGPM",
    "fee": 2358590,
    "exams": [
      "CAT"
    ],
    "deadline": null
  },
  "iimhrd-pune": {
    "name": "International Institute of Management & Human Resource Development (IIMHRD) for Women, Pune",
    "shortName": "IIMHRD Pune",
    "city": "Pune",
    "state": "Maharashtra",
    "website": "https://iimhrd.edu.in/",
    "degree": "MBA",
    "fee": 216000,
    "exams": [
      "MAH-MBA/MMS CET",
      "CAT",
      "MAT",
      "CMAT",
      "XAT"
    ],
    "deadline": null
  },
  "iims-pune": {
    "name": "International Institute of Management Studies (IIMS), Pune",
    "shortName": "IIMS Pune",
    "city": "Pune",
    "state": "Maharashtra",
    "website": "https://iimspune.edu.in/",
    "degree": "PGDM",
    "fee": 972000,
    "exams": [
      "CAT",
      "XAT",
      "CMAT",
      "MAT",
      "GMAT",
      "MAH-MBA/MMS CET"
    ],
    "deadline": null
  },
  "iips-davv-indore": {
    "name": "International Institute of Professional Studies, Devi Ahilya Vishwavidyalaya, Indore",
    "shortName": "IIPS DAVV",
    "city": "Indore",
    "state": "Madhya Pradesh",
    "website": "https://iips.edu.in/",
    "degree": "MBA",
    "fee": 136400,
    "exams": [],
    "deadline": null
  },
  "iiswbm-kolkata": {
    "name": "Indian Institute of Social Welfare and Business Management",
    "shortName": "IISWBM",
    "city": "Kolkata",
    "state": "West Bengal",
    "website": "https://www.iiswbm.edu/",
    "degree": "MBA",
    "fee": 830000,
    "exams": [
      "CAT"
    ],
    "deadline": "2026-12-17"
  },
  "imi-delhi": {
    "name": "International Management Institute, New Delhi",
    "shortName": "IMI New Delhi",
    "city": "New Delhi",
    "state": "Delhi",
    "website": "https://www.imi.edu/delhi/",
    "degree": "PGDM",
    "fee": 2354000,
    "exams": [
      "CAT",
      "XAT",
      "GMAT"
    ],
    "deadline": "2026-12-19"
  },
  "imi-kolkata": {
    "name": "International Management Institute Kolkata",
    "shortName": "IMI Kolkata",
    "city": "Kolkata",
    "state": "West Bengal",
    "website": "https://imi-k.edu.in/",
    "degree": "PGDM",
    "fee": null,
    "exams": [],
    "deadline": "2026-12-19"
  },
  "ims-davv-indore": {
    "name": "Institute of Management Studies, Devi Ahilya Vishwavidyalaya, Indore",
    "shortName": "IMS DAVV",
    "city": "Indore",
    "state": "Madhya Pradesh",
    "website": "https://ims.dauniv.ac.in/",
    "degree": "MBA",
    "fee": 162008,
    "exams": [],
    "deadline": null
  },
  "imt-ghaziabad": {
    "name": "Institute of Management Technology, Ghaziabad",
    "shortName": "IMT Ghaziabad",
    "city": "Ghaziabad",
    "state": "Uttar Pradesh",
    "website": "https://www.imt.edu",
    "degree": "PGDM",
    "fee": 2300000,
    "exams": [
      "CAT",
      "XAT",
      "GMAT"
    ],
    "deadline": "2026-11-27"
  },
  "imt-hyderabad": {
    "name": "Institute of Management Technology, Hyderabad",
    "shortName": "IMT Hyderabad",
    "city": "Hyderabad",
    "state": "Telangana",
    "website": "https://www.imthyderabad.edu.in",
    "degree": "PGDM",
    "fee": 1600000,
    "exams": [
      "CAT",
      "XAT",
      "GMAT"
    ],
    "deadline": null
  },
  "indira-isbs-pune": {
    "name": "Indira School of Business Studies PGDM (ISBS PGDM), Pune",
    "shortName": "Indira ISBS",
    "city": "Pune",
    "state": "Maharashtra",
    "website": "https://indiraisbs.ac.in/",
    "degree": "PGDM",
    "fee": 950000,
    "exams": [
      "CAT",
      "XAT",
      "MAT",
      "CMAT",
      "GMAT",
      "MAH-MBA/MMS CET"
    ],
    "deadline": null
  },
  "indira-school-of-business-pune": {
    "name": "School of Business, Indira University, Pune",
    "shortName": "Indira University School of Business",
    "city": "Pune",
    "state": "Maharashtra",
    "website": "https://indirauniversity.edu.in/school/schoollisting/school-of-business",
    "degree": "MBA",
    "fee": 1100000,
    "exams": [
      "CAT",
      "MAT",
      "XAT",
      "CMAT",
      "MAH-MBA/MMS CET"
    ],
    "deadline": "2027-04-30"
  },
  "ipe-hyderabad": {
    "name": "Institute of Public Enterprise, Hyderabad",
    "shortName": "IPE Hyderabad",
    "city": "Hyderabad",
    "state": "Telangana",
    "website": "https://www.ipeindia.org",
    "degree": "PGDM",
    "fee": 900000,
    "exams": [
      "CAT",
      "XAT",
      "MAT",
      "CMAT",
      "GMAT"
    ],
    "deadline": null
  },
  "ips-academy-ibmr-indore": {
    "name": "Institute of Business Management and Research, IPS Academy, Indore",
    "shortName": "IPS Academy IBMR",
    "city": "Indore",
    "state": "Madhya Pradesh",
    "website": "https://ibmr.ipsacademy.org/",
    "degree": "MBA",
    "fee": 276000,
    "exams": [
      "CMAT"
    ],
    "deadline": null
  },
  "isb-hyderabad": {
    "name": "Indian School of Business, Hyderabad",
    "shortName": "ISB Hyderabad",
    "city": "Hyderabad",
    "state": "Telangana",
    "website": "https://www.isb.edu",
    "degree": "PGPM",
    "fee": 3448000,
    "exams": [
      "GMAT"
    ],
    "deadline": "2027-01-17"
  },
  "isme-atlas-mumbai": {
    "name": "ISME School of Management & Entrepreneurship, ATLAS SkillTech University, Mumbai",
    "shortName": "ATLAS ISME",
    "city": "Mumbai",
    "state": "Maharashtra",
    "website": "https://atlasuniversity.edu.in/schools/isme",
    "degree": "MBA",
    "fee": 1262800,
    "exams": [
      "GMAT",
      "CAT",
      "NMAT",
      "XAT",
      "MAT",
      "CMAT"
    ],
    "deadline": "2026-12"
  },
  "jaipuria-indore": {
    "name": "Jaipuria Institute of Management, Indore",
    "shortName": "Jaipuria Indore",
    "city": "Indore",
    "state": "Madhya Pradesh",
    "website": "https://www.jaipuria.ac.in/indore/",
    "degree": "PGDM",
    "fee": 1350000,
    "exams": [
      "CAT",
      "XAT",
      "CMAT",
      "MAT",
      "GMAT"
    ],
    "deadline": null
  },
  "jbims-mumbai": {
    "name": "Jamnalal Bajaj Institute of Management Studies (JBIMS), University of Mumbai",
    "shortName": "JBIMS",
    "city": "Mumbai",
    "state": "Maharashtra",
    "website": "https://jbims.edu",
    "degree": "MMS",
    "fee": null,
    "exams": [
      "MAH-MBA/MMS CET"
    ],
    "deadline": null
  },
  "kjsim-mumbai": {
    "name": "K J Somaiya Institute of Management (KJSIM)",
    "shortName": "KJSIM",
    "city": "Mumbai",
    "state": "Maharashtra",
    "website": "https://kjsim.somaiya.edu",
    "degree": "MBA",
    "fee": 2387500,
    "exams": [
      "CAT",
      "XAT",
      "GMAT",
      "NMAT",
      "CMAT"
    ],
    "deadline": null
  },
  "lexicon-mile-pune": {
    "name": "Lexicon Management Institute of Leadership and Excellence (Lexicon MILE), Pune",
    "shortName": "Lexicon MILE",
    "city": "Pune",
    "state": "Maharashtra",
    "website": "https://www.lexiconmile.com/",
    "degree": "PGDM",
    "fee": 695000,
    "exams": [
      "CAT",
      "XAT",
      "CMAT",
      "MAT",
      "GMAT",
      "MAH-MBA/MMS CET"
    ],
    "deadline": null
  },
  "manage-hyderabad": {
    "name": "National Institute of Agricultural Extension Management (MANAGE), Hyderabad",
    "shortName": "MANAGE Hyderabad",
    "city": "Hyderabad",
    "state": "Telangana",
    "website": "https://www.manage.gov.in",
    "degree": "PGDM",
    "fee": 975000,
    "exams": [
      "CAT"
    ],
    "deadline": null
  },
  "masters-union-gurugram": {
    "name": "Masters' Union, Gurugram",
    "shortName": "Masters' Union",
    "city": "Gurugram",
    "state": "Haryana",
    "website": "https://mastersunion.org/",
    "degree": "PG Diploma",
    "fee": 3365384,
    "exams": [
      "CAT",
      "GMAT"
    ],
    "deadline": null
  },
  "mdi-gurgaon": {
    "name": "Management Development Institute Gurgaon",
    "shortName": "MDI Gurgaon",
    "city": "Gurugram",
    "state": "Haryana",
    "website": "https://mdi.ac.in",
    "degree": "PGDM",
    "fee": 2655310,
    "exams": [
      "CAT"
    ],
    "deadline": "2026-11-28"
  },
  "mica-ahmedabad": {
    "name": "MICA (Mudra Institute of Communications, Ahmedabad)",
    "shortName": "MICA",
    "city": "Ahmedabad",
    "state": "Gujarat",
    "website": "https://www.mica.ac.in/",
    "degree": "PGDM",
    "fee": 2950000,
    "exams": [
      "CAT",
      "XAT",
      "GMAT"
    ],
    "deadline": "2027-01-30"
  },
  "nirma-ahmedabad": {
    "name": "Institute of Management, Nirma University",
    "shortName": "IMNU (Nirma)",
    "city": "Ahmedabad",
    "state": "Gujarat",
    "website": "https://management.nirmauni.ac.in/",
    "degree": "MBA",
    "fee": 1317000,
    "exams": [
      "CAT",
      "GMAT"
    ],
    "deadline": null
  },
  "nmims-mumbai": {
    "name": "SVKM's NMIMS School of Business Management (SBM), Mumbai",
    "shortName": "NMIMS SBM Mumbai",
    "city": "Mumbai",
    "state": "Maharashtra",
    "website": "https://sbm.nmims.edu",
    "degree": "MBA",
    "fee": 2700000,
    "exams": [
      "NMAT"
    ],
    "deadline": "2026-10-31"
  },
  "pdeu-som-gandhinagar": {
    "name": "School of Management, Pandit Deendayal Energy University",
    "shortName": "SoM-PDEU",
    "city": "Gandhinagar",
    "state": "Gujarat",
    "website": "https://pdeu.ac.in/school-of-management",
    "degree": "MBA",
    "fee": 1420000,
    "exams": [
      "CAT",
      "XAT",
      "NMAT",
      "GMAT"
    ],
    "deadline": "2027-03-31"
  },
  "pibm-pune": {
    "name": "Pune Institute of Business Management (PIBM), Pune",
    "shortName": "PIBM Pune",
    "city": "Pune",
    "state": "Maharashtra",
    "website": "https://www.pibm.in/",
    "degree": "PGDM",
    "fee": 990000,
    "exams": [
      "CAT",
      "XAT",
      "MAT",
      "CMAT"
    ],
    "deadline": null
  },
  "pimr-indore": {
    "name": "Prestige Institute of Management and Research, Indore (Deemed to be University)",
    "shortName": "PIMR Indore",
    "city": "Indore",
    "state": "Madhya Pradesh",
    "website": "https://pimrindore.ac.in/",
    "degree": "MBA",
    "fee": 380000,
    "exams": [
      "CAT",
      "MAT",
      "XAT",
      "CMAT"
    ],
    "deadline": null
  },
  "praxis-kolkata": {
    "name": "Praxis Business School",
    "shortName": "Praxis Kolkata",
    "city": "Kolkata",
    "state": "West Bengal",
    "website": "https://praxis.ac.in/",
    "degree": "PGDM",
    "fee": 1100000,
    "exams": [
      "CAT",
      "XAT",
      "CMAT",
      "GMAT",
      "MAT"
    ],
    "deadline": null
  },
  "riim-pune": {
    "name": "Ramachandran International Institute of Management (RIIM), Pune",
    "shortName": "RIIM Pune",
    "city": "Pune",
    "state": "Maharashtra",
    "website": "https://riimpune.edu.in/",
    "degree": "PGDM",
    "fee": 860000,
    "exams": [
      "CAT",
      "XAT",
      "CMAT",
      "MAT",
      "GMAT",
      "MAH-MBA/MMS CET"
    ],
    "deadline": null
  },
  "sbiims-pune": {
    "name": "SaiBalaji International Institute of Management Sciences (SBIIMS), Pune",
    "shortName": "SBIIMS Pune",
    "city": "Pune",
    "state": "Maharashtra",
    "website": "https://sbiims.edu.in/",
    "degree": "MBA",
    "fee": 260000,
    "exams": [
      "CAT",
      "MAT",
      "CMAT",
      "XAT",
      "MAH-MBA/MMS CET"
    ],
    "deadline": null
  },
  "scmhrd-pune": {
    "name": "Symbiosis Centre for Management and Human Resource Development",
    "shortName": "SCMHRD",
    "city": "Pune",
    "state": "Maharashtra",
    "website": "https://scmhrd.edu/",
    "degree": "MBA",
    "fee": 2582000,
    "exams": [
      "SNAP"
    ],
    "deadline": "2026-12-12"
  },
  "sibm-hyderabad": {
    "name": "Symbiosis Institute of Business Management, Hyderabad",
    "shortName": "SIBM Hyderabad",
    "city": "Hyderabad",
    "state": "Telangana",
    "website": "https://www.sibmhyd.edu.in",
    "degree": "MBA",
    "fee": 1752000,
    "exams": [
      "SNAP"
    ],
    "deadline": "2027-01-15"
  },
  "sibm-pune": {
    "name": "Symbiosis Institute of Business Management, Pune",
    "shortName": "SIBM Pune",
    "city": "Pune",
    "state": "Maharashtra",
    "website": "https://sibm.edu/",
    "degree": "MBA",
    "fee": 2620000,
    "exams": [
      "SNAP"
    ],
    "deadline": "2026-12-12"
  },
  "sjmsom-iit-bombay": {
    "name": "Shailesh J. Mehta School of Management, IIT Bombay",
    "shortName": "SJMSOM IIT Bombay",
    "city": "Mumbai",
    "state": "Maharashtra",
    "website": "https://www.som.iitb.ac.in/",
    "degree": "MBA",
    "fee": 1555800,
    "exams": [
      "CAT"
    ],
    "deadline": null
  },
  "spjimr-mumbai": {
    "name": "Bharatiya Vidya Bhavan's S. P. Jain Institute of Management & Research (SPJIMR)",
    "shortName": "SPJIMR",
    "city": "Mumbai",
    "state": "Maharashtra",
    "website": "https://www.spjimr.org",
    "degree": "PGDM",
    "fee": 2486000,
    "exams": [
      "CAT",
      "GMAT"
    ],
    "deadline": "2026-11-27"
  },
  "svims-indore": {
    "name": "Shri Vaishnav Institute of Management & Science, Indore",
    "shortName": "SVIMS Indore",
    "city": "Indore",
    "state": "Madhya Pradesh",
    "website": "https://www.svimi.org/",
    "degree": "MBA",
    "fee": 172000,
    "exams": [
      "CMAT"
    ],
    "deadline": null
  },
  "tiss-mumbai": {
    "name": "Tata Institute of Social Sciences, Mumbai",
    "shortName": "TISS Mumbai",
    "city": "Mumbai",
    "state": "Maharashtra",
    "website": "https://tiss.ac.in/",
    "degree": "MBA",
    "fee": 203500,
    "exams": [
      "CAT"
    ],
    "deadline": null
  },
  "universal-ai-university": {
    "name": "Universal AI University, Karjat (Raigad), Maharashtra",
    "shortName": "Universal AI University",
    "city": "Karjat",
    "state": "Maharashtra",
    "website": "https://www.universalai.in/",
    "degree": "MBA",
    "fee": 1098000,
    "exams": [
      "CAT",
      "GMAT",
      "CMAT"
    ],
    "deadline": null
  },
  "uoh-sms-hyderabad": {
    "name": "School of Management Studies, University of Hyderabad",
    "shortName": "SMS, University of Hyderabad",
    "city": "Hyderabad",
    "state": "Telangana",
    "website": "https://sms.uohyd.ac.in",
    "degree": "MBA",
    "fee": 219220,
    "exams": [
      "CAT",
      "MAT",
      "CMAT"
    ],
    "deadline": null
  },
  "welingkar-mumbai": {
    "name": "Prin. L. N. Welingkar Institute of Management Development & Research (WeSchool), Mumbai",
    "shortName": "WeSchool",
    "city": "Mumbai",
    "state": "Maharashtra",
    "website": "https://www.welingkar.org",
    "degree": "PGDM",
    "fee": 1400000,
    "exams": [
      "CAT",
      "XAT",
      "GMAT",
      "CMAT"
    ],
    "deadline": null
  },
  "xlri-jamshedpur": {
    "name": "XLRI - Xavier School of Management",
    "shortName": "XLRI",
    "city": "Jamshedpur",
    "state": "Jharkhand",
    "website": "https://xlri.ac.in",
    "degree": "PGDM",
    "fee": 3060000,
    "exams": [
      "XAT",
      "GMAT"
    ],
    "deadline": "2026-12-06"
  }
};
