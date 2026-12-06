import { Link } from "react-router-dom";

/** Breadcrumbs for the study-abroad university pages; "dark" sits on the navy hero. */
export function AbroadCrumbs({ trail, tone = "light" }: { trail: { name: string; path?: string }[]; tone?: "light" | "dark" }) {
  const base = tone === "dark" ? "text-white/60" : "text-gray-500";
  const current = tone === "dark" ? "text-white/90" : "text-gray-700";
  const hover = tone === "dark" ? "hover:text-white" : "hover:text-[#2F43F2]";
  return (
    <nav aria-label="Breadcrumb" className={`text-[13px] ${base}`}>
      {trail.map((t, i) => (
        <span key={`${i}-${t.name}`}>
          {i > 0 && (
            <span className="mx-1.5" aria-hidden>
              ›
            </span>
          )}
          {t.path ? (
            <Link to={t.path} className={hover}>
              {t.name}
            </Link>
          ) : (
            <span className={`font-medium ${current}`} aria-current="page">
              {t.name}
            </span>
          )}
        </span>
      ))}
    </nav>
  );
}
