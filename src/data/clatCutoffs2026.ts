/**
 * CLAT 2026 UG cut-offs: the closing ranks in the Consortium of NLUs' own
 * allotment lists (Provisional 1st List and Provisional 5th List, CLAT 2026 -
 * UG), one PDF per NLU and course, linked in firstList / finalList. Generated
 * from the "Cut-Off Rank Table" printed at the end of each list; nothing is
 * estimated. Not covered: DNLU Jabalpur, RPNLU Prayagraj and NLU Meghalaya
 * (no CLAT 2026 list from the Consortium was found for them).
 *
 * air: the All India Rank of the last candidate allotted in that category.
 * categoryRank: that candidate's rank within the category.
 * note "met": the PDF shows ** (horizontal reservation deemed fulfilled within
 * the vertical categories); note "none": no seat in that category in the list.
 */

export interface ClatCutoffRow {
  category: string;
  group: "vertical" | "horizontal";
  seats: number | null;
  air: number | null;
  categoryRank: number | null;
  note?: "met" | "none";
}

export interface ClatCutoffEntry {
  id: string;
  /** "NLSIU Bengaluru" */
  nlu: string;
  /** As printed on the list, e.g. "National Law School of India University (NLSIU), Bengaluru". */
  name: string;
  /** Null when the NLU publishes one list for all its UG seats. */
  course: string | null;
  firstList: string;
  finalList: string;
  /** General (all-India) closing rank in the 1st and in the 5th (final) list. */
  generalFirst: number | null;
  generalFinal: number | null;
  /** Every category in the 5th (final) list's cut-off table. */
  final: ClatCutoffRow[];
  /** ProCounsel law college profile, when there is one. */
  lawSlug?: string;
}

export const CLAT_CUTOFF_YEAR = "CLAT 2026";
export const CLAT_CUTOFFS_CHECKED = { iso: "2026-12-10", label: "10 Dec 2026" };

export const CLAT_CUTOFFS_2026: ClatCutoffEntry[] = [
  {
    "id": "nlsiu-bengaluru",
    "nlu": "NLSIU Bengaluru",
    "name": "National Law School of India University (NLSIU), Bengaluru",
    "course": null,
    "firstList": "https://s3.ap-south-1.amazonaws.com/files2026.consortiumofnlus.ac.in/list1/UG-NationalLawSchoolofIndiaUniversityNLSIUBengaluru-2026.pdf",
    "finalList": "https://s3.ap-south-1.amazonaws.com/files2026.consortiumofnlus.ac.in/list5/UG-NationalLawSchoolofIndiaUniversityNLSIUBengaluru-2026.pdf",
    "generalFirst": 101,
    "generalFinal": 120,
    "final": [
      {
        "category": "General (General)",
        "group": "vertical",
        "seats": 121,
        "air": 120,
        "categoryRank": 120
      },
      {
        "category": "Scheduled Caste (SC)",
        "group": "vertical",
        "seats": 45,
        "air": 3142,
        "categoryRank": 58
      },
      {
        "category": "Scheduled Tribe (ST)",
        "group": "vertical",
        "seats": 23,
        "air": 5227,
        "categoryRank": 30
      },
      {
        "category": "Other Backward Class (OBC)",
        "group": "vertical",
        "seats": 81,
        "air": 1177,
        "categoryRank": 118
      },
      {
        "category": "Economically Weaker Section (EWS)",
        "group": "vertical",
        "seats": 30,
        "air": 740,
        "categoryRank": 43
      },
      {
        "category": "Seats for Karnataka Students in addition to Clause (c) (KA- Students)",
        "group": "vertical",
        "seats": 10,
        "air": 427,
        "categoryRank": 43
      },
      {
        "category": "Person With Disability (PWD)",
        "group": "horizontal",
        "seats": 15,
        "air": 9998,
        "categoryRank": 38
      },
      {
        "category": "General Category of Karnataka (GC-KA)",
        "group": "horizontal",
        "seats": 30,
        "air": 336,
        "categoryRank": 33
      },
      {
        "category": "Scheduled Caste of Karnataka (SC-KA)",
        "group": "horizontal",
        "seats": 11,
        "air": 9719,
        "categoryRank": 12
      },
      {
        "category": "Scheduled Tribe of Karnataka (ST-KA)",
        "group": "horizontal",
        "seats": 6,
        "air": 21681,
        "categoryRank": 12
      },
      {
        "category": "OBC of Karnataka (OBC-KA)",
        "group": "horizontal",
        "seats": 20,
        "air": 3536,
        "categoryRank": 20
      },
      {
        "category": "EWS of Karnataka (EWS-KA)",
        "group": "horizontal",
        "seats": 8,
        "air": 10063,
        "categoryRank": 8
      },
      {
        "category": "Women (W)",
        "group": "horizontal",
        "seats": 90,
        "air": null,
        "categoryRank": null,
        "note": "met"
      }
    ]
  },
  {
    "id": "nalsar-hyderabad",
    "nlu": "NALSAR Hyderabad",
    "name": "NALSAR University of Law (NALSAR), Hyderabad",
    "course": null,
    "firstList": "https://s3.ap-south-1.amazonaws.com/files2026.consortiumofnlus.ac.in/list1/UG-NALSARUniversityofLawNALSARHyderabad-2026.pdf",
    "finalList": "https://s3.ap-south-1.amazonaws.com/files2026.consortiumofnlus.ac.in/list5/UG-NALSARUniversityofLawNALSARHyderabad-2026.pdf",
    "generalFirst": 148,
    "generalFinal": 168,
    "final": [
      {
        "category": "General (General)",
        "group": "vertical",
        "seats": 54,
        "air": 168,
        "categoryRank": 168
      },
      {
        "category": "Scheduled Caste (SC)",
        "group": "vertical",
        "seats": 14,
        "air": 3370,
        "categoryRank": 65
      },
      {
        "category": "Scheduled Tribe (ST)",
        "group": "vertical",
        "seats": 7,
        "air": 5810,
        "categoryRank": 39
      },
      {
        "category": "General Category of Telangana (GC-TL)",
        "group": "vertical",
        "seats": 15,
        "air": 565,
        "categoryRank": 24
      },
      {
        "category": "Scheduled Tribe of Telangana (ST-TL)",
        "group": "vertical",
        "seats": 1,
        "air": 6913,
        "categoryRank": 1
      },
      {
        "category": "OBC(A) of Telangana (OBC-A-TL)",
        "group": "vertical",
        "seats": 2,
        "air": 3160,
        "categoryRank": 2
      },
      {
        "category": "OBC(B) of Telangana (OBC-B-TL)",
        "group": "vertical",
        "seats": 3,
        "air": 1965,
        "categoryRank": 4
      },
      {
        "category": "OBC(C) of Telangana (OBC-C-TL)",
        "group": "vertical",
        "seats": 1,
        "air": 5572,
        "categoryRank": 1
      },
      {
        "category": "OBC(D) of Telangana (OBC-D-TL)",
        "group": "vertical",
        "seats": 2,
        "air": 1366,
        "categoryRank": 3
      },
      {
        "category": "OBC(E) of Telangana (OBC-E-TL)",
        "group": "vertical",
        "seats": 1,
        "air": 2918,
        "categoryRank": 2
      },
      {
        "category": "Other Backward Class (OBC)",
        "group": "vertical",
        "seats": 17,
        "air": 915,
        "categoryRank": 88
      },
      {
        "category": "Economically Weaker Section (EWS)",
        "group": "vertical",
        "seats": 10,
        "air": 713,
        "categoryRank": 40
      },
      {
        "category": "EWS of Telangana (EWS-TL)",
        "group": "vertical",
        "seats": 3,
        "air": 1393,
        "categoryRank": 4
      },
      {
        "category": "SC (Gr. II) of Telangana (SC-TL-G2)",
        "group": "vertical",
        "seats": 3,
        "air": 7044,
        "categoryRank": 4
      },
      {
        "category": "SC (Gr. III) of Telangana (SC-TL-G3)",
        "group": "vertical",
        "seats": 2,
        "air": 10375,
        "categoryRank": 3
      },
      {
        "category": "Women (W)",
        "group": "horizontal",
        "seats": 39,
        "air": null,
        "categoryRank": null,
        "note": "met"
      },
      {
        "category": "Person With Disability (PWD)",
        "group": "horizontal",
        "seats": 6,
        "air": 10143,
        "categoryRank": 41
      }
    ]
  },
  {
    "id": "wbnujs-kolkata",
    "nlu": "WBNUJS Kolkata",
    "name": "The West Bengal National University of Juridical Sciences (WBNUJS), Kolkata",
    "course": null,
    "firstList": "https://s3.ap-south-1.amazonaws.com/files2026.consortiumofnlus.ac.in/list1/UG-TheWestBengalNationalUniversityofJuridicalSciencesWBNUJSKolkata-2026.pdf",
    "finalList": "https://s3.ap-south-1.amazonaws.com/files2026.consortiumofnlus.ac.in/list5/UG-TheWestBengalNationalUniversityofJuridicalSciencesWBNUJSKolkata-2026.pdf",
    "generalFirst": 284,
    "generalFinal": 343,
    "final": [
      {
        "category": "General (General)",
        "group": "vertical",
        "seats": 52,
        "air": 343,
        "categoryRank": 343
      },
      {
        "category": "Scheduled Caste (SC)",
        "group": "vertical",
        "seats": 10,
        "air": 3833,
        "categoryRank": 83
      },
      {
        "category": "Scheduled Tribe (ST)",
        "group": "vertical",
        "seats": 5,
        "air": 8937,
        "categoryRank": 72
      },
      {
        "category": "General Category of West Bengal Domicile (GC-WB)",
        "group": "vertical",
        "seats": 15,
        "air": 746,
        "categoryRank": 25
      },
      {
        "category": "Scheduled Caste of West Bengal (SC-WB)",
        "group": "vertical",
        "seats": 6,
        "air": 9275,
        "categoryRank": 13
      },
      {
        "category": "Scheduled Tribe of West Bengal (ST-WB)",
        "group": "vertical",
        "seats": 2,
        "air": 16946,
        "categoryRank": 2
      },
      {
        "category": "Other Backward Class - A of West Bengal (OBC-A-WB)",
        "group": "vertical",
        "seats": 3,
        "air": 6624,
        "categoryRank": 5
      },
      {
        "category": "Other Backward Class - B of West Bengal (OBC-B-WB)",
        "group": "vertical",
        "seats": 2,
        "air": 6526,
        "categoryRank": 3
      },
      {
        "category": "Person With Disability (PWD)",
        "group": "horizontal",
        "seats": 3,
        "air": 12455,
        "categoryRank": 60
      },
      {
        "category": "Person With Disability of West Bengal (PWD-WB)",
        "group": "horizontal",
        "seats": 2,
        "air": 68450,
        "categoryRank": 6
      }
    ]
  },
  {
    "id": "nlu-jodhpur-ba-llb-hons",
    "nlu": "NLU Jodhpur",
    "name": "National Law University (NLU), Jodhpur",
    "course": "BA LLB (Hons.)",
    "firstList": "https://s3.ap-south-1.amazonaws.com/files2026.consortiumofnlus.ac.in/list1/UG-NationalLawUniversityNLUJodhpur-2026.pdf",
    "finalList": "https://s3.ap-south-1.amazonaws.com/files2026.consortiumofnlus.ac.in/list5/UG-NationalLawUniversityNLUJodhpur-2026.pdf",
    "generalFirst": 310,
    "generalFinal": 364,
    "final": [
      {
        "category": "General (General)",
        "group": "vertical",
        "seats": 56,
        "air": 364,
        "categoryRank": 364
      },
      {
        "category": "Scheduled Caste (SC)",
        "group": "vertical",
        "seats": 16,
        "air": 4281,
        "categoryRank": 99
      },
      {
        "category": "Scheduled Tribe (ST)",
        "group": "vertical",
        "seats": 8,
        "air": 6941,
        "categoryRank": 52
      },
      {
        "category": "Other Backward Class (OBC)",
        "group": "vertical",
        "seats": 23,
        "air": 1427,
        "categoryRank": 152
      },
      {
        "category": "Most Backward Class of Rajasthan (MBC-RJ)",
        "group": "vertical",
        "seats": 5,
        "air": 6075,
        "categoryRank": 8
      },
      {
        "category": "Economically Weaker Section (EWS)",
        "group": "vertical",
        "seats": 11,
        "air": 942,
        "categoryRank": 58
      },
      {
        "category": "Person With Disability (PWD)",
        "group": "horizontal",
        "seats": 2,
        "air": 8960,
        "categoryRank": 33
      },
      {
        "category": "General Category of Rajasthan (GC-RJ)",
        "group": "horizontal",
        "seats": 17,
        "air": 600,
        "categoryRank": 60
      },
      {
        "category": "Other Backward Class of Rajasthan (OBC-RJ)",
        "group": "horizontal",
        "seats": 6,
        "air": null,
        "categoryRank": null,
        "note": "met"
      },
      {
        "category": "Scheduled Caste of Rajasthan (SC-RJ)",
        "group": "horizontal",
        "seats": 4,
        "air": 4985,
        "categoryRank": 15
      },
      {
        "category": "Scheduled Tribe of Rajasthan (ST-RJ)",
        "group": "horizontal",
        "seats": 2,
        "air": null,
        "categoryRank": null,
        "note": "met"
      },
      {
        "category": "Person With Disability of Rajasthan (PWD-RJ)",
        "group": "horizontal",
        "seats": 1,
        "air": null,
        "categoryRank": null,
        "note": "met"
      },
      {
        "category": "PWD Scheduled Caste (PWD-SC)",
        "group": "horizontal",
        "seats": 1,
        "air": 19547,
        "categoryRank": 3
      },
      {
        "category": "PWD Other Backward Caste (PWD-OBC)",
        "group": "horizontal",
        "seats": 1,
        "air": 12002,
        "categoryRank": 14
      }
    ]
  },
  {
    "id": "gnlu-gandhinagar",
    "nlu": "GNLU Gandhinagar",
    "name": "Gujarat National Law University (GNLU), Gandhinagar",
    "course": null,
    "firstList": "https://s3.ap-south-1.amazonaws.com/files2026.consortiumofnlus.ac.in/list1/UG-GujaratNationalLawUniversityGNLUGandhinagar-2026.pdf",
    "finalList": "https://s3.ap-south-1.amazonaws.com/files2026.consortiumofnlus.ac.in/list5/UG-GujaratNationalLawUniversityGNLUGandhinagar-2026.pdf",
    "generalFirst": 376,
    "generalFinal": 398,
    "final": [
      {
        "category": "General (General)",
        "group": "vertical",
        "seats": 81,
        "air": 398,
        "categoryRank": 398
      },
      {
        "category": "Scheduled Caste (SC)",
        "group": "vertical",
        "seats": 24,
        "air": 5446,
        "categoryRank": 137
      },
      {
        "category": "Scheduled Tribe (ST)",
        "group": "vertical",
        "seats": 12,
        "air": 8797,
        "categoryRank": 68
      },
      {
        "category": "Economically Weaker Section (EWS)",
        "group": "vertical",
        "seats": 16,
        "air": 1261,
        "categoryRank": 80
      },
      {
        "category": "Other Backward Class (OBC)",
        "group": "vertical",
        "seats": 43,
        "air": 1952,
        "categoryRank": 219
      },
      {
        "category": "Women (W)",
        "group": "horizontal",
        "seats": 48,
        "air": null,
        "categoryRank": null,
        "note": "met"
      },
      {
        "category": "Person With Disability (PWD)",
        "group": "horizontal",
        "seats": 8,
        "air": 12867,
        "categoryRank": 64
      },
      {
        "category": "Gujarat Domicile (GC-GJ)",
        "group": "horizontal",
        "seats": 40,
        "air": 3940,
        "categoryRank": 59
      }
    ]
  },
  {
    "id": "nlu-jodhpur-bba-llb-hons",
    "nlu": "NLU Jodhpur",
    "name": "National Law University (NLU), Jodhpur",
    "course": "BBA LLB (Hons.)",
    "firstList": "https://s3.ap-south-1.amazonaws.com/files2026.consortiumofnlus.ac.in/list1/UG-NationalLawUniversityNLUJodhpurBBALLBHons-2026.pdf",
    "finalList": "https://s3.ap-south-1.amazonaws.com/files2026.consortiumofnlus.ac.in/list5/UG-NationalLawUniversityNLUJodhpurBBALLBHons-2026.pdf",
    "generalFirst": 386,
    "generalFinal": 406,
    "final": [
      {
        "category": "General (General)",
        "group": "vertical",
        "seats": 29,
        "air": 406,
        "categoryRank": 406
      },
      {
        "category": "Scheduled Caste (SC)",
        "group": "vertical",
        "seats": 8,
        "air": 5541,
        "categoryRank": 144
      },
      {
        "category": "Scheduled Tribe (ST)",
        "group": "vertical",
        "seats": 4,
        "air": 9220,
        "categoryRank": 74
      },
      {
        "category": "Other Backward Class (OBC)",
        "group": "vertical",
        "seats": 12,
        "air": 1657,
        "categoryRank": 182
      },
      {
        "category": "Most Backward Class of Rajasthan (MBC-RJ)",
        "group": "vertical",
        "seats": 3,
        "air": 7747,
        "categoryRank": 10
      },
      {
        "category": "Economically Weaker Section (EWS)",
        "group": "vertical",
        "seats": 5,
        "air": 1167,
        "categoryRank": 77
      },
      {
        "category": "Person With Disability (PWD)",
        "group": "horizontal",
        "seats": 2,
        "air": 11000,
        "categoryRank": 46
      },
      {
        "category": "General Category of Rajasthan (GC-RJ)",
        "group": "horizontal",
        "seats": 7,
        "air": 654,
        "categoryRank": 64
      },
      {
        "category": "Other Backward Class of Rajasthan (OBC-RJ)",
        "group": "horizontal",
        "seats": 3,
        "air": null,
        "categoryRank": null,
        "note": "met"
      },
      {
        "category": "Scheduled Caste of Rajasthan (SC-RJ)",
        "group": "horizontal",
        "seats": 2,
        "air": 7589,
        "categoryRank": 24
      },
      {
        "category": "Scheduled Tribe of Rajasthan (ST-RJ)",
        "group": "horizontal",
        "seats": 1,
        "air": null,
        "categoryRank": null,
        "note": "met"
      },
      {
        "category": "PWD Other Backward Caste (PWD-OBC)",
        "group": "horizontal",
        "seats": 1,
        "air": 25640,
        "categoryRank": 22
      }
    ]
  },
  {
    "id": "nliu-bhopal-ba-llb-hons",
    "nlu": "NLIU Bhopal",
    "name": "The National Law Institute University (NLIU), Bhopal",
    "course": "BA LLB (Hons.)",
    "firstList": "https://s3.ap-south-1.amazonaws.com/files2026.consortiumofnlus.ac.in/list1/UG-TheNationalLawInstituteUniversityNLIUBhopalBALLBHons-2026.pdf",
    "finalList": "https://s3.ap-south-1.amazonaws.com/files2026.consortiumofnlus.ac.in/list5/UG-TheNationalLawInstituteUniversityNLIUBhopalBALLBHons-2026.pdf",
    "generalFirst": 432,
    "generalFinal": 459,
    "final": [
      {
        "category": "General (General)",
        "group": "vertical",
        "seats": 52,
        "air": 459,
        "categoryRank": 459
      },
      {
        "category": "Scheduled Caste (SC)",
        "group": "vertical",
        "seats": 16,
        "air": 5986,
        "categoryRank": 154
      },
      {
        "category": "Scheduled Tribe (ST)",
        "group": "vertical",
        "seats": 20,
        "air": 10159,
        "categoryRank": 86
      },
      {
        "category": "Other Backward Class (OBC)",
        "group": "vertical",
        "seats": 14,
        "air": 1979,
        "categoryRank": 224
      },
      {
        "category": "Economically Weaker Section (EWS)",
        "group": "vertical",
        "seats": 12,
        "air": 1380,
        "categoryRank": 93
      },
      {
        "category": "Women (W)",
        "group": "horizontal",
        "seats": 30,
        "air": null,
        "categoryRank": null,
        "note": "met"
      },
      {
        "category": "Person With Disability (PWD)",
        "group": "horizontal",
        "seats": 5,
        "air": 12435,
        "categoryRank": 58
      },
      {
        "category": "General category of Madhya Pradesh (GC-MP)",
        "group": "horizontal",
        "seats": 26,
        "air": 759,
        "categoryRank": 57
      },
      {
        "category": "Scheduled Caste of Madhya Pradesh (SC-MP)",
        "group": "horizontal",
        "seats": 8,
        "air": 8399,
        "categoryRank": 16
      },
      {
        "category": "Scheduled Tribe of Madhya Pradesh (ST-MP)",
        "group": "horizontal",
        "seats": 10,
        "air": 20146,
        "categoryRank": 22
      },
      {
        "category": "Other Backward Class of Madhya Pradesh (OBC-MP)",
        "group": "horizontal",
        "seats": 7,
        "air": 2181,
        "categoryRank": 14
      }
    ]
  },
  {
    "id": "mnlu-mumbai",
    "nlu": "MNLU Mumbai",
    "name": "Maharashtra National Law University (MNLU), Mumbai",
    "course": null,
    "firstList": "https://s3.ap-south-1.amazonaws.com/files2026.consortiumofnlus.ac.in/list1/UG-MaharashtraNationalLawUniversityMNLUMumbai-2026.pdf",
    "finalList": "https://s3.ap-south-1.amazonaws.com/files2026.consortiumofnlus.ac.in/list5/UG-MaharashtraNationalLawUniversityMNLUMumbai-2026.pdf",
    "generalFirst": 481,
    "generalFinal": 501,
    "final": [
      {
        "category": "General (General)",
        "group": "vertical",
        "seats": 27,
        "air": 501,
        "categoryRank": 501
      },
      {
        "category": "EWS of Maharashtra (EWS-MH)",
        "group": "vertical",
        "seats": 10,
        "air": 6554,
        "categoryRank": 18
      },
      {
        "category": "Scheduled Caste of Maharashtra (SC-MH)",
        "group": "vertical",
        "seats": 13,
        "air": 11433,
        "categoryRank": 37
      },
      {
        "category": "Scheduled Tribe of Maharashtra (ST-MH)",
        "group": "vertical",
        "seats": 7,
        "air": 32607,
        "categoryRank": 20
      },
      {
        "category": "Other Backward Class of Maharashtra (OBC-MH)",
        "group": "vertical",
        "seats": 19,
        "air": 6085,
        "categoryRank": 22
      },
      {
        "category": "Denotified Tribes (A) of Maharashtra (DTA-MH)",
        "group": "vertical",
        "seats": 3,
        "air": 23167,
        "categoryRank": 4
      },
      {
        "category": "Nomadic Tribes (B) of Maharashtra (NTB-MH)",
        "group": "vertical",
        "seats": 3,
        "air": 18133,
        "categoryRank": 5
      },
      {
        "category": "Nomadic Tribes (C) of Maharashtra (NTC-MH)",
        "group": "vertical",
        "seats": 4,
        "air": 11680,
        "categoryRank": 4
      },
      {
        "category": "Nomadic Tribes (D) of Maharashtra (NTD-MH)",
        "group": "vertical",
        "seats": 2,
        "air": 4791,
        "categoryRank": 2
      },
      {
        "category": "Special Backward Class of Maharashtra (SBC-MH)",
        "group": "vertical",
        "seats": 2,
        "air": 12883,
        "categoryRank": 5
      },
      {
        "category": "Socially & Educationally Backward category (SEBC) (SEBC-MH)",
        "group": "vertical",
        "seats": 10,
        "air": 14087,
        "categoryRank": 12
      },
      {
        "category": "Women (W)",
        "group": "horizontal",
        "seats": 30,
        "air": null,
        "categoryRank": null,
        "note": "met"
      },
      {
        "category": "Wards of Ex Servicemen/ Defence Personnel (XS-MH)",
        "group": "horizontal",
        "seats": 5,
        "air": 960,
        "categoryRank": 28
      },
      {
        "category": "Person With Disability (PWD)",
        "group": "horizontal",
        "seats": 5,
        "air": 13086,
        "categoryRank": 66
      }
    ],
    "lawSlug": "mnlu-mumbai"
  },
  {
    "id": "rmlnlu-lucknow",
    "nlu": "RMLNLU Lucknow",
    "name": "Dr. Ram Manohar Lohiya National Law University (RMLNLU), Lucknow",
    "course": null,
    "firstList": "https://s3.ap-south-1.amazonaws.com/files2026.consortiumofnlus.ac.in/list1/UG-DrRamManoharLohiyaNationalLawUniversityRMLNLULucknow-2026.pdf",
    "finalList": "https://s3.ap-south-1.amazonaws.com/files2026.consortiumofnlus.ac.in/list5/UG-DrRamManoharLohiyaNationalLawUniversityRMLNLULucknow-2026.pdf",
    "generalFirst": 747,
    "generalFinal": 799,
    "final": [
      {
        "category": "General (General)",
        "group": "vertical",
        "seats": 80,
        "air": 799,
        "categoryRank": 799
      },
      {
        "category": "Scheduled Caste of Uttar Pradesh (SC-UP)",
        "group": "vertical",
        "seats": 34,
        "air": 11273,
        "categoryRank": 75
      },
      {
        "category": "Scheduled Tribe of Uttar Pradesh (ST-UP)",
        "group": "vertical",
        "seats": 3,
        "air": 32325,
        "categoryRank": 5
      },
      {
        "category": "Other Backward Class of Uttar Pradesh (OBC-UP)",
        "group": "vertical",
        "seats": 43,
        "air": 3152,
        "categoryRank": 79
      },
      {
        "category": "EWS of Uttar Pradesh (EWS-UP)",
        "group": "vertical",
        "seats": 9,
        "air": 2381,
        "categoryRank": 29
      },
      {
        "category": "Women (W)",
        "group": "horizontal",
        "seats": 32,
        "air": null,
        "categoryRank": null,
        "note": "met"
      },
      {
        "category": "Person With Disability (PWD)",
        "group": "horizontal",
        "seats": 8,
        "air": 19874,
        "categoryRank": 98
      },
      {
        "category": "Sons/daughters of defence personnel deployed in UP or defence personnel of UP either retired or killed (CDP-UP)",
        "group": "horizontal",
        "seats": 8,
        "air": 1912,
        "categoryRank": 13
      },
      {
        "category": "Dependents of Freedom Fighters of Uttar Pradesh (DFF-UP)",
        "group": "horizontal",
        "seats": 3,
        "air": 14735,
        "categoryRank": 1
      }
    ],
    "lawSlug": "rmlnlu-lucknow"
  },
  {
    "id": "hnlu-raipur",
    "nlu": "HNLU Raipur",
    "name": "Hidayatullah National Law University (HNLU), Raipur",
    "course": null,
    "firstList": "https://s3.ap-south-1.amazonaws.com/files2026.consortiumofnlus.ac.in/list1/UG-HidayatullahNationalLawUniversityHNLURaipur-2026.pdf",
    "finalList": "https://s3.ap-south-1.amazonaws.com/files2026.consortiumofnlus.ac.in/list5/UG-HidayatullahNationalLawUniversityHNLURaipur-2026.pdf",
    "generalFirst": 736,
    "generalFinal": 806,
    "final": [
      {
        "category": "General (General)",
        "group": "vertical",
        "seats": 55,
        "air": 806,
        "categoryRank": 806
      },
      {
        "category": "Scheduled Caste (SC)",
        "group": "vertical",
        "seats": 13,
        "air": 7216,
        "categoryRank": 196
      },
      {
        "category": "Scheduled Tribe (ST)",
        "group": "vertical",
        "seats": 6,
        "air": 11738,
        "categoryRank": 104
      },
      {
        "category": "General Category of Chhattisgarh Domicile (GC-CHT)",
        "group": "vertical",
        "seats": 36,
        "air": 3942,
        "categoryRank": 57
      },
      {
        "category": "Scheduled Caste of Chhattisgarh (SC-CHT)",
        "group": "vertical",
        "seats": 10,
        "air": 24930,
        "categoryRank": 18
      },
      {
        "category": "Scheduled Tribe of Chhattisgarh (ST-CHT)",
        "group": "vertical",
        "seats": 27,
        "air": 40111,
        "categoryRank": 34
      },
      {
        "category": "Other Backward Class of Chhattisgarh (OBC-CHT)",
        "group": "vertical",
        "seats": 12,
        "air": 11280,
        "categoryRank": 15
      },
      {
        "category": "Other Backward Class (OBC)",
        "group": "vertical",
        "seats": 11,
        "air": 2165,
        "categoryRank": 245
      },
      {
        "category": "Women (W)",
        "group": "horizontal",
        "seats": 17,
        "air": null,
        "categoryRank": null,
        "note": "met"
      },
      {
        "category": "Person With Disability (PWD)",
        "group": "horizontal",
        "seats": 4,
        "air": 15947,
        "categoryRank": 80
      },
      {
        "category": "Person With Disability of Chhattisgarh (PWD-CHT)",
        "group": "horizontal",
        "seats": 4,
        "air": 55951,
        "categoryRank": 3
      },
      {
        "category": "Dependents of Freedom Fighters of Chhattisgarh (DFF-CHT)",
        "group": "horizontal",
        "seats": 3,
        "air": null,
        "categoryRank": null,
        "note": "met"
      },
      {
        "category": "Women of Chhattisgarh (W-CHT)",
        "group": "horizontal",
        "seats": 11,
        "air": null,
        "categoryRank": null,
        "note": "met"
      },
      {
        "category": "Women Scheduled Caste (W-SC)",
        "group": "horizontal",
        "seats": 4,
        "air": null,
        "categoryRank": null,
        "note": "met"
      },
      {
        "category": "Women Scheduled Tribe (W-ST)",
        "group": "horizontal",
        "seats": 2,
        "air": null,
        "categoryRank": null,
        "note": "met"
      },
      {
        "category": "Women Other Backward Class (W-OBC)",
        "group": "horizontal",
        "seats": 3,
        "air": null,
        "categoryRank": null,
        "note": "met"
      },
      {
        "category": "Women of Chhattisgarh SC (W-SC-CHT)",
        "group": "horizontal",
        "seats": 3,
        "air": null,
        "categoryRank": null,
        "note": "met"
      },
      {
        "category": "Women of Chhattisgarh ST (W-ST-CHT)",
        "group": "horizontal",
        "seats": 8,
        "air": null,
        "categoryRank": null,
        "note": "met"
      },
      {
        "category": "Women of Chhattisgarh OBC (W-OBC-CHT)",
        "group": "horizontal",
        "seats": 4,
        "air": null,
        "categoryRank": null,
        "note": "met"
      }
    ]
  },
  {
    "id": "nlu-odisha-ba-llb-hons",
    "nlu": "NLU Odisha",
    "name": "National Law University Odisha (NLUO)",
    "course": "BA LLB (Hons.)",
    "firstList": "https://s3.ap-south-1.amazonaws.com/files2026.consortiumofnlus.ac.in/list1/UG-NationalLawUniversityOdishaNLUOBALLB-2026.pdf",
    "finalList": "https://s3.ap-south-1.amazonaws.com/files2026.consortiumofnlus.ac.in/list5/UG-NationalLawUniversityOdishaNLUOBALLB-2026.pdf",
    "generalFirst": 800,
    "generalFinal": 848,
    "final": [
      {
        "category": "General (General)",
        "group": "vertical",
        "seats": 45,
        "air": 848,
        "categoryRank": 848
      },
      {
        "category": "Scheduled Caste (SC)",
        "group": "vertical",
        "seats": 20,
        "air": 9292,
        "categoryRank": 287
      },
      {
        "category": "Scheduled Tribe (ST)",
        "group": "vertical",
        "seats": 27,
        "air": 17359,
        "categoryRank": 192
      },
      {
        "category": "Socially & Educationally Backward category (SEBC) of Odisha (SEBC-OD)",
        "group": "vertical",
        "seats": 14,
        "air": 18389,
        "categoryRank": 25
      },
      {
        "category": "Person With Disability (PWD)",
        "group": "horizontal",
        "seats": 6,
        "air": 26086,
        "categoryRank": 128
      },
      {
        "category": "General Category of Odisha (DOM-OD)",
        "group": "horizontal",
        "seats": 11,
        "air": 3177,
        "categoryRank": 24
      },
      {
        "category": "Scheduled Caste of Odisha (SC-OD)",
        "group": "horizontal",
        "seats": 5,
        "air": 23552,
        "categoryRank": 10
      },
      {
        "category": "Scheduled Tribe of Odisha (ST-OD)",
        "group": "horizontal",
        "seats": 7,
        "air": 42830,
        "categoryRank": 16
      },
      {
        "category": "Wards of Ex-Service Men (WXS)",
        "group": "horizontal",
        "seats": 1,
        "air": null,
        "categoryRank": null,
        "note": "met"
      }
    ]
  },
  {
    "id": "nlu-odisha-bba-llb-hons",
    "nlu": "NLU Odisha",
    "name": "National Law University Odisha (NLUO)",
    "course": "BBA LLB (Hons.)",
    "firstList": "https://s3.ap-south-1.amazonaws.com/files2026.consortiumofnlus.ac.in/list1/UG-NationalLawUniversityOdishaNLUOBBALLB-2026.pdf",
    "finalList": "https://s3.ap-south-1.amazonaws.com/files2026.consortiumofnlus.ac.in/list5/UG-NationalLawUniversityOdishaNLUOBBALLB-2026.pdf",
    "generalFirst": 828,
    "generalFinal": 892,
    "final": [
      {
        "category": "General (General)",
        "group": "vertical",
        "seats": 22,
        "air": 892,
        "categoryRank": 892
      },
      {
        "category": "Scheduled Caste (SC)",
        "group": "vertical",
        "seats": 10,
        "air": 10619,
        "categoryRank": 354
      },
      {
        "category": "Scheduled Tribe (ST)",
        "group": "vertical",
        "seats": 14,
        "air": 20828,
        "categoryRank": 255
      },
      {
        "category": "Socially & Educationally Backward category (SEBC) of Odisha (SEBC-OD)",
        "group": "vertical",
        "seats": 7,
        "air": 27792,
        "categoryRank": 32
      },
      {
        "category": "Person With Disability (PWD)",
        "group": "horizontal",
        "seats": 3,
        "air": 26373,
        "categoryRank": 130
      },
      {
        "category": "General Category of Odisha (DOM-OD)",
        "group": "horizontal",
        "seats": 5,
        "air": 3157,
        "categoryRank": 23
      },
      {
        "category": "Scheduled Caste of Odisha (SC-OD)",
        "group": "horizontal",
        "seats": 2,
        "air": 24703,
        "categoryRank": 11
      },
      {
        "category": "Scheduled Tribe of Odisha (ST-OD)",
        "group": "horizontal",
        "seats": 3,
        "air": 51500,
        "categoryRank": 21
      },
      {
        "category": "Wards of Ex-Service Men (WXS)",
        "group": "horizontal",
        "seats": 1,
        "air": null,
        "categoryRank": null,
        "note": "met"
      }
    ]
  },
  {
    "id": "rgnul-punjab",
    "nlu": "RGNUL Punjab",
    "name": "Rajiv Gandhi National University of Law (RGNUL), Punjab",
    "course": null,
    "firstList": "https://s3.ap-south-1.amazonaws.com/files2026.consortiumofnlus.ac.in/list1/UG-RajivGandhiNationalUniversityofLawRGNULPunjab-2026.pdf",
    "finalList": "https://s3.ap-south-1.amazonaws.com/files2026.consortiumofnlus.ac.in/list5/UG-RajivGandhiNationalUniversityofLawRGNULPunjab-2026.pdf",
    "generalFirst": 1059,
    "generalFinal": 1141,
    "final": [
      {
        "category": "General (General)",
        "group": "vertical",
        "seats": 133,
        "air": 1141,
        "categoryRank": 1141
      },
      {
        "category": "Scheduled Caste (SC)",
        "group": "vertical",
        "seats": 27,
        "air": 10156,
        "categoryRank": 329
      },
      {
        "category": "Scheduled Tribe (ST)",
        "group": "vertical",
        "seats": 14,
        "air": 14067,
        "categoryRank": 146
      },
      {
        "category": "Person With Disability (PWD)",
        "group": "horizontal",
        "seats": 9,
        "air": 40157,
        "categoryRank": 169
      },
      {
        "category": "Resident of Punjab (RES-PB)",
        "group": "horizontal",
        "seats": 16,
        "air": 1161,
        "categoryRank": 36
      },
      {
        "category": "Backward Category of Punjab (BC-PB)",
        "group": "horizontal",
        "seats": 2,
        "air": 2970,
        "categoryRank": 7
      }
    ]
  },
  {
    "id": "nuals-kochi",
    "nlu": "NUALS Kochi",
    "name": "The National University of Advanced Legal Studies (NUALS), Kochi",
    "course": null,
    "firstList": "https://s3.ap-south-1.amazonaws.com/files2026.consortiumofnlus.ac.in/list1/UG-TheNationalUniversityofAdvancedLegalStudiesNUALSKochi-2026.pdf",
    "finalList": "https://s3.ap-south-1.amazonaws.com/files2026.consortiumofnlus.ac.in/list5/UG-TheNationalUniversityofAdvancedLegalStudiesNUALSKochi-2026.pdf",
    "generalFirst": 1076,
    "generalFinal": 1158,
    "final": [
      {
        "category": "General (General)",
        "group": "vertical",
        "seats": 31,
        "air": 1158,
        "categoryRank": 1158
      },
      {
        "category": "General Category of Kerala (GC-KL)",
        "group": "vertical",
        "seats": 5,
        "air": 1286,
        "categoryRank": 28
      },
      {
        "category": "Scheduled Caste of Kerala (SC-KL)",
        "group": "vertical",
        "seats": 5,
        "air": 16941,
        "categoryRank": 7
      },
      {
        "category": "Scheduled Tribe of Kerala (ST-KL)",
        "group": "vertical",
        "seats": 1,
        "air": 53163,
        "categoryRank": 1
      },
      {
        "category": "SEBC - Ezhava, Thiyya, Billava (EZ-KL)",
        "group": "vertical",
        "seats": 5,
        "air": 3560,
        "categoryRank": 7
      },
      {
        "category": "SEBC - Muslims (MU-KL)",
        "group": "vertical",
        "seats": 4,
        "air": 5579,
        "categoryRank": 7
      },
      {
        "category": "SEBC - Other Backward Hindus (OBH-KL)",
        "group": "vertical",
        "seats": 2,
        "air": 9251,
        "categoryRank": 3
      },
      {
        "category": "SEBC - Latin Catholic and Anglo Indian (LA-KL)",
        "group": "vertical",
        "seats": 2,
        "air": 10218,
        "categoryRank": 6
      },
      {
        "category": "SEBC - Other Backward Christian (OBX-KL)",
        "group": "vertical",
        "seats": 1,
        "air": 23476,
        "categoryRank": 4
      },
      {
        "category": "SEBC - Kudumbi (KU-KL)",
        "group": "vertical",
        "seats": 1,
        "air": 57639,
        "categoryRank": 1
      },
      {
        "category": "SEBC - Kusavan and related communities (KUS-KL)",
        "group": "vertical",
        "seats": 1,
        "air": 4156,
        "categoryRank": 1
      },
      {
        "category": "SEBC - Dheevara and related communities (DV-KL)",
        "group": "vertical",
        "seats": 1,
        "air": 11605,
        "categoryRank": 1
      },
      {
        "category": "SEBC - Viswakarma and related communities (VK-KL)",
        "group": "vertical",
        "seats": 1,
        "air": 6470,
        "categoryRank": 2
      },
      {
        "category": "EWS of Kerala (EWS-KL)",
        "group": "vertical",
        "seats": 6,
        "air": 28372,
        "categoryRank": 11
      },
      {
        "category": "Transgenders (Kerala) (T-KL)",
        "group": "vertical",
        "seats": 2,
        "air": null,
        "categoryRank": null,
        "note": "none"
      },
      {
        "category": "J&K Migrants (JKM)",
        "group": "vertical",
        "seats": 2,
        "air": 3613,
        "categoryRank": 6
      },
      {
        "category": "Person With Disability (PWD)",
        "group": "horizontal",
        "seats": 3,
        "air": 22549,
        "categoryRank": 103
      }
    ]
  },
  {
    "id": "cnlu-patna-ba-llb-hons",
    "nlu": "CNLU Patna",
    "name": "Chanakya National Law University (CNLU), Patna",
    "course": "BA LLB (Hons.)",
    "firstList": "https://s3.ap-south-1.amazonaws.com/files2026.consortiumofnlus.ac.in/list1/UG-ChanakyaNationalLawUniversityCNLUPatnaBALLBHons-2026.pdf",
    "finalList": "https://s3.ap-south-1.amazonaws.com/files2026.consortiumofnlus.ac.in/list5/UG-ChanakyaNationalLawUniversityCNLUPatnaBALLBHons-2026.pdf",
    "generalFirst": 1141,
    "generalFinal": 1235,
    "final": [
      {
        "category": "EWS of Bihar (EWS-BH)",
        "group": "vertical",
        "seats": 7,
        "air": 2375,
        "categoryRank": 26
      },
      {
        "category": "Scheduled Caste of Bihar (SC-BR)",
        "group": "vertical",
        "seats": 11,
        "air": 13020,
        "categoryRank": 26
      },
      {
        "category": "Scheduled Tribe of Bihar (ST-BR)",
        "group": "vertical",
        "seats": 1,
        "air": 18875,
        "categoryRank": 2
      },
      {
        "category": "Backward Classes of Bihar (BC-BR)",
        "group": "vertical",
        "seats": 8,
        "air": 2980,
        "categoryRank": 38
      },
      {
        "category": "Extremely Backward Classes of Bihar (EBC-BR)",
        "group": "vertical",
        "seats": 12,
        "air": 4907,
        "categoryRank": 24
      },
      {
        "category": "General (General)",
        "group": "vertical",
        "seats": 28,
        "air": 1235,
        "categoryRank": 1235
      },
      {
        "category": "Women of Backward Classes of Bihar (W-BC-BR)",
        "group": "vertical",
        "seats": 2,
        "air": 3166,
        "categoryRank": 35
      },
      {
        "category": "Person With Disability (PWD)",
        "group": "horizontal",
        "seats": 3,
        "air": 36837,
        "categoryRank": 161
      }
    ]
  },
  {
    "id": "cnlu-patna-bba-llb-hons",
    "nlu": "CNLU Patna",
    "name": "Chanakya National Law University (CNLU), Patna",
    "course": "BBA LLB (Hons.)",
    "firstList": "https://s3.ap-south-1.amazonaws.com/files2026.consortiumofnlus.ac.in/list1/UG-ChanakyaNationalLawUniversityCNLUPatnaBBALLBHons-2026.pdf",
    "finalList": "https://s3.ap-south-1.amazonaws.com/files2026.consortiumofnlus.ac.in/list5/UG-ChanakyaNationalLawUniversityCNLUPatnaBBALLBHons-2026.pdf",
    "generalFirst": 1287,
    "generalFinal": 1368,
    "final": [
      {
        "category": "Backward Classes of Bihar (BC-BR)",
        "group": "vertical",
        "seats": 8,
        "air": 3568,
        "categoryRank": 50
      },
      {
        "category": "Extremely Backward Classes of Bihar (EBC-BR)",
        "group": "vertical",
        "seats": 12,
        "air": 7797,
        "categoryRank": 43
      },
      {
        "category": "EWS of Bihar (EWS-BH)",
        "group": "vertical",
        "seats": 7,
        "air": 2597,
        "categoryRank": 31
      },
      {
        "category": "General (General)",
        "group": "vertical",
        "seats": 28,
        "air": 1368,
        "categoryRank": 1368
      },
      {
        "category": "Scheduled Caste of Bihar (SC-BR)",
        "group": "vertical",
        "seats": 11,
        "air": 17550,
        "categoryRank": 46
      },
      {
        "category": "Scheduled Tribe of Bihar (ST-BR)",
        "group": "vertical",
        "seats": 1,
        "air": 30407,
        "categoryRank": 5
      },
      {
        "category": "Women of Backward Classes of Bihar (W-BC-BR)",
        "group": "vertical",
        "seats": 2,
        "air": 3756,
        "categoryRank": 46
      },
      {
        "category": "Person With Disability (PWD)",
        "group": "horizontal",
        "seats": 3,
        "air": 41384,
        "categoryRank": 179
      }
    ]
  },
  {
    "id": "dsnlu-visakhapatnam",
    "nlu": "DSNLU Visakhapatnam",
    "name": "Damodaram Sanjivayya National Law University (DSNLU), Visakhapatnam",
    "course": null,
    "firstList": "https://s3.ap-south-1.amazonaws.com/files2026.consortiumofnlus.ac.in/list1/UG-DamodaramSanjivayyaNationalLawUniversityDSNLUVisakhapatnam-2026.pdf",
    "finalList": "https://s3.ap-south-1.amazonaws.com/files2026.consortiumofnlus.ac.in/list5/UG-DamodaramSanjivayyaNationalLawUniversityDSNLUVisakhapatnam-2026.pdf",
    "generalFirst": 1281,
    "generalFinal": 1400,
    "final": [
      {
        "category": "General (General)",
        "group": "vertical",
        "seats": 25,
        "air": 1400,
        "categoryRank": 1400
      },
      {
        "category": "Economically Weaker Section (EWS)",
        "group": "vertical",
        "seats": 6,
        "air": 2478,
        "categoryRank": 173
      },
      {
        "category": "General Category of Andhra Pradesh (GC-AP)",
        "group": "vertical",
        "seats": 30,
        "air": 6187,
        "categoryRank": 73
      },
      {
        "category": "Economically Weaker Section of Andhra Pradesh (EWS-AP)",
        "group": "vertical",
        "seats": 6,
        "air": 8367,
        "categoryRank": 21
      },
      {
        "category": "Scheduled Tribe of Andhra Pradesh (ST-AP)",
        "group": "vertical",
        "seats": 4,
        "air": 31372,
        "categoryRank": 11
      },
      {
        "category": "BC (Group-A) of Andhra Pradesh (BC-A-AP)",
        "group": "vertical",
        "seats": 4,
        "air": 10639,
        "categoryRank": 13
      },
      {
        "category": "BC (Group-B) of Andhra Pradesh (BC-B-AP)",
        "group": "vertical",
        "seats": 6,
        "air": 10681,
        "categoryRank": 9
      },
      {
        "category": "BC (Group-C) of Andhra Pradesh (BC-C-AP)",
        "group": "vertical",
        "seats": 1,
        "air": 15482,
        "categoryRank": 3
      },
      {
        "category": "BC (Group-D) of Andhra Pradesh (BC-D-AP)",
        "group": "vertical",
        "seats": 4,
        "air": 7967,
        "categoryRank": 15
      },
      {
        "category": "BC (Group-E) of Andhra Pradesh (BC-E-AP)",
        "group": "vertical",
        "seats": 2,
        "air": 10993,
        "categoryRank": 3
      },
      {
        "category": "Scheduled Caste (SC)",
        "group": "vertical",
        "seats": 7,
        "air": 11482,
        "categoryRank": 401
      },
      {
        "category": "Scheduled Tribe (ST)",
        "group": "vertical",
        "seats": 3,
        "air": 16344,
        "categoryRank": 177
      },
      {
        "category": "Other Backward Class (OBC)",
        "group": "vertical",
        "seats": 13,
        "air": 2731,
        "categoryRank": 341
      },
      {
        "category": "SC-AP (Group 1) (SC-AP-G1)",
        "group": "vertical",
        "seats": 0,
        "air": null,
        "categoryRank": null,
        "note": "none"
      },
      {
        "category": "SC-AP (Group 2) (SC-AP-G2)",
        "group": "vertical",
        "seats": 5,
        "air": 26781,
        "categoryRank": 9
      },
      {
        "category": "SC-AP (Group 3) (SC-AP-G3)",
        "group": "vertical",
        "seats": 4,
        "air": 19074,
        "categoryRank": 11
      },
      {
        "category": "Person With Disability (PWD)",
        "group": "horizontal",
        "seats": 6,
        "air": 43433,
        "categoryRank": 188
      },
      {
        "category": "Children of Armed Personnel (CAP) of Andhra Pradesh (CAP- AP)",
        "group": "horizontal",
        "seats": 1,
        "air": null,
        "categoryRank": null,
        "note": "met"
      },
      {
        "category": "National Cadet Corps (NCC) of Andhra Pradesh (NCC-AP)",
        "group": "horizontal",
        "seats": 1,
        "air": null,
        "categoryRank": null,
        "note": "met"
      },
      {
        "category": "Eminent Sports Persons of Andhra Pradesh (ESP-AP)",
        "group": "horizontal",
        "seats": 1,
        "air": null,
        "categoryRank": null,
        "note": "met"
      },
      {
        "category": "Women of Andhra Pradesh (W-AP)",
        "group": "horizontal",
        "seats": 22,
        "air": null,
        "categoryRank": null,
        "note": "met"
      }
    ]
  },
  {
    "id": "mnlu-nagpur-ba-llb-hons",
    "nlu": "MNLU Nagpur",
    "name": "Maharashtra National Law University (MNLU), Nagpur",
    "course": "BA LLB (Hons.)",
    "firstList": "https://s3.ap-south-1.amazonaws.com/files2026.consortiumofnlus.ac.in/list1/UG-MaharashtraNationalLawUniversityMNLUNagpurBALLBHons-2026.pdf",
    "finalList": "https://s3.ap-south-1.amazonaws.com/files2026.consortiumofnlus.ac.in/list5/UG-MaharashtraNationalLawUniversityMNLUNagpurBALLBHons-2026.pdf",
    "generalFirst": 1225,
    "generalFinal": 1406,
    "final": [
      {
        "category": "General (General)",
        "group": "vertical",
        "seats": 34,
        "air": 1406,
        "categoryRank": 1406
      },
      {
        "category": "Scheduled Caste of Maharashtra (SC-MH)",
        "group": "vertical",
        "seats": 19,
        "air": 22309,
        "categoryRank": 83
      },
      {
        "category": "Scheduled Tribe of Maharashtra (ST-MH)",
        "group": "vertical",
        "seats": 5,
        "air": 57975,
        "categoryRank": 48
      },
      {
        "category": "Other Backward Class of Maharashtra (OBC-MH)",
        "group": "vertical",
        "seats": 26,
        "air": 13776,
        "categoryRank": 80
      },
      {
        "category": "Denotified Tribes (A) of Maharashtra (DTA-MH)",
        "group": "vertical",
        "seats": 4,
        "air": 63516,
        "categoryRank": 25
      },
      {
        "category": "Nomadic Tribes (B) of Maharashtra (NTB-MH)",
        "group": "vertical",
        "seats": 3,
        "air": 36438,
        "categoryRank": 15
      },
      {
        "category": "Nomadic Tribes (C) of Maharashtra (NTC-MH)",
        "group": "vertical",
        "seats": 4,
        "air": 44678,
        "categoryRank": 22
      },
      {
        "category": "Nomadic Tribes (D) of Maharashtra (NTD-MH)",
        "group": "vertical",
        "seats": 2,
        "air": 8733,
        "categoryRank": 4
      },
      {
        "category": "Special Backward Class of Maharashtra (SBC-MH)",
        "group": "vertical",
        "seats": 2,
        "air": 18948,
        "categoryRank": 10
      },
      {
        "category": "EWS of Maharashtra (EWS-MH)",
        "group": "vertical",
        "seats": 12,
        "air": 13048,
        "categoryRank": 46
      },
      {
        "category": "Socially & Educationally Backward category (SEBC) (SEBC-MH)",
        "group": "vertical",
        "seats": 9,
        "air": 54989,
        "categoryRank": 50
      },
      {
        "category": "Person With Disability (PWD)",
        "group": "horizontal",
        "seats": 6,
        "air": 45078,
        "categoryRank": 200
      },
      {
        "category": "Women (W)",
        "group": "horizontal",
        "seats": 36,
        "air": null,
        "categoryRank": null,
        "note": "met"
      },
      {
        "category": "Wards of Ex Servicemen/ Defence Personnel (XS-MH)",
        "group": "horizontal",
        "seats": 6,
        "air": 16727,
        "categoryRank": 432
      }
    ],
    "lawSlug": "mnlu-nagpur"
  },
  {
    "id": "nusrl-ranchi-ba-llb-hons",
    "nlu": "NUSRL Ranchi",
    "name": "National University of Study and Research in Law (NUSRL), Ranchi",
    "course": "BA LLB (Hons.)",
    "firstList": "https://s3.ap-south-1.amazonaws.com/files2026.consortiumofnlus.ac.in/list1/UG-NationalUniversityofStudyandResearchinLawNUSRLRanchiBALLBHons-2026.pdf",
    "finalList": "https://s3.ap-south-1.amazonaws.com/files2026.consortiumofnlus.ac.in/list5/UG-NationalUniversityofStudyandResearchinLawNUSRLRanchiBALLBHons-2026.pdf",
    "generalFirst": 1297,
    "generalFinal": 1440,
    "final": [
      {
        "category": "General (General)",
        "group": "vertical",
        "seats": 30,
        "air": 1440,
        "categoryRank": 1440
      },
      {
        "category": "Scheduled Caste (SC)",
        "group": "vertical",
        "seats": 9,
        "air": 11301,
        "categoryRank": 394
      },
      {
        "category": "Scheduled Tribe (ST)",
        "group": "vertical",
        "seats": 5,
        "air": 18632,
        "categoryRank": 216
      },
      {
        "category": "Other Backward Class (OBC)",
        "group": "vertical",
        "seats": 16,
        "air": 2829,
        "categoryRank": 360
      },
      {
        "category": "J & K Residents (JKRES)",
        "group": "vertical",
        "seats": 2,
        "air": 2074,
        "categoryRank": 16
      },
      {
        "category": "General Category of Jharkhand (GC-JD)",
        "group": "vertical",
        "seats": 30,
        "air": 5339,
        "categoryRank": 73
      },
      {
        "category": "Scheduled Caste of Jharkhand (SC-JD)",
        "group": "vertical",
        "seats": 6,
        "air": 21085,
        "categoryRank": 11
      },
      {
        "category": "Scheduled Tribe of Jharkhand (ST-JD)",
        "group": "vertical",
        "seats": 16,
        "air": 36345,
        "categoryRank": 41
      },
      {
        "category": "Backward Classes of Jharkhand (BC-JD)",
        "group": "vertical",
        "seats": 3,
        "air": 7436,
        "categoryRank": 16
      },
      {
        "category": "Extremely Backward Classes of Jharkhand (EBC-JD)",
        "group": "vertical",
        "seats": 5,
        "air": 11214,
        "categoryRank": 10
      },
      {
        "category": "Economically Weaker Section (EWS)",
        "group": "vertical",
        "seats": 6,
        "air": 2459,
        "categoryRank": 171
      },
      {
        "category": "EWS of Jharkhand (EWS-JD)",
        "group": "vertical",
        "seats": 6,
        "air": 8219,
        "categoryRank": 13
      },
      {
        "category": "Person With Disability (PWD)",
        "group": "horizontal",
        "seats": 3,
        "air": 40350,
        "categoryRank": 170
      },
      {
        "category": "Person With Disability of Jharkhand (PWD-JD)",
        "group": "horizontal",
        "seats": 3,
        "air": 58645,
        "categoryRank": 7
      }
    ],
    "lawSlug": "nusrl-ranchi"
  },
  {
    "id": "mnlu-nagpur-bba-llb-hons",
    "nlu": "MNLU Nagpur",
    "name": "Maharashtra National Law University (MNLU), Nagpur",
    "course": "BBA LLB (Hons.)",
    "firstList": "https://s3.ap-south-1.amazonaws.com/files2026.consortiumofnlus.ac.in/list1/UG-MaharashtraNationalLawUniversityMNLUNagpurBBALLBHonours-2026.pdf",
    "finalList": "https://s3.ap-south-1.amazonaws.com/files2026.consortiumofnlus.ac.in/list5/UG-MaharashtraNationalLawUniversityMNLUNagpurBBALLBHonours-2026.pdf",
    "generalFirst": 1307,
    "generalFinal": 1491,
    "final": [
      {
        "category": "General (General)",
        "group": "vertical",
        "seats": 17,
        "air": 1491,
        "categoryRank": 1491
      },
      {
        "category": "Scheduled Caste of Maharashtra (SC-MH)",
        "group": "vertical",
        "seats": 11,
        "air": 27895,
        "categoryRank": 117
      },
      {
        "category": "Scheduled Tribe of Maharashtra (ST-MH)",
        "group": "vertical",
        "seats": 1,
        "air": 66593,
        "categoryRank": 65
      },
      {
        "category": "Denotified Tribes (A) of Maharashtra (DTA-MH)",
        "group": "vertical",
        "seats": 2,
        "air": 69981,
        "categoryRank": 31
      },
      {
        "category": "Nomadic Tribes (B) of Maharashtra (NTB-MH)",
        "group": "vertical",
        "seats": 2,
        "air": 37834,
        "categoryRank": 17
      },
      {
        "category": "Nomadic Tribes (C) of Maharashtra (NTC-MH)",
        "group": "vertical",
        "seats": 2,
        "air": 41487,
        "categoryRank": 16
      },
      {
        "category": "Nomadic Tribes (D) of Maharashtra (NTD-MH)",
        "group": "vertical",
        "seats": 1,
        "air": 17493,
        "categoryRank": 8
      },
      {
        "category": "Special Backward Class of Maharashtra (SBC-MH)",
        "group": "vertical",
        "seats": 1,
        "air": 15904,
        "categoryRank": 7
      },
      {
        "category": "Other Backward Class of Maharashtra (OBC-MH)",
        "group": "vertical",
        "seats": 14,
        "air": 18678,
        "categoryRank": 126
      },
      {
        "category": "EWS of Maharashtra (EWS-MH)",
        "group": "vertical",
        "seats": 6,
        "air": 13387,
        "categoryRank": 51
      },
      {
        "category": "Socially & Educationally Backward category (SEBC) (SEBC-MH)",
        "group": "vertical",
        "seats": 3,
        "air": 40663,
        "categoryRank": 37
      },
      {
        "category": "Person With Disability (PWD)",
        "group": "horizontal",
        "seats": 3,
        "air": 42909,
        "categoryRank": 184
      },
      {
        "category": "Women (W)",
        "group": "horizontal",
        "seats": 18,
        "air": null,
        "categoryRank": null,
        "note": "met"
      },
      {
        "category": "Wards of Ex Servicemen/ Defence Personnel (XS-MH)",
        "group": "horizontal",
        "seats": 3,
        "air": 24932,
        "categoryRank": 627
      }
    ],
    "lawSlug": "mnlu-nagpur"
  },
  {
    "id": "nusrl-ranchi-bba-llb-hons",
    "nlu": "NUSRL Ranchi",
    "name": "National University of Study and Research in Law (NUSRL), Ranchi",
    "course": "BBA LLB (Hons.)",
    "firstList": "https://s3.ap-south-1.amazonaws.com/files2026.consortiumofnlus.ac.in/list1/UG-NationalUniversityofStudyandResearchinLawNUSRLRanchiBBALLBHons-2026.pdf",
    "finalList": "https://s3.ap-south-1.amazonaws.com/files2026.consortiumofnlus.ac.in/list5/UG-NationalUniversityofStudyandResearchinLawNUSRLRanchiBBALLBHons-2026.pdf",
    "generalFirst": 1356,
    "generalFinal": 1543,
    "final": [
      {
        "category": "General (General)",
        "group": "vertical",
        "seats": 15,
        "air": 1543,
        "categoryRank": 1543
      },
      {
        "category": "Scheduled Caste (SC)",
        "group": "vertical",
        "seats": 5,
        "air": 11863,
        "categoryRank": 425
      },
      {
        "category": "Scheduled Tribe (ST)",
        "group": "vertical",
        "seats": 2,
        "air": 22575,
        "categoryRank": 285
      },
      {
        "category": "Other Backward Class (OBC)",
        "group": "vertical",
        "seats": 8,
        "air": 2963,
        "categoryRank": 384
      },
      {
        "category": "J & K Residents (JKRES)",
        "group": "vertical",
        "seats": 1,
        "air": 2613,
        "categoryRank": 20
      },
      {
        "category": "General Category of Jharkhand (GC-JD)",
        "group": "vertical",
        "seats": 15,
        "air": 7308,
        "categoryRank": 111
      },
      {
        "category": "Scheduled Caste of Jharkhand (SC-JD)",
        "group": "vertical",
        "seats": 3,
        "air": 23611,
        "categoryRank": 13
      },
      {
        "category": "Scheduled Tribe of Jharkhand (ST-JD)",
        "group": "vertical",
        "seats": 8,
        "air": 44859,
        "categoryRank": 70
      },
      {
        "category": "Backward Classes of Jharkhand (BC-JD)",
        "group": "vertical",
        "seats": 2,
        "air": 8160,
        "categoryRank": 20
      },
      {
        "category": "Extremely Backward Classes of Jharkhand (EBC-JD)",
        "group": "vertical",
        "seats": 2,
        "air": 11465,
        "categoryRank": 11
      },
      {
        "category": "Economically Weaker Section (EWS)",
        "group": "vertical",
        "seats": 3,
        "air": 2217,
        "categoryRank": 152
      },
      {
        "category": "EWS of Jharkhand (EWS-JD)",
        "group": "vertical",
        "seats": 3,
        "air": 10954,
        "categoryRank": 17
      },
      {
        "category": "Person With Disability (PWD)",
        "group": "horizontal",
        "seats": 1,
        "air": 42302,
        "categoryRank": 180
      },
      {
        "category": "Person With Disability of Jharkhand (PWD-JD)",
        "group": "horizontal",
        "seats": 1,
        "air": 48536,
        "categoryRank": 3
      }
    ],
    "lawSlug": "nusrl-ranchi"
  },
  {
    "id": "tnnlu-tiruchirappalli-ba-llb-hons",
    "nlu": "TNNLU Tiruchirappalli",
    "name": "Tamil Nadu National Law University (TNNLU), Tiruchirappalli",
    "course": "BA LLB (Hons.)",
    "firstList": "https://s3.ap-south-1.amazonaws.com/files2026.consortiumofnlus.ac.in/list1/UG-TamilNaduNationalLawUniversityTNNLUTiruchirappalliBALLBHons-2026.pdf",
    "finalList": "https://s3.ap-south-1.amazonaws.com/files2026.consortiumofnlus.ac.in/list5/UG-TamilNaduNationalLawUniversityTNNLUTiruchirappalliBALLBHons-2026.pdf",
    "generalFirst": 1370,
    "generalFinal": 1552,
    "final": [
      {
        "category": "General (General)",
        "group": "vertical",
        "seats": 9,
        "air": 1552,
        "categoryRank": 1552
      },
      {
        "category": "Scheduled Caste (SC)",
        "group": "vertical",
        "seats": 6,
        "air": 12433,
        "categoryRank": 448
      },
      {
        "category": "General Category of Tamil Nadu (GC-TN)",
        "group": "vertical",
        "seats": 8,
        "air": 2992,
        "categoryRank": 63
      },
      {
        "category": "Scheduled Caste (Arunthathiyars) of Tamil Nadu (SCA-TN)",
        "group": "vertical",
        "seats": 1,
        "air": 30377,
        "categoryRank": 3
      },
      {
        "category": "Scheduled Caste (Others) of Tamil Nadu (SCO-TN)",
        "group": "vertical",
        "seats": 4,
        "air": 16038,
        "categoryRank": 12
      },
      {
        "category": "Backward Class (other than Backward Classes Muslims) of Tamil Nadu (BCO-TN)",
        "group": "vertical",
        "seats": 6,
        "air": 6027,
        "categoryRank": 35
      },
      {
        "category": "Backward Class (Muslim) of Tamil Nadu (BCM-TN)",
        "group": "vertical",
        "seats": 1,
        "air": 7083,
        "categoryRank": 3
      },
      {
        "category": "Most Backward Class and Denotified Communities of Tamil Nadu (MBC-DNC-TN)",
        "group": "vertical",
        "seats": 5,
        "air": 8998,
        "categoryRank": 19
      },
      {
        "category": "Other Backward Class (OBC)",
        "group": "vertical",
        "seats": 14,
        "air": 3252,
        "categoryRank": 438
      },
      {
        "category": "Wards of Kashmiri Migrants / Kashmiri Pandits / Kashmiri Hindu Families (Non-Migrants) (WKM-KP-KHF)",
        "group": "vertical",
        "seats": 1,
        "air": 4846,
        "categoryRank": 7
      },
      {
        "category": "Tamilnadu B.C(O) Government School Student Quota (GSSQ- BCO-TN)",
        "group": "vertical",
        "seats": 1,
        "air": 8509,
        "categoryRank": 1
      },
      {
        "category": "Tamilnadu ST-TN Government School Student Quota (GSSQ- ST-TN)",
        "group": "vertical",
        "seats": 1,
        "air": 57929,
        "categoryRank": 2
      },
      {
        "category": "Person With Disability (PWD)",
        "group": "horizontal",
        "seats": 2,
        "air": 24257,
        "categoryRank": 112
      },
      {
        "category": "Person With Disability of Tamil Nadu (PWD-TN)",
        "group": "horizontal",
        "seats": 1,
        "air": 43806,
        "categoryRank": 7
      },
      {
        "category": "Eminent Sports Persons of Tamilnadu (ESP-TN)",
        "group": "horizontal",
        "seats": 1,
        "air": 3636,
        "categoryRank": 2
      },
      {
        "category": "Sons/ daughters of Ex-servicemen of Tamilnadu (XS-TN)",
        "group": "horizontal",
        "seats": 1,
        "air": null,
        "categoryRank": null,
        "note": "met"
      }
    ]
  },
  {
    "id": "tnnlu-tiruchirappalli-bcom-llb-hons",
    "nlu": "TNNLU Tiruchirappalli",
    "name": "Tamil Nadu National Law University (TNNLU), Tiruchirappalli",
    "course": "BCom LLB (Hons.)",
    "firstList": "https://s3.ap-south-1.amazonaws.com/files2026.consortiumofnlus.ac.in/list1/UG-TamilNaduNationalLawUniversityTNNLUTiruchirappalliBComLLBHons-2026.pdf",
    "finalList": "https://s3.ap-south-1.amazonaws.com/files2026.consortiumofnlus.ac.in/list5/UG-TamilNaduNationalLawUniversityTNNLUTiruchirappalliBComLLBHons-2026.pdf",
    "generalFirst": 1517,
    "generalFinal": 1734,
    "final": [
      {
        "category": "General (General)",
        "group": "vertical",
        "seats": 9,
        "air": 1734,
        "categoryRank": 1734
      },
      {
        "category": "Scheduled Caste (SC)",
        "group": "vertical",
        "seats": 5,
        "air": 13393,
        "categoryRank": 491
      },
      {
        "category": "Scheduled Tribe (ST)",
        "group": "vertical",
        "seats": 1,
        "air": 19158,
        "categoryRank": 222
      },
      {
        "category": "General Category of Tamil Nadu (GC-TN)",
        "group": "vertical",
        "seats": 8,
        "air": 6530,
        "categoryRank": 109
      },
      {
        "category": "Scheduled Caste (Others) of Tamil Nadu (SCO-TN)",
        "group": "vertical",
        "seats": 3,
        "air": 18231,
        "categoryRank": 16
      },
      {
        "category": "Backward Class (other than Backward Classes Muslims) of Tamil Nadu (BCO-TN)",
        "group": "vertical",
        "seats": 7,
        "air": 8170,
        "categoryRank": 50
      },
      {
        "category": "Backward Class (Muslim) of Tamil Nadu (BCM-TN)",
        "group": "vertical",
        "seats": 1,
        "air": 8619,
        "categoryRank": 5
      },
      {
        "category": "Most Backward Class and Denotified Communities of Tamil Nadu (MBC-DNC-TN)",
        "group": "vertical",
        "seats": 6,
        "air": 10494,
        "categoryRank": 24
      },
      {
        "category": "Other Backward Class (OBC)",
        "group": "vertical",
        "seats": 14,
        "air": 3889,
        "categoryRank": 557
      },
      {
        "category": "Wards of Kashmiri Migrants / Kashmiri Pandits / Kashmiri Hindu Families (Non-Migrants) (WKM-KP-KHF)",
        "group": "vertical",
        "seats": 1,
        "air": 15454,
        "categoryRank": 20
      },
      {
        "category": "Tamilnadu S.C(O) Government School Student Quota (GSSQ- SCO-TN)",
        "group": "vertical",
        "seats": 1,
        "air": 43754,
        "categoryRank": 18
      },
      {
        "category": "Tamilnadu S.C(A) Government School Student Quota (GSSQ- SCA-TN)",
        "group": "vertical",
        "seats": 1,
        "air": 29484,
        "categoryRank": 2
      },
      {
        "category": "Person With Disability (PWD)",
        "group": "horizontal",
        "seats": 1,
        "air": 29379,
        "categoryRank": 140
      },
      {
        "category": "Person With Disability of Tamil Nadu (PWD-TN)",
        "group": "horizontal",
        "seats": 2,
        "air": 45975,
        "categoryRank": 8
      },
      {
        "category": "Eminent Sports Persons of Tamilnadu (ESP-TN)",
        "group": "horizontal",
        "seats": 1,
        "air": null,
        "categoryRank": null,
        "note": "met"
      },
      {
        "category": "Sons/ daughters of Ex-servicemen of Tamilnadu (XS-TN)",
        "group": "horizontal",
        "seats": 1,
        "air": 19612,
        "categoryRank": 6
      }
    ]
  },
  {
    "id": "dbranlu-sonepat",
    "nlu": "DBRANLU Sonepat",
    "name": "National Law University (DBRANLU), Sonepat",
    "course": null,
    "firstList": "https://s3.ap-south-1.amazonaws.com/files2026.consortiumofnlus.ac.in/list1/UG-NationalLawUniversityDBRANLUSonepat-2026.pdf",
    "finalList": "https://s3.ap-south-1.amazonaws.com/files2026.consortiumofnlus.ac.in/list5/UG-NationalLawUniversityDBRANLUSonepat-2026.pdf",
    "generalFirst": 1665,
    "generalFinal": 1810,
    "final": [
      {
        "category": "General (General)",
        "group": "vertical",
        "seats": 41,
        "air": 1810,
        "categoryRank": 1810
      },
      {
        "category": "Scheduled Caste (SC)",
        "group": "vertical",
        "seats": 14,
        "air": 13130,
        "categoryRank": 485
      },
      {
        "category": "Scheduled Tribe (ST)",
        "group": "vertical",
        "seats": 7,
        "air": 20400,
        "categoryRank": 244
      },
      {
        "category": "Economically Weaker Section (EWS)",
        "group": "vertical",
        "seats": 4,
        "air": 2717,
        "categoryRank": 195
      },
      {
        "category": "Ward of Land owners of RGEC [WL] (WLRGEC-HR)",
        "group": "vertical",
        "seats": 6,
        "air": null,
        "categoryRank": null,
        "note": "none"
      },
      {
        "category": "General Category of Haryana (GC-HR)",
        "group": "vertical",
        "seats": 13,
        "air": 2493,
        "categoryRank": 144
      },
      {
        "category": "EWS of Haryana (EWS-HR)",
        "group": "vertical",
        "seats": 1,
        "air": 3208,
        "categoryRank": 16
      },
      {
        "category": "Scheduled Caste of Haryana (SC-HR)",
        "group": "vertical",
        "seats": 2,
        "air": 14800,
        "categoryRank": 27
      },
      {
        "category": "Deprived Scheduled Castes of Haryana (DSC-HR)",
        "group": "vertical",
        "seats": 2,
        "air": 17707,
        "categoryRank": 7
      },
      {
        "category": "BC-A of Haryana (BC-A-HR)",
        "group": "vertical",
        "seats": 4,
        "air": 5377,
        "categoryRank": 13
      },
      {
        "category": "BC-B of Haryana (BC-B-HR)",
        "group": "vertical",
        "seats": 2,
        "air": 4759,
        "categoryRank": 27
      },
      {
        "category": "Other Backward Class (OBC)",
        "group": "vertical",
        "seats": 24,
        "air": 3780,
        "categoryRank": 533
      },
      {
        "category": "Person With Disability (PWD)",
        "group": "horizontal",
        "seats": 2,
        "air": 34281,
        "categoryRank": 157
      },
      {
        "category": "Person With Disability of Haryana (PWD-HR)",
        "group": "horizontal",
        "seats": 1,
        "air": 52923,
        "categoryRank": 10
      },
      {
        "category": "PWD Scheduled Tribe (PWD-ST)",
        "group": "horizontal",
        "seats": 1,
        "air": 71502,
        "categoryRank": 11
      },
      {
        "category": "PWD Other Backward Caste (PWD-OBC)",
        "group": "horizontal",
        "seats": 1,
        "air": 56306,
        "categoryRank": 48
      },
      {
        "category": "Person With Disability of WLRGEC of Haryana (PWD-WLRGEC- HR)",
        "group": "horizontal",
        "seats": 1,
        "air": null,
        "categoryRank": null,
        "note": "met"
      }
    ]
  },
  {
    "id": "mnlu-chhatrapati-sambhajinagar-ba-llb-hons",
    "nlu": "MNLU Chhatrapati Sambhajinagar",
    "name": "Maharashtra National Law University (MNLU), Chhatrapati Sambhajinagar",
    "course": "BA LLB (Hons.)",
    "firstList": "https://s3.ap-south-1.amazonaws.com/files2026.consortiumofnlus.ac.in/list1/UG-MaharashtraNationalLawUniversityMNLUChhatrapatiSambhajinagarBALLBHons-2026.pdf",
    "finalList": "https://s3.ap-south-1.amazonaws.com/files2026.consortiumofnlus.ac.in/list5/UG-MaharashtraNationalLawUniversityMNLUChhatrapatiSambhajinagarBALLBHons-2026.pdf",
    "generalFirst": 1518,
    "generalFinal": 1820,
    "final": [
      {
        "category": "General (General)",
        "group": "vertical",
        "seats": 17,
        "air": 1820,
        "categoryRank": 1820
      },
      {
        "category": "EWS of Maharashtra (EWS-MH)",
        "group": "vertical",
        "seats": 6,
        "air": 17325,
        "categoryRank": 67
      },
      {
        "category": "Scheduled Caste of Maharashtra (SC-MH)",
        "group": "vertical",
        "seats": 8,
        "air": 25855,
        "categoryRank": 108
      },
      {
        "category": "Scheduled Tribe of Maharashtra (ST-MH)",
        "group": "vertical",
        "seats": 4,
        "air": 60165,
        "categoryRank": 53
      },
      {
        "category": "Other Backward Class of Maharashtra (OBC-MH)",
        "group": "vertical",
        "seats": 11,
        "air": 16290,
        "categoryRank": 104
      },
      {
        "category": "Denotified Tribes (A) of Maharashtra (DTA-MH)",
        "group": "vertical",
        "seats": 2,
        "air": 38256,
        "categoryRank": 11
      },
      {
        "category": "Nomadic Tribes (B) of Maharashtra (NTB-MH)",
        "group": "vertical",
        "seats": 2,
        "air": 42333,
        "categoryRank": 24
      },
      {
        "category": "Nomadic Tribes (C) of Maharashtra (NTC-MH)",
        "group": "vertical",
        "seats": 2,
        "air": 64833,
        "categoryRank": 37
      },
      {
        "category": "Nomadic Tribes (D) of Maharashtra (NTD-MH)",
        "group": "vertical",
        "seats": 1,
        "air": 12038,
        "categoryRank": 5
      },
      {
        "category": "Special Backward Class of Maharashtra (SBC-MH)",
        "group": "vertical",
        "seats": 1,
        "air": 18365,
        "categoryRank": 9
      },
      {
        "category": "Socially & Educationally Backward category (SEBC) (SEBC-MH)",
        "group": "vertical",
        "seats": 6,
        "air": 47792,
        "categoryRank": 43
      },
      {
        "category": "Women (W)",
        "group": "horizontal",
        "seats": 18,
        "air": null,
        "categoryRank": null,
        "note": "met"
      },
      {
        "category": "Wards of Ex Servicemen/ Defence Personnel (XS-MH)",
        "group": "horizontal",
        "seats": 3,
        "air": 36336,
        "categoryRank": 866
      },
      {
        "category": "Person With Disability of Maharashtra (PWD-MH)",
        "group": "horizontal",
        "seats": 3,
        "air": 42450,
        "categoryRank": 23
      },
      {
        "category": "Orphan of MH (OR-MH)",
        "group": "horizontal",
        "seats": 1,
        "air": 11966,
        "categoryRank": 1
      }
    ]
  },
  {
    "id": "nluja-assam",
    "nlu": "NLUJA Assam",
    "name": "National Law University and Judicial Academy (NLUJA), Assam",
    "course": null,
    "firstList": "https://s3.ap-south-1.amazonaws.com/files2026.consortiumofnlus.ac.in/list1/UG-NationalLawUniversityandJudicialAcademyNLUJAAssam-2026.pdf",
    "finalList": "https://s3.ap-south-1.amazonaws.com/files2026.consortiumofnlus.ac.in/list5/UG-NationalLawUniversityandJudicialAcademyNLUJAAssam-2026.pdf",
    "generalFirst": 1764,
    "generalFinal": 2049,
    "final": [
      {
        "category": "General (General)",
        "group": "vertical",
        "seats": 60,
        "air": 2049,
        "categoryRank": 2049
      },
      {
        "category": "Scheduled Caste of Assam (SC-AS)",
        "group": "vertical",
        "seats": 9,
        "air": 39512,
        "categoryRank": 19
      },
      {
        "category": "OBC (NCL)/MOBC (NCL) of Assam (OBC-AS)",
        "group": "vertical",
        "seats": 16,
        "air": 25088,
        "categoryRank": 23
      },
      {
        "category": "Wards of Defense Personnel posted in Assam (WDP-AS)",
        "group": "vertical",
        "seats": 6,
        "air": 71798,
        "categoryRank": 100
      },
      {
        "category": "EWS of Assam (EWS-AS)",
        "group": "vertical",
        "seats": 6,
        "air": 18104,
        "categoryRank": 9
      },
      {
        "category": "Scheduled Caste (SC)",
        "group": "vertical",
        "seats": 9,
        "air": 12828,
        "categoryRank": 467
      },
      {
        "category": "Scheduled Tribe (ST)",
        "group": "vertical",
        "seats": 5,
        "air": 21460,
        "categoryRank": 263
      },
      {
        "category": "Other Backward Class (OBC)",
        "group": "vertical",
        "seats": 16,
        "air": 3865,
        "categoryRank": 550
      },
      {
        "category": "Economically Weaker Section (EWS)",
        "group": "vertical",
        "seats": 6,
        "air": 3078,
        "categoryRank": 227
      },
      {
        "category": "Wards of J &K Migrants (WJKM)",
        "group": "vertical",
        "seats": 6,
        "air": 16729,
        "categoryRank": 23
      },
      {
        "category": "ST (Plains/Hills) of Assam (ST-AS)",
        "group": "vertical",
        "seats": 5,
        "air": 34823,
        "categoryRank": 16
      },
      {
        "category": "Person With Disability (PWD)",
        "group": "horizontal",
        "seats": 6,
        "air": 50672,
        "categoryRank": 234
      },
      {
        "category": "Permanent Residents of Assam (GC-AS)",
        "group": "horizontal",
        "seats": 8,
        "air": 3519,
        "categoryRank": 14
      }
    ]
  },
  {
    "id": "mnlu-chhatrapati-sambhajinagar-bba-llb-hons",
    "nlu": "MNLU Chhatrapati Sambhajinagar",
    "name": "Maharashtra National Law University (MNLU), Chhatrapati Sambhajinagar",
    "course": "BBA LLB (Hons.)",
    "firstList": "https://s3.ap-south-1.amazonaws.com/files2026.consortiumofnlus.ac.in/list1/UG-MaharashtraNationalLawUniversityMNLUChhatrapatiSambhajinagarBBALLBHons-2026.pdf",
    "finalList": "https://s3.ap-south-1.amazonaws.com/files2026.consortiumofnlus.ac.in/list5/UG-MaharashtraNationalLawUniversityMNLUChhatrapatiSambhajinagarBBALLBHons-2026.pdf",
    "generalFirst": 1770,
    "generalFinal": 2058,
    "final": [
      {
        "category": "General (General)",
        "group": "vertical",
        "seats": 17,
        "air": 2058,
        "categoryRank": 2058
      },
      {
        "category": "EWS of Maharashtra (EWS-MH)",
        "group": "vertical",
        "seats": 6,
        "air": 16479,
        "categoryRank": 61
      },
      {
        "category": "Scheduled Caste of Maharashtra (SC-MH)",
        "group": "vertical",
        "seats": 8,
        "air": 28567,
        "categoryRank": 121
      },
      {
        "category": "Scheduled Tribe of Maharashtra (ST-MH)",
        "group": "vertical",
        "seats": 4,
        "air": 55620,
        "categoryRank": 44
      },
      {
        "category": "Other Backward Class of Maharashtra (OBC-MH)",
        "group": "vertical",
        "seats": 11,
        "air": 19125,
        "categoryRank": 131
      },
      {
        "category": "Denotified Tribes (A) of Maharashtra (DTA-MH)",
        "group": "vertical",
        "seats": 2,
        "air": 54356,
        "categoryRank": 17
      },
      {
        "category": "Nomadic Tribes (B) of Maharashtra (NTB-MH)",
        "group": "vertical",
        "seats": 2,
        "air": 55230,
        "categoryRank": 32
      },
      {
        "category": "Nomadic Tribes (C) of Maharashtra (NTC-MH)",
        "group": "vertical",
        "seats": 2,
        "air": 44180,
        "categoryRank": 21
      },
      {
        "category": "Nomadic Tribes (D) of Maharashtra (NTD-MH)",
        "group": "vertical",
        "seats": 1,
        "air": 12976,
        "categoryRank": 6
      },
      {
        "category": "Special Backward Class of Maharashtra (SBC-MH)",
        "group": "vertical",
        "seats": 1,
        "air": 13922,
        "categoryRank": 6
      },
      {
        "category": "Socially & Educationally Backward category (SEBC) (SEBC-MH)",
        "group": "vertical",
        "seats": 6,
        "air": 64816,
        "categoryRank": 61
      },
      {
        "category": "Women (W)",
        "group": "horizontal",
        "seats": 18,
        "air": null,
        "categoryRank": null,
        "note": "met"
      },
      {
        "category": "Wards of Ex Servicemen/ Defence Personnel (XS-MH)",
        "group": "horizontal",
        "seats": 3,
        "air": 37288,
        "categoryRank": 894
      },
      {
        "category": "Person With Disability of Maharashtra (PWD-MH)",
        "group": "horizontal",
        "seats": 3,
        "air": 69607,
        "categoryRank": 29
      },
      {
        "category": "Orphan of MH (OR-MH)",
        "group": "horizontal",
        "seats": 1,
        "air": 60934,
        "categoryRank": 7
      }
    ]
  },
  {
    "id": "hpnlu-shimla-ba-llb-hons",
    "nlu": "HPNLU Shimla",
    "name": "Himachal Pradesh National Law University (HPNLU), Shimla",
    "course": "BA LLB (Hons.)",
    "firstList": "https://s3.ap-south-1.amazonaws.com/files2026.consortiumofnlus.ac.in/list1/UG-HimachalPradeshNationalLawUniversityHPNLUShimlaBALLBHons-2026.pdf",
    "finalList": "https://s3.ap-south-1.amazonaws.com/files2026.consortiumofnlus.ac.in/list5/UG-HimachalPradeshNationalLawUniversityHPNLUShimlaBALLBHons-2026.pdf",
    "generalFirst": 1824,
    "generalFinal": 2108,
    "final": [
      {
        "category": "General (General)",
        "group": "vertical",
        "seats": 92,
        "air": 2108,
        "categoryRank": 2108
      },
      {
        "category": "Scheduled Caste (SC)",
        "group": "vertical",
        "seats": 18,
        "air": 12661,
        "categoryRank": 458
      },
      {
        "category": "Scheduled Tribe (ST)",
        "group": "vertical",
        "seats": 10,
        "air": 22118,
        "categoryRank": 274
      },
      {
        "category": "Economically Weaker Section (EWS)",
        "group": "vertical",
        "seats": 9,
        "air": 3188,
        "categoryRank": 239
      },
      {
        "category": "EWS of Himachal Pradesh (EWS-HP)",
        "group": "vertical",
        "seats": 3,
        "air": 39239,
        "categoryRank": 16
      },
      {
        "category": "Person With Disability (PWD)",
        "group": "horizontal",
        "seats": 6,
        "air": 52142,
        "categoryRank": 240
      },
      {
        "category": "Himachal Pradesh Domicile (GC-HP)",
        "group": "horizontal",
        "seats": 23,
        "air": 12336,
        "categoryRank": 63
      },
      {
        "category": "Wards of Serving/Retired/Defence Personnel (WSRD-HP)",
        "group": "horizontal",
        "seats": 6,
        "air": 2762,
        "categoryRank": 80
      },
      {
        "category": "SC of Himachal Pradesh (SC-HP)",
        "group": "horizontal",
        "seats": 5,
        "air": 22230,
        "categoryRank": 15
      },
      {
        "category": "ST of Himachal Pradesh (ST-HP)",
        "group": "horizontal",
        "seats": 2,
        "air": 42966,
        "categoryRank": 21
      }
    ]
  },
  {
    "id": "hpnlu-shimla-bba-llb-hons",
    "nlu": "HPNLU Shimla",
    "name": "Himachal Pradesh National Law University (HPNLU), Shimla",
    "course": "BBA LLB (Hons.)",
    "firstList": "https://s3.ap-south-1.amazonaws.com/files2026.consortiumofnlus.ac.in/list1/UG-HimachalPradeshNationalLawUniversityHPNLUShimlaBBALLBHons-2026.pdf",
    "finalList": "https://s3.ap-south-1.amazonaws.com/files2026.consortiumofnlus.ac.in/list5/UG-HimachalPradeshNationalLawUniversityHPNLUShimlaBBALLBHons-2026.pdf",
    "generalFirst": 1871,
    "generalFinal": 2275,
    "final": [
      {
        "category": "General (General)",
        "group": "vertical",
        "seats": 46,
        "air": 2275,
        "categoryRank": 2275
      },
      {
        "category": "Scheduled Caste (SC)",
        "group": "vertical",
        "seats": 9,
        "air": 13896,
        "categoryRank": 526
      },
      {
        "category": "Scheduled Tribe (ST)",
        "group": "vertical",
        "seats": 5,
        "air": 23985,
        "categoryRank": 316
      },
      {
        "category": "Economically Weaker Section (EWS)",
        "group": "vertical",
        "seats": 5,
        "air": 3271,
        "categoryRank": 249
      },
      {
        "category": "EWS of Himachal Pradesh (EWS-HP)",
        "group": "vertical",
        "seats": 1,
        "air": 40483,
        "categoryRank": 18
      },
      {
        "category": "Person With Disability (PWD)",
        "group": "horizontal",
        "seats": 3,
        "air": 50604,
        "categoryRank": 233
      },
      {
        "category": "Himachal Pradesh Domicile (GC-HP)",
        "group": "horizontal",
        "seats": 12,
        "air": 16712,
        "categoryRank": 94
      },
      {
        "category": "Wards of Serving/Retired/Defence Personnel (WSRD-HP)",
        "group": "horizontal",
        "seats": 3,
        "air": 2850,
        "categoryRank": 81
      },
      {
        "category": "SC of Himachal Pradesh (SC-HP)",
        "group": "horizontal",
        "seats": 2,
        "air": 36836,
        "categoryRank": 29
      },
      {
        "category": "ST of Himachal Pradesh (ST-HP)",
        "group": "horizontal",
        "seats": 1,
        "air": 40103,
        "categoryRank": 18
      }
    ]
  },
  {
    "id": "nlu-tripura",
    "nlu": "NLU Tripura",
    "name": "National Law University Tripura (NLUT), Agartala",
    "course": null,
    "firstList": "https://s3.ap-south-1.amazonaws.com/files2026.consortiumofnlus.ac.in/list1/UG-NationalLawUniversityTripuraNLUTAgartala-2026.pdf",
    "finalList": "https://s3.ap-south-1.amazonaws.com/files2026.consortiumofnlus.ac.in/list5/UG-NationalLawUniversityTripuraNLUTAgartala-2026.pdf",
    "generalFirst": 2015,
    "generalFinal": 2410,
    "final": [
      {
        "category": "General (General)",
        "group": "vertical",
        "seats": 31,
        "air": 2410,
        "categoryRank": 2410
      },
      {
        "category": "Scheduled Caste of Tripura (SC-TR)",
        "group": "vertical",
        "seats": 12,
        "air": 70385,
        "categoryRank": 37
      },
      {
        "category": "Scheduled Tribe of Tripura (ST-TR)",
        "group": "vertical",
        "seats": 17,
        "air": 68937,
        "categoryRank": 49
      },
      {
        "category": "Person With Disability (PWD)",
        "group": "horizontal",
        "seats": 3,
        "air": 57642,
        "categoryRank": 270
      },
      {
        "category": "General Category of Tripura (GC-TR)",
        "group": "horizontal",
        "seats": 9,
        "air": 27203,
        "categoryRank": 26
      }
    ]
  },
  {
    "id": "iiuler-goa-ba-llb-hons",
    "nlu": "IIULER Goa",
    "name": "India International University of Legal Education and Research Goa",
    "course": "BA LLB (Hons.)",
    "firstList": "https://s3.ap-south-1.amazonaws.com/files2026.consortiumofnlus.ac.in/list1/UG-IndiaInternationalUniversityofLegalEducationandResearchGoaBALLBHons-2026.pdf",
    "finalList": "https://s3.ap-south-1.amazonaws.com/files2026.consortiumofnlus.ac.in/list5/UG-IndiaInternationalUniversityofLegalEducationandResearchGoaBALLBHons-2026.pdf",
    "generalFirst": 2127,
    "generalFinal": 2671,
    "final": [
      {
        "category": "General (General)",
        "group": "vertical",
        "seats": 61,
        "air": 2671,
        "categoryRank": 2671
      },
      {
        "category": "Scheduled Caste (SC)",
        "group": "vertical",
        "seats": 14,
        "air": 15315,
        "categoryRank": 603
      },
      {
        "category": "Scheduled Tribe (ST)",
        "group": "vertical",
        "seats": 7,
        "air": 25555,
        "categoryRank": 348
      },
      {
        "category": "Other Backward Class (OBC)",
        "group": "vertical",
        "seats": 26,
        "air": 4788,
        "categoryRank": 695
      },
      {
        "category": "Economically Weaker Section (EWS)",
        "group": "vertical",
        "seats": 10,
        "air": 3512,
        "categoryRank": 283
      },
      {
        "category": "General Category of Goa (GC-GA)",
        "group": "vertical",
        "seats": 12,
        "air": 72430,
        "categoryRank": 113
      },
      {
        "category": "Scheduled Caste of Goa (SC-GA)",
        "group": "vertical",
        "seats": 0,
        "air": null,
        "categoryRank": null,
        "note": "none"
      },
      {
        "category": "Scheduled Tribe of Goa (ST-GA)",
        "group": "vertical",
        "seats": 0,
        "air": null,
        "categoryRank": null,
        "note": "none"
      },
      {
        "category": "Other Backward Class of Goa (OBC-GA)",
        "group": "horizontal",
        "seats": 0,
        "air": null,
        "categoryRank": null,
        "note": "none"
      },
      {
        "category": "Person With Disability (PWD)",
        "group": "horizontal",
        "seats": 6,
        "air": 53596,
        "categoryRank": 253
      },
      {
        "category": "Women (W)",
        "group": "horizontal",
        "seats": 39,
        "air": null,
        "categoryRank": null,
        "note": "met"
      }
    ]
  },
  {
    "id": "iiuler-goa-bba-llb-hons",
    "nlu": "IIULER Goa",
    "name": "India International University of Legal Education and Research Goa",
    "course": "BBA LLB (Hons.)",
    "firstList": "https://s3.ap-south-1.amazonaws.com/files2026.consortiumofnlus.ac.in/list1/UG-IndiaInternationalUniversityofLegalEducationandResearchGoaBBALLBHons-2026.pdf",
    "finalList": "https://s3.ap-south-1.amazonaws.com/files2026.consortiumofnlus.ac.in/list5/UG-IndiaInternationalUniversityofLegalEducationandResearchGoaBBALLBHons-2026.pdf",
    "generalFirst": 2236,
    "generalFinal": 2802,
    "final": [
      {
        "category": "General (General)",
        "group": "vertical",
        "seats": 33,
        "air": 2802,
        "categoryRank": 2802
      },
      {
        "category": "Scheduled Caste (SC)",
        "group": "vertical",
        "seats": 7,
        "air": 15773,
        "categoryRank": 636
      },
      {
        "category": "Scheduled Tribe (ST)",
        "group": "vertical",
        "seats": 4,
        "air": 28638,
        "categoryRank": 410
      },
      {
        "category": "Other Backward Class (OBC)",
        "group": "vertical",
        "seats": 13,
        "air": 5170,
        "categoryRank": 761
      },
      {
        "category": "Economically Weaker Section (EWS)",
        "group": "vertical",
        "seats": 5,
        "air": 3873,
        "categoryRank": 311
      },
      {
        "category": "General Category of Goa (GC-GA)",
        "group": "vertical",
        "seats": 3,
        "air": 66116,
        "categoryRank": 91
      },
      {
        "category": "Scheduled Caste of Goa (SC-GA)",
        "group": "vertical",
        "seats": 0,
        "air": null,
        "categoryRank": null,
        "note": "none"
      },
      {
        "category": "Scheduled Tribe of Goa (ST-GA)",
        "group": "vertical",
        "seats": 0,
        "air": null,
        "categoryRank": null,
        "note": "none"
      },
      {
        "category": "Other Backward Class of Goa (OBC-GA)",
        "group": "horizontal",
        "seats": 0,
        "air": null,
        "categoryRank": null,
        "note": "none"
      },
      {
        "category": "Person With Disability (PWD)",
        "group": "horizontal",
        "seats": 3,
        "air": 60322,
        "categoryRank": 283
      },
      {
        "category": "Women (W)",
        "group": "horizontal",
        "seats": 20,
        "air": null,
        "categoryRank": null,
        "note": "met"
      }
    ]
  }
];
