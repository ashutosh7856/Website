import { BadgeCheck, GraduationCap, Handshake, UsersRound, type LucideIcon } from "lucide-react";
import { COUNSELLORS_SNAPSHOT } from "@/data/counsellorsSnapshot";
import { MBA_COLLEGE_CARDS } from "@/data/mbaCollegeCards";
import { PARTNER_COLLEGES } from "@/data/partnerColleges";

/**
 * Trust strip under the home hero. Every number is counted from our own data at
 * build time (counsellor list, partner list, verified MBA college pages);
 * nothing here is a marketing estimate.
 */
const ITEMS: { icon: LucideIcon; value: string; label: string }[] = [
  { icon: UsersRound, value: String(COUNSELLORS_SNAPSHOT.length), label: "counsellors" },
  { icon: Handshake, value: String(Object.keys(PARTNER_COLLEGES).length), label: "partner colleges" },
  { icon: GraduationCap, value: String(Object.keys(MBA_COLLEGE_CARDS).length), label: "MBA colleges with verified fees" },
  { icon: BadgeCheck, value: "Free", label: "first counselling call" },
];

export default function HomeTrustStrip() {
  return (
    <section aria-label="ProCounsel in numbers" className="w-full border-b border-[#E3E7F0] bg-white">
      <ul className="mx-auto grid max-w-7xl grid-cols-2 gap-x-4 gap-y-4 px-4 py-5 md:grid-cols-4 md:px-8 md:py-6">
        {ITEMS.map((it) => (
          <li key={it.label} className="flex items-center gap-3">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#EEF0FE] text-[#2F43F2]">
              <it.icon className="h-5 w-5" aria-hidden="true" />
            </span>
            <p className="font-[Poppins] leading-tight">
              <span className="block text-[20px] md:text-[24px] font-bold text-[#0E1629]">{it.value}</span>
              <span className="text-[12.5px] md:text-[13.5px] text-[#4B5563]">{it.label}</span>
            </p>
          </li>
        ))}
      </ul>
    </section>
  );
}
