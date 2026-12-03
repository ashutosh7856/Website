import { Link, Navigate, useLocation } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import PageSEO from "@/components/SEO/PageSEO";
import {
  Container,
  FaqList,
  Hero,
  LinkCards,
  LinkChips,
  MbaConversion,
  MbaToolsNav,
  PageShell,
  Section,
  SourcesList,
  TableWrap,
  Td,
  Th,
} from "@/components/mba-public/MbaPublicUi";
import { GUIDE_TOOL_PATHS, MBA_GUIDES, getGuide, type MbaGuide } from "@/content/mbaGuides";
import { articleJsonLd, breadcrumbJsonLd, faqJsonLd, formatDay, isPublished, mbaCrumbs } from "@/lib/mbaPublic";
import { MBA_PATHS } from "@/lib/mbaRoutes.mjs";
import { stripTrailingSlash } from "@/lib/siteUrl.mjs";
import PartnerCollegesWidget from "@/components/mba-public/PartnerCollegesWidget";

function Guide({ g }: { g: MbaGuide }) {
  const inResources = g.path.startsWith(`${MBA_PATHS.resources}/`);
  const crumbs = inResources ? mbaCrumbs({ name: "Resources", to: MBA_PATHS.resources }, { name: g.h1.split(":")[0] }) : mbaCrumbs({ name: g.h1.split(":")[0] });
  // Same kind of guide first (preparation guides with each other), then the rest.
  const others = MBA_GUIDES.filter((x) => x.path !== g.path && isPublished(x.path))
    .sort((a, b) => Number(b.group === g.group) - Number(a.group === g.group))
    .slice(0, 6);

  return (
    <>
      <PageSEO
        title={g.seoTitle}
        description={g.description}
        canonical={g.path}
        type="article"
        jsonLd={[
          articleJsonLd({ headline: g.h1, description: g.description, path: g.path, dateModified: g.updated }),
          breadcrumbJsonLd(crumbs, g.path),
          ...(g.faqs.length ? [faqJsonLd(g.faqs)] : []),
        ]}
      />
      <PageShell>
        <Hero
          crumbs={crumbs}
          eyebrow={g.group === "prep" ? "Exam preparation guide" : g.group === "interview" ? "Interview preparation guide" : "MBA guide"}
          title={g.h1}
          answer={<p>{g.answer}</p>}
          updated={formatDay(g.updated)}
          officialData={false}
          leadExam={g.leadExam}
        />

        <Container className="mt-8 space-y-12">
          {g.takeaways && g.takeaways.length > 0 && (
            <aside aria-labelledby="key-takeaways" className="max-w-3xl rounded-2xl border border-[#2F43F2]/20 bg-white p-5">
              <h2 id="key-takeaways" className="font-[Poppins] text-[17px] font-semibold">
                Key takeaways
              </h2>
              <ul className="mt-3 list-disc space-y-1.5 pl-5 text-[14px] leading-7 text-slate-700">
                {g.takeaways.map((t) => (
                  <li key={t}>{t}</li>
                ))}
              </ul>
            </aside>
          )}

          {g.tool && (isPublished(g.tool.to) || GUIDE_TOOL_PATHS.includes(g.tool.to)) && (
            <aside
              aria-label="Free tool for this guide"
              className="flex max-w-3xl flex-col gap-3 rounded-2xl border border-[#2F43F2]/25 bg-[#2F43F2]/[0.04] p-5 sm:flex-row sm:items-center sm:justify-between"
            >
              <p className="text-[14px] leading-6 text-slate-700">
                <span className="block font-[Poppins] text-[15px] font-semibold text-[#0E1629]">Try the free tool</span>
                {g.tool.reason}
              </p>
              <Link
                to={g.tool.to}
                className="inline-flex shrink-0 items-center justify-center rounded-xl bg-[#2F43F2] px-4 py-2.5 text-[13.5px] font-semibold text-white hover:bg-[#2335d0]"
              >
                {g.tool.label} <ArrowRight className="ml-1.5 h-4 w-4" aria-hidden />
              </Link>
            </aside>
          )}

          {g.sections.map((s) => {
            const links = (s.links ?? []).filter((l) => isPublished(l.to) || l.to === MBA_PATHS.counselling || GUIDE_TOOL_PATHS.includes(l.to));
            return (
              <Section key={s.h2} title={s.h2}>
                <div className="max-w-3xl space-y-3 text-[14.5px] leading-7 text-slate-700">
                  {(s.paragraphs ?? []).map((p) => (
                    <p key={p.slice(0, 40)}>{p}</p>
                  ))}
                  {s.samples?.map((x) => (
                    <figure key={x.label} className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5">
                      <figcaption className="text-[12px] font-semibold uppercase tracking-wide text-[#2F43F2]">{x.label}</figcaption>
                      <blockquote className="mt-2 text-[14.5px] leading-7 text-slate-800">&ldquo;{x.text}&rdquo;</blockquote>
                    </figure>
                  ))}
                  {s.bullets && (
                    <ul className="list-disc space-y-1.5 pl-5">
                      {s.bullets.map((b) => (
                        <li key={b}>{b}</li>
                      ))}
                    </ul>
                  )}
                </div>
                {s.table && (
                  <div className="mt-4">
                    <TableWrap caption={s.table.caption}>
                      <thead>
                        <tr>
                          {s.table.head.map((h) => (
                            <Th key={h}>{h}</Th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {s.table.rows.map((r) => (
                          <tr key={r.join("|")}>
                            {r.map((c, i) => (
                              <Td key={i} className={i === 0 ? "font-medium" : "text-[13.5px]"}>
                                {c}
                              </Td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </TableWrap>
                  </div>
                )}
                {s.notes && s.notes.length > 0 && (
                  <ul className="mt-3 max-w-3xl list-disc space-y-1.5 pl-5 text-[13.5px] leading-6 text-slate-600">
                    {s.notes.map((n) => (
                      <li key={n}>{n}</li>
                    ))}
                  </ul>
                )}
                {s.cards && (
                  <div className="mt-4">
                    <LinkCards
                      label={s.h2}
                      items={s.cards.filter((c) => isPublished(c.to) || GUIDE_TOOL_PATHS.includes(c.to) || c.to === MBA_PATHS.counselling)}
                    />
                  </div>
                )}
                {links.length > 0 && (
                  <div className="mt-4">
                    <LinkChips label={`Related to ${s.h2}`} items={links} />
                  </div>
                )}
              </Section>
            );
          })}

          {g.faqs.length > 0 && (
            <Section id="faq" title="Frequently asked questions">
              <FaqList faqs={g.faqs} />
            </Section>
          )}

          <SourcesList
            sources={g.sources}
            intro={
              <>
                This guide is written and reviewed by ProCounsel. Figures in it come from these official documents; the rest is
                our counselling team&rsquo;s explanation.
              </>
            }
          />

          <Section id="more" title="More MBA guides">
            <LinkCards label="More MBA guides" items={others.map((o) => ({ to: o.path, label: o.h1, detail: o.cardDetail }))} />
            <p className="mt-3 text-[13.5px]">
              <Link to={MBA_PATHS.hub} className="font-medium text-[#2F43F2] hover:underline">
                MBA Admission Guide 2027
              </Link>
            </p>
          </Section>

          <MbaToolsNav title="Free tools to check where you stand" />

          <PartnerCollegesWidget page="mba_guide" />


          <MbaConversion intent={`${g.h1} (guide) enquiry`} formId="mba_guide_page" exam={g.leadExam} />
        </Container>
      </PageShell>
    </>
  );
}

/** Every guide path routes here; the content registry decides what exists. */
export default function MbaGuidePage() {
  const { pathname } = useLocation();
  const g = getGuide(stripTrailingSlash(pathname));
  if (!g || !isPublished(g.path)) return <Navigate to={MBA_PATHS.resources} replace />;
  return <Guide g={g} />;
}
