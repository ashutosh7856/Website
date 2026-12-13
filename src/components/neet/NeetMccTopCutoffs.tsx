import { NEET_MCC_TOP_COLLEGES, NEET_MCC_TOP_ROUNDS, NEET_MCC_TOP_YEAR } from "@/data/neetMcc2026Top";
import { mccRoundLabel } from "@/lib/neetMcc";

/**
 * Static, committed NEET 2026 MCC AIQ closing ranks for the colleges that
 * closed earliest (General, MBBS). Rendered the same in the prerendered HTML
 * and in the browser, so it is in the page before the live table loads.
 */
export default function NeetMccTopCutoffs() {
  const rounds = NEET_MCC_TOP_ROUNDS;
  const fmt = (n: number | undefined) => (n ? n.toLocaleString("en-IN") : "—");

  return (
    <section
      aria-labelledby="neet-2026-top-cutoffs"
      className="mt-8 rounded-2xl border border-emerald-100 bg-white p-5 sm:p-7"
    >
      <h2 id="neet-2026-top-cutoffs" className="text-xl sm:text-2xl font-bold text-gray-900">
        MBBS cut-off {NEET_MCC_TOP_YEAR} for top government colleges
      </h2>
      <p className="mt-2 max-w-3xl text-sm sm:text-[15px] leading-relaxed text-gray-600">
        NEET UG {NEET_MCC_TOP_YEAR} closing ranks in MCC All India Quota counselling, General
        category, for the {NEET_MCC_TOP_COLLEGES.length} MBBS colleges that filled first in
        Round 1, with how the last allotted rank moved in each later round.
      </p>

      {/* Phone: one row per college, rounds as a compact line */}
      <ol className="mt-4 divide-y divide-gray-100 md:hidden">
        {NEET_MCC_TOP_COLLEGES.map((c, i) => (
          <li key={c.college} className="py-3">
            <p className="text-sm font-semibold leading-snug text-gray-800">
              <span className="mr-1.5 tabular-nums text-gray-400">{i + 1}.</span>
              {c.college}
            </p>
            <dl className="mt-1.5 flex flex-wrap gap-x-4 gap-y-1 text-xs">
              {rounds.map((r) => (
                <div key={r} className="flex gap-1">
                  <dt className="text-gray-500">{mccRoundLabel(r)}</dt>
                  <dd className="font-semibold tabular-nums text-emerald-700">{fmt(c.closing[r])}</dd>
                </div>
              ))}
            </dl>
          </li>
        ))}
      </ol>

      {/* Desktop: table */}
      <div className="mt-5 hidden overflow-x-auto md:block">
        <table className="w-full text-sm">
          <caption className="sr-only">
            NEET {NEET_MCC_TOP_YEAR} MCC All India Quota MBBS closing ranks, General category
          </caption>
          <thead>
            <tr className="bg-emerald-50/70 text-emerald-900">
              <th scope="col" className="px-4 py-2.5 text-left font-bold">College</th>
              {rounds.map((r) => (
                <th key={r} scope="col" className="whitespace-nowrap px-3 py-2.5 text-center font-bold">
                  {mccRoundLabel(r)}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {NEET_MCC_TOP_COLLEGES.map((c) => (
              <tr key={c.college} className="border-t border-gray-100">
                <th scope="row" className="px-4 py-2.5 text-left font-semibold leading-snug text-gray-800">
                  {c.college}
                </th>
                {rounds.map((r) => (
                  <td
                    key={r}
                    className={`px-3 py-2.5 text-center tabular-nums ${c.closing[r] ? "font-bold text-emerald-700" : "text-gray-300"}`}
                  >
                    {fmt(c.closing[r])}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mt-3 text-xs text-gray-500">
        A dash means no General-category seat was allotted at that college in that round.
      </p>
    </section>
  );
}
