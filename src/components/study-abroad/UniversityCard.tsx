import { Link } from "react-router-dom";
import { placeLine, rankingSourceShort, universityPath, type AbroadUniversityView } from "@/lib/abroadUniversityView";
import type { AbroadRanking } from "@/api/abroadUniversities";
import { ApplyCta } from "@/components/study-abroad/ApplyCta";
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
      className={`inline-flex items-center rounded-md bg-white/95 px-2 py-1 text-[12px] font-semibold tabular-nums text-[#0E1629] shadow-[0_1px_2px_rgba(14,22,41,0.12)] ${className}`}
    >
      {`#${ranking.rank} ${rankingSourceShort(ranking.source)} ${ranking.year}`}
    </span>
  );
}

/**
 * One university in the list. The whole card opens the university page (the
 * title's link stretches over it); "Apply with ProCounsel" is a quieter text
 * action on top that opens the study-abroad enquiry for this university, so a
 * grid of cards does not read as a wall of buttons.
 */
export function UniversityCard({ u, onApply }: { u: AbroadUniversityView; onApply: () => void }) {
  const href = universityPath(u);
  const levels = u.levels.filter((l) => !l.endsWith("pathway"));
  const routeTypes = [...new Set(u.routes.map((r) => r.type))];
  return (
    <li className="group relative flex flex-col overflow-hidden rounded-2xl border border-[#E3E7F0] bg-white shadow-[0_1px_2px_rgba(14,22,41,0.04)] transition-[box-shadow,transform,border-color] duration-200 ease-out hover:-translate-y-0.5 hover:border-[#D5DBEA] hover:shadow-[0_16px_36px_-22px_rgba(14,22,41,0.35)] motion-reduce:hover:translate-y-0">
      <div className="relative aspect-[16/10] overflow-hidden bg-[#E9ECF7]">
        <UniversityPhoto image={u.coverImage} name={u.name} useThumb />
        {u.ranking && <RankingBadge ranking={u.ranking} className="absolute left-3 top-3" />}
        {u.coverImage && (
          <>
            <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 h-12 bg-gradient-to-t from-black/45 to-transparent" />
            <PhotoCredit
              image={u.coverImage}
              className="absolute bottom-1.5 right-2 z-10 max-w-[85%] truncate text-[10px] leading-tight text-white/80"
            />
          </>
        )}
      </div>
      <div className="flex flex-1 flex-col px-5 pt-4">
        <h3 className="font-[Poppins] text-[16px] font-semibold leading-snug text-[#0E1629]">
          <Link
            to={href}
            className="rounded-sm transition-colors after:absolute after:inset-0 after:content-[''] group-hover:text-[#182452] focus-visible:outline-none focus-visible:after:rounded-2xl focus-visible:after:ring-2 focus-visible:after:ring-[#182452]/40"
          >
            {u.name}
          </Link>
        </h3>
        <p className="mt-1 line-clamp-1 text-[13px] text-gray-500">{placeLine(u)}</p>
        {levels.length > 0 && (
          <p className="mt-3 text-[13px] leading-snug text-gray-700" aria-label="Study levels">
            {levels.join(" · ")}
          </p>
        )}
        <p className="mt-1 text-[13px] leading-snug text-gray-500" aria-label="Ways in">
          {routeTypes.map((t) => ROUTE_SHORT[t] ?? t).join(" · ")}
        </p>
        <div className="min-h-4 flex-1" aria-hidden />
        <div className="-mx-5 mt-1 border-t border-[#EEF0F5] px-5 py-1">
          <ApplyCta universityName={u.name} onClick={onApply} variant="quiet" />
        </div>
      </div>
    </li>
  );
}
