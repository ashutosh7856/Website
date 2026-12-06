import { Link } from "react-router-dom";
import { ArrowRight, ArrowUpRight, MapPin, Trophy } from "lucide-react";
import { placeLine, rankingSourceShort, universityPath, type AbroadUniversityView } from "@/lib/abroadUniversityView";
import type { AbroadRanking } from "@/api/abroadUniversities";
import { PhotoCredit, UniversityPhoto } from "@/components/study-abroad/UniversityPhoto";

const ROUTE_SHORT: Record<string, string> = {
  direct: "Direct entry",
  pathway: "Pathway",
  online: "Online",
  india: "Start in India",
};

export function RankingBadge({ ranking, className = "" }: { ranking: AbroadRanking; className?: string }) {
  return (
    <span
      title={`${ranking.source} ${ranking.year}: #${ranking.rank}`}
      className={`inline-flex items-center gap-1 rounded-full bg-white/95 px-2.5 py-1 text-[11.5px] font-semibold text-[#0E1629] shadow-sm backdrop-blur ${className}`}
    >
      <Trophy className="h-3.5 w-3.5 text-[#F5B93E]" aria-hidden />#{ranking.rank} {rankingSourceShort(ranking.source)} {ranking.year}
    </span>
  );
}


/**
 * One university in the list: cover photo (or monogram), rank, place, study
 * levels and ways in, and "Apply with us", which opens the study-abroad
 * enquiry for this university.
 */
export function UniversityCard({ u, onApply }: { u: AbroadUniversityView; onApply: () => void }) {
  const href = universityPath(u);
  const levels = u.levels.filter((l) => !l.endsWith("pathway"));
  const routeTypes = [...new Set(u.routes.map((r) => r.type))];
  return (
    <li className="group flex flex-col overflow-hidden rounded-2xl border border-[#E3E7F0] bg-white shadow-[0_1px_2px_rgba(14,22,41,0.04)] transition-[box-shadow,transform] duration-200 ease-out hover:-translate-y-0.5 hover:shadow-[0_18px_40px_-20px_rgba(14,22,41,0.35)]">
      <div className="relative aspect-[16/10] overflow-hidden bg-[#E9ECF7]">
        <Link to={href} tabIndex={-1} aria-hidden className="absolute inset-0 [&_img]:group-hover:scale-[1.03]">
          <UniversityPhoto image={u.coverImage} name={u.name} useThumb />
        </Link>
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-black/45 to-transparent" />
        {u.ranking && <RankingBadge ranking={u.ranking} className="absolute left-3 top-3" />}
        {u.coverImage && (
          <PhotoCredit
            image={u.coverImage}
            className="absolute bottom-1.5 right-2 max-w-[85%] truncate text-[10px] leading-tight text-white/85 drop-shadow"
          />
        )}
      </div>
      <div className="flex flex-1 flex-col px-4 pb-2 pt-4">
        <h3 className="font-[Poppins] text-[16px] font-semibold leading-snug text-[#0E1629]">
          <Link to={href} className="hover:text-[#2F43F2]">
            {u.name}
          </Link>
        </h3>
        <p className="mt-1 flex items-start gap-1 text-[13px] text-gray-500">
          <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden />
          <span className="line-clamp-1">{placeLine(u)}</span>
        </p>
        {levels.length > 0 && (
          <ul className="mt-3 flex flex-wrap gap-1.5" aria-label="Study levels">
            {levels.map((l) => (
              <li key={l} className="rounded-full bg-[#2F43F2]/[0.07] px-2.5 py-0.5 text-[11.5px] font-medium text-[#24357A]">
                {l}
              </li>
            ))}
          </ul>
        )}
        <p className="mt-2 text-[13px] text-gray-500" aria-label="Ways in">
          {routeTypes.map((t) => ROUTE_SHORT[t] ?? t).join(" · ")}
        </p>
        <div className="min-h-4 flex-1" aria-hidden />
        <div className="flex items-center justify-between gap-2 border-t border-gray-100 pt-2">
          <Link to={href} className="inline-flex min-h-11 items-center gap-1 text-[13px] font-medium text-gray-600 transition-colors hover:text-[#0E1629]">
            Details <ArrowUpRight className="h-3.5 w-3.5" aria-hidden />
          </Link>
          <button
            type="button"
            onClick={onApply}
            aria-haspopup="dialog"
            aria-label={`Get help applying to ${u.name}`}
            className="inline-flex min-h-11 cursor-pointer items-center gap-1.5 rounded-xl bg-[#2F43F2] px-4 text-[13px] font-semibold text-white transition-colors hover:bg-[#2335d0]"
          >
            Apply with us <ArrowRight className="h-3.5 w-3.5" aria-hidden />
          </button>
        </div>
      </div>
    </li>
  );
}
