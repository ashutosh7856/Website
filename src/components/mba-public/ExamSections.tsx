import { Link } from "react-router-dom";
import { ExternalLink } from "lucide-react";
import { TableWrap, Td } from "@/components/mba-public/MbaPublicUi";
import { TAB_ROW } from "@/lib/mbaCollegeText";

/**
 * Exam-page pieces: the row of tabs under the header (this page's sections and
 * the exam's tool and data pages) and the key-facts table at the top.
 */

export interface ExamTab {
  label: string;
  /** A section on this page ("dates") … */
  anchor?: string;
  /** … or another page ("/cat-2026-answer-key"). */
  to?: string;
}

/** Scrolls sideways on phones; every item is a real link, so each page it names is crawlable. */
export function ExamTabNav({ label, tabs }: { label: string; tabs: ExamTab[] }) {
  if (tabs.length < 2) return null;
  const cls =
    "inline-flex items-center border-b-2 border-transparent px-3 py-3 text-[13.5px] font-semibold whitespace-nowrap text-slate-600 hover:border-slate-300 hover:text-slate-900";
  return (
    <nav aria-label={label} className="border-b border-slate-200 bg-white">
      <div className="mx-auto max-w-6xl px-5 sm:px-6 lg:px-10">
        <ul className={TAB_ROW}>
          {tabs.map((t) => (
            <li key={t.label} className="shrink-0">
              {t.to ? (
                <Link to={t.to} className={cls}>
                  {t.label}
                </Link>
              ) : (
                <a href={`#${t.anchor}`} className={cls}>
                  {t.label}
                </a>
              )}
            </li>
          ))}
        </ul>
      </div>
    </nav>
  );
}

export interface KeyFact {
  label: string;
  value: string;
  href?: string;
}

/** "<Exam> at a glance": the facts students look for first, each also detailed (and sourced) further down. */
export function ExamKeyFacts({ name, facts }: { name: string; facts: KeyFact[] }) {
  if (facts.length < 3) return null;
  return (
    <section id="key-facts" aria-labelledby="key-facts-heading" className="scroll-mt-24">
      <h2 id="key-facts-heading" className="font-[Poppins] text-[21px] font-semibold leading-snug sm:text-[24px]">
        {name} at a glance
      </h2>
      <div className="mt-4">
        <TableWrap caption={`${name} key facts`} fit>
          <tbody>
            {facts.map((f) => (
              <tr key={f.label}>
                <Td className="w-[36%] font-medium text-slate-600 sm:w-[190px]">{f.label}</Td>
                <Td className="font-semibold text-[#0E1629]">
                  {f.href ? (
                    <a href={f.href} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-[#2F43F2] hover:underline">
                      {f.value} <ExternalLink className="h-3.5 w-3.5" aria-hidden />
                    </a>
                  ) : (
                    f.value
                  )}
                </Td>
              </tr>
            ))}
          </tbody>
        </TableWrap>
        <p className="mt-2 text-[12.5px] text-slate-500">Each fact is detailed, with its official source, further down this page.</p>
      </div>
    </section>
  );
}
