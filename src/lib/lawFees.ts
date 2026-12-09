import type { LawProgramme } from "@/data/lawColleges";
import { rupees } from "@/lib/partnerFacts";

/** "₹4 lakh a year", "₹18.4 lakh in total", or a pointer to the college when it publishes no fee. */
export function feeLine(p: LawProgramme): string {
  if (p.fee !== null) return `${rupees(p.fee)} ${p.feeBasis}`;
  if (p.feeTotal !== null) return `${rupees(p.feeTotal)} in total`;
  return "See the college website";
}

/** The whole-programme figure, shown under the yearly fee when both are known. */
export function feeTotalLine(p: LawProgramme): string | null {
  return p.fee !== null && p.feeTotal !== null ? `${rupees(p.feeTotal)} for the whole course` : null;
}
