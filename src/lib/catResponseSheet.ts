import { procounselApi } from "@/api/procounselApi";

/**
 * CAT score from the official response sheet link: the MBA API
 * (POST /mba/cat/response-sheet-score, procounsel-neet-api api/mba/response_sheet.py)
 * fetches the sheet from cdn.digialm.com, checks every response against the
 * provisional key in it and applies the official marking.
 */

export type QStatus = "correct" | "wrong" | "unattempted" | "no_key";

export interface TypeCounts {
  correct: number;
  wrong: number;
  unattempted: number;
}

export interface SheetSection {
  id: string;
  questions: number;
  attempted: number;
  correct: number;
  wrong: number;
  unattempted: number;
  noKey: number;
  mcq: TypeCounts;
  tita: TypeCounts;
  score: number;
  maxScore: number;
}

export interface SheetQuestion {
  number: number;
  section: string;
  type: "MCQ" | "TITA";
  response: string | null;
  key: string | null;
  status: QStatus;
  marks: number;
}

export interface SheetScore {
  sections: SheetSection[];
  total: SheetSection;
  questions: SheetQuestion[];
  notes: string[];
}

const SHEET_HOST = /^https?:\/\/([a-z0-9-]+\.)*digialm\.com\//i;

/** Same rule as the API, checked first so a wrong paste gets an answer at once. */
export function sheetLinkProblem(raw: string): string | null {
  const url = raw.trim();
  if (!url) return "Paste the link to your CAT response sheet.";
  if (!SHEET_HOST.test(url)) {
    return "This is not a CAT response sheet link. It should start with https://cdn.digialm.com/ (open your response sheet from iimcat.ac.in and copy the link from the address bar).";
  }
  return null;
}

export function scoreSheetLink(url: string): Promise<SheetScore> {
  return procounselApi.post<SheetScore>("/mba/cat/response-sheet-score", { url: url.trim() }, { timeout: 45000 }).then((r) => r.data);
}

