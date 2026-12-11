import { useState, useEffect, lazy, Suspense } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import CounsellorSection from "@/components/Revamp/admissions/counsellor/CounsellorSection";
import PageSEO from "@/components/SEO/PageSEO";
import SeoArticle from "@/components/SEO/SeoArticle";
import { homeContent } from "@/components/SEO/homeSeoContent";
import ExamSeasonStrip from "@/components/Revamp/home/ExamSeasonStrip";
import ExamTools from "@/components/Revamp/home/ExamTools";
import AfterCatLinks from "@/components/mba-public/AfterCatLinks";
import HomeHero from "@/components/Revamp/home/HomeHero";
import HomeColleges from "@/components/Revamp/home/HomeColleges";
import ExamDates from "@/components/Revamp/home/ExamDates";
import HomeTrustStrip from "@/components/Revamp/home/HomeTrustStrip";
import MobileCallBar from "@/components/Revamp/home/MobileCallBar";
import { freeToolsSchema, homeFaqSchema } from "@/components/Revamp/home/homeJsonLd";
import { loadSavedExam, saveExam, type ExamKey } from "@/data/homeExams";
import { organizationJsonLd, websiteJsonLd } from "@/lib/organizationSchema";
import { absoluteUrl } from "@/lib/siteUrl.mjs";

// Below-the-fold sections: lazy-loaded so they don't bloat the initial JS that
// must hydrate before the above-the-fold counsellor section (the LCP) renders.
// react-snap still prerenders their HTML for SEO (chunks resolve during snapshot).
const DailyBoost = lazy(() => import("@/components/Revamp/home/DailyBoost"));
const ConnectRow = lazy(() => import("@/components/Revamp/home/ConnectRow"));
const RevampBannerSection = lazy(() => import("@/components/Revamp/banners/RevampBannerSection"));
const Deadlines = lazy(() => import("@/components/Revamp/admissions/Deadlines"));
const Blogs = lazy(() => import("@/components/Revamp/admissions/Blogs"));
const Faq = lazy(() => import("@/components/Revamp/admissions/Faq"));
const HowItWorks = lazy(() => import("@/components/Revamp/home/HowItWorks"));
const StudentJourneys = lazy(() => import("@/components/Revamp/home/StudentJourneys"));

export default function Admissions() {
  const navigate = useNavigate();
  const location = useLocation();
  // The exam the student cares about. MBA first by default (CAT season); a
  // ?exam= link (header MBA/NEET/JEE) wins, then the last choice on this device.
  // Read after mount so the prerendered HTML is always the MBA view.
  const [exam, setExam] = useState<ExamKey>("mba");
  useEffect(() => {
    const fromUrl = new URLSearchParams(location.search).get("exam");
    if (fromUrl === "mba" || fromUrl === "neet" || fromUrl === "jee") {
      setExam(fromUrl);
      saveExam(fromUrl);
    } else {
      const saved = loadSavedExam();
      if (saved) setExam(saved);
    }
  }, [location.search]);
  const changeExam = (next: ExamKey) => {
    setExam(next);
    saveExam(next);
    // Keep the URL in step so the header's MBA/NEET/JEE highlight matches and a
    // reload shows the same exam. No hash, so the page doesn't jump.
    navigate({ search: `?exam=${next}` }, { replace: true, preventScrollReset: true });
  };

  // In-page links (#exam-tools, #daily-boost): react-router doesn't scroll to a
  // hash, and the target may be lazy, so retry briefly until it exists.
  // location.key is a dependency so tapping the same link again (same URL)
  // still scrolls back to the section.
  useEffect(() => {
    const id = location.hash.replace("#", "");
    if (!id) return;
    const reduce = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    let tries = 0;
    const timer = window.setInterval(() => {
      const el = document.getElementById(id);
      if (el || ++tries > 20) {
        window.clearInterval(timer);
        el?.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
      }
    }, 100);
    return () => window.clearInterval(timer);
  }, [location.key, location.hash, location.search]);


  // SiteNavigationElement tells Google which pages should appear as sitelinks
  const siteNavigationSchema = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    "name": "ProCounsel Main Navigation",
    "description": "Explore ProCounsel's key sections for career counselling, admissions, and student guidance",
    "itemListElement": [
      {
        "@type": "SiteNavigationElement",
        "position": 1,
        "name": "Admission deadlines",
        "description": "Application deadlines and important dates for colleges and entrance exams",
        "url": absoluteUrl("/admissions/deadlines")
      },
      {
        "@type": "SiteNavigationElement",
        "position": 2,
        "name": "Colleges",
        "description": "Browse verified college profiles and compare institutes for your admission goals",
        "url": absoluteUrl("/colleges")
      },
      {
        "@type": "SiteNavigationElement",
        "position": 3,
        "name": "ProBuddies",
        "description": "Connect with college seniors for peer mentorship and campus insights",
        "url": absoluteUrl("/pro-buddies")
      },
      {
        "@type": "SiteNavigationElement",
        "position": 4,
        "name": "Study Abroad",
        "description": "Get support with international university selection, applications, and visas",
        "url": absoluteUrl("/study-abroad")
      }
    ]
  };

  // One WebSite and one Organization node for the whole site, defined in
  // src/lib/organizationSchema.ts and referenced everywhere else by @id.
  const websiteSchema = websiteJsonLd();
  const organizationSchema = organizationJsonLd();

  // FAQ and free-tools ItemList schemas are built from the same data the page
  // renders (homeJsonLd.ts), so they always match what is visible. No exam
  // Event markup: the exams are run by other bodies, Google only shows event
  // results for the organiser's own pages, and a build-time "upcoming" list
  // goes stale between deploys.
  const faqSchema = homeFaqSchema();
  const toolsSchema = freeToolsSchema();

  return (
    <>
      <PageSEO
        title="College Admission Counselling for MBA, NEET & JEE | ProCounsel"
        description="Free admission counselling in India for MBA, NEET, JEE, law and study abroad: college predictors, official cut-offs and a free call with a verified counsellor."
        canonical="/"
        keywords="college admission counselling, admission counselling india, cat college predictor, mba admission counselling, career counselling services, neet counselling, jee counselling, admission form filling help, choice filling counselling, college admission guidance, education consultant in india, university admission support, career guidance for students, talk to college seniors, colleges in india, study abroad consultant india"
        jsonLd={[siteNavigationSchema, websiteSchema, organizationSchema, faqSchema, toolsSchema]}
      />
    <div className="min-h-screen">
      <ExamSeasonStrip exam={exam} />

      {/* The hero holds the page's one visible H1, the search, upcoming exams and
          "explore by stream". It replaces the old desktop-only tile hero (and its
          logo intro animation); the counsellor cards now sit further down, so their
          first image no longer needs high fetch priority (priorityImage={false}). */}
      <HomeHero />
      <HomeTrustStrip />

      <ExamTools exam={exam} onExamChange={changeExam} />
      {/* Post-CAT next steps (CAT season): crawlable links from the home page
          to the answer key, predictors, cut-offs and GD-PI preparation. Not
          tied to the exam switch, so the prerendered HTML always has it. */}
      <div className="cv-auto"><AfterCatLinks /></div>
      {/* Below the first screen: .cv-auto (content-visibility: auto) lets the
          browser skip layout and paint for these until they come near the
          viewport. Everything stays in the HTML for search engines, anchors and
          find-in-page; on a mid-range phone this was seconds of layout work.
          Order: tools → partner colleges → counsellors → how it works → help →
          stories → exam dates and deadlines → daily practice → partners' offers
          → blogs → about → FAQ. */}
      <div className="cv-auto"><HomeColleges /></div>
      <div className="cv-auto"><CounsellorSection priorityImage={false} /></div>
      <Suspense fallback={<div className="min-h-[400px]" />}>
        <div className="cv-auto"><HowItWorks /></div>
        <div className="cv-auto"><ConnectRow /></div>
        <div className="cv-auto"><StudentJourneys /></div>
        <div className="cv-auto"><ExamDates /></div>
        <div className="cv-auto"><Deadlines /></div>
        <div className="cv-auto"><DailyBoost exam={exam} /></div>
        <div className="cv-auto"><RevampBannerSection /></div>
        <div className="cv-auto"><Blogs /></div>
        <div className="cv-auto"><SeoArticle {...homeContent} /></div>
        <div className="cv-auto"><Faq /></div>
      </Suspense>
      <MobileCallBar />
    </div>
    </>
  );
}
