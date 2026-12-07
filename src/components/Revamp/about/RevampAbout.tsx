import PageSEO from "@/components/SEO/PageSEO";
import SeoArticle from "@/components/SEO/SeoArticle";
import { aboutContent } from "@/components/SEO/seoContent";
import { absoluteUrl } from "@/lib/siteUrl.mjs";
import QuickLeadForm from "@/components/leads/QuickLeadForm";
import { ORGANIZATION_REF, WEBSITE_ID, organizationJsonLd } from "@/lib/organizationSchema";

const ABOUT_DESCRIPTION =
  "What ProCounsel does, how counselling works and how we check admission data against official sources. Run by CATALYSTAI TECHNOLOGY PRIVATE LIMITED, Pune.";

export default function RevampAbout() {
  // The page describes ProCounsel itself: AboutPage whose main entity is the one
  // Organization node (src/lib/organizationSchema.ts), never a second copy.
  const aboutPageSchema = {
    "@context": "https://schema.org",
    "@type": "AboutPage",
    name: "About ProCounsel",
    url: absoluteUrl("/about"),
    description: ABOUT_DESCRIPTION,
    isPartOf: { "@id": WEBSITE_ID },
    mainEntity: ORGANIZATION_REF,
    about: ORGANIZATION_REF,
  };

  return (
    <>
      <PageSEO
        title="About ProCounsel | Admission Counselling in India"
        description={ABOUT_DESCRIPTION}
        canonical="/about"
        jsonLd={[aboutPageSchema, organizationJsonLd()]}
      />
      <div className="flex flex-col bg-[#C6DDF040]">
      {/* Hero Section */}
      <div 
        className="w-full h-[320px] md:h-[460px] bg-[url('/probuddiesbg-1024.webp')] md:bg-[url('/probuddiesbg.webp')] bg-cover bg-center"
      >
        <div className="w-full h-full bg-[#0E1629]/85 flex items-center justify-center">
          
          <div className="flex flex-col items-center justify-center gap-2.5 w-full max-w-[805px] px-4">
            <h1 className="text-white font-poppins font-bold text-[40px] md:text-[60px] leading-tight md:leading-20 text-center">
              About Us
            </h1>
            <p className="max-w-[753px] font-poppins font-medium text-[18px] md:text-[24px] leading-tight text-center text-white/70">
              Admission counselling, college information and free tools for students in India
            </p>

          </div>
        </div>
      </div>

        {/* Mission Content */}
        <section className="w-full mx-auto bg-[#C6DDF040] md:h-[429px] mx-auto py-10 px-4 md:px-[60px] flex flex-col items-center">
        <div className="w-full max-w-[1260px] flex flex-col items-center gap-8">
          <div className="self-start box-border flex items-center w-[113px] h-[29px] gap-2 bg-white border border-gray-100 rounded-[6px] px-3 py-1 shadow-sm">
            <div className="w-4 h-4 bg-[#0E1629] shrink-0" />
              <h2 className="font-poppins font-semibold text-[14px] leading-none tracking-[0.07em] text-[#0E1629] uppercase whitespace-nowrap">
                MISSION
              </h2>
          </div>

          <div className="w-full max-w-[1200px] flex flex-col gap-6">
            <p className="font-poppins font-medium text-[16px] md:text-[24px] leading-relaxed text-center text-[#0E1629]">
              ProCounsel helps students in India decide where to apply and get through admissions. Students can
              talk to admission counsellors and to seniors from the colleges they are considering, and use free
              predictors, cut-offs and guides for MBA (CAT), NEET, JEE, MHT-CET and study abroad.
            </p>
            <p className="font-poppins font-medium text-[16px] md:text-[24px] leading-relaxed text-center text-[#0E1629]">
              We guide and explain; admission decisions are always made by the institutes and counselling
              authorities, and we never promise a seat.
            </p>
          </div>
          
        </div>
      </section>

      {/* What we do */}
      <section className="w-full mx-auto bg-[#C6DDF040] pt-10 pb-12 md:pb-20 px-4 md:px-[60px] flex flex-col items-center">
        <div className="w-full max-w-[1260px] flex flex-col items-center gap-8">
          <div className="self-start box-border flex items-center w-[149px] h-[29px] gap-2 bg-white border border-gray-100 rounded-[6px] px-3 py-1 shadow-sm">
            <div className="w-4 h-4 bg-[#0E1629] shrink-0" />
              <h2 className="font-poppins font-semibold text-[14px] leading-none tracking-[0.07em] text-[#0E1629] uppercase whitespace-nowrap">
                What We Do
              </h2>
          </div>

          <div className="flex flex-col md:flex-row justify-center w-full gap-4 md:gap-10">
            
            <div className="w-full md:w-[580px] md:h-[450px] bg-white rounded-3xl p-5 md:p-6 shadow-sm flex flex-col gap-4 md:gap-6">
              <h3 className="font-poppins font-semibold text-[22px] md:text-[28px] leading-[100%] text-[#2F43F2]">
                For Students
              </h3>
              <ul className="flex flex-col gap-3 md:gap-4 list-disc pl-5">
                {[
                  "Explore comprehensive information about colleges, courses, and exams available across India",
                  "Browse detailed counsellor profiles with experience, specializations, and availability",
                  "Book appointment sessions with counsellors",
                  "Subscribe to counsellors for ongoing support throughout your admission process",
                  "Communicate directly with subscribed counsellors through our secure chat platform"
                ].map((item, index) => (
                  <li key={index} className="font-poppins font-medium text-[15px] md:text-[18px] leading-[150%] text-[#6B7280]">
                    {item}
                  </li>
                ))}
              </ul>
            </div>

            <div className="w-full md:w-[580px] md:h-[450px] bg-white rounded-3xl p-5 md:p-6 shadow-sm flex flex-col gap-4 md:gap-6">
              <h3 className="font-poppins font-semibold text-[22px] md:text-[28px] leading-[100%] text-[#2F43F2]">
                For Counsellors
              </h3>
              <ul className="flex flex-col gap-3 md:gap-4 list-disc pl-5">
                {[
                  "Create comprehensive profiles showcasing expertise and experience",
                  "Manage availability and appointment scheduling efficiently",
                  "Connect with motivated students seeking guidance",
                  "Offer subscription-based ongoing support services",
                  "Build lasting relationships with students throughout their academic journey"
                ].map((item, index) => (
                  <li key={index} className="font-poppins font-medium text-[15px] md:text-[18px] leading-[150%] text-[#6B7280]">
                    {item}
                  </li>
                ))}
              </ul>
            </div>

          </div>
        </div>
      </section>

      {/* TODO(about-team): named team members and content reviewers go here once
          the company supplies real names, roles and credentials (with Person
          schema). Do not publish placeholder or invented people. The old,
          never-shown team grid below is kept only as a layout reference. */}
      {/**
      <section className="w-full mx-auto bg-[#C6DDF040] px-[60px] py-16">
        <div className="w-full max-w-[1260px] mx-auto flex flex-col">
          <div className="w-full flex flex-col md:flex-row justify-between items-start gap-8">
            <div className="box-border flex items-center w-[98px] h-[29px] gap-2 bg-white border border-gray-100 rounded-[6px] px-3 py-1 shadow-sm shrink-0">
              <div className="w-4 h-4 bg-[#0E1629] shrink-0" />
                <span className="font-poppins font-semibold text-[14px] leading-none tracking-[0.07em] text-[#0E1629] uppercase whitespace-nowrap">
                TEAM
                </span>
              </div>

              <h2 className="max-w-[682px] font-poppins font-medium text-[24px] leading-[150%] text-[#0E1629]">
                Discover curated programs across mental wellness, assessments, admissions, and upskilling led by experienced professionals, built around your needs.
              </h2>
            </div>

            <div className="mt-[32px] flex flex-row gap-[24px] w-full overflow-x-auto pb-4 [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">
              {teamMembers.map((member) => (
                <div key={member.id} className="w-[244px] h-[355px] shrink-0 border rounded-[16px] relative overflow-hidden flex flex-col items-center">
                  <img loading="lazy" decoding="async" 
                    src={member.image} 
                    alt={member.name} 
                    className="w-[220px] h-[208px] mt-[12px] rounded-[10px] object-cover bg-[#D4B38C]" 
                  />
          
                  <div className="w-full px-[12px] pt-[16px] flex flex-col gap-[4px] items-start">
                    <h3 className="w-[168px] h-[27px] font-poppins font-medium text-[18px] leading-[100%] text-[#0E1629] truncate">
                      {member.name}
                    </h3>
                    <p className="w-[84px] h-[21px] font-poppins font-normal text-[14px] leading-[100%] text-[#6B7280]">
                      {member.designation}
                    </p>
                  </div>

                  <div className="absolute bottom-0 w-[244px] h-[64px] bg-[#0E1629] rounded-b-[16px] flex flex-col justify-center px-[14px] gap-[8px]">
                    <div className="flex justify-between items-center w-full">
                      <div className="flex items-center gap-[6px]">
                        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#F5F5F5" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"></path></svg>
                        <span className="font-poppins font-normal text-[12px] leading-[100%] text-[#F5F5F5]">Call</span>
                      </div>
                      <span className="font-poppins font-normal text-[12px] leading-[100%] text-[#F5F5F5]">{member.phone}</span>
                    </div>
                    <div className="flex justify-between items-center w-full">
                      <div className="flex items-center gap-[6px]">
                        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#F5F5F5" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"></path><polyline points="22,6 12,13 2,6"></polyline></svg>
                        <span className="font-poppins font-normal text-[12px] leading-[100%] text-[#F5F5F5]">Email</span>
                      </div>
                      <span className="font-poppins font-normal text-[12px] leading-[100%] text-[#F5F5F5]">{member.email}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
            <div className="mt-[24px] flex justify-end w-full">
              <SeeAllButton />
            </div>
          </div>
        </section>
      */}
      
      {/* Features */}
      <section className="w-full bg-[#C6DDF040] pb-20">
        <div className="w-full max-w-[1440px] mx-auto px-4 md:px-[60px] py-10 md:py-16">
          <div className="w-full max-w-[1260px] mx-auto flex flex-col md:flex-row justify-between items-start gap-8">
            <div className="box-border flex items-center w-[123px] h-[29px] gap-2 bg-white border border-gray-100 rounded-[6px] px-3 py-1 shadow-sm shrink-0">
              <div className="w-4 h-4 bg-[#0E1629] shrink-0" />
              <span className="font-poppins font-semibold text-[14px] leading-none tracking-[0.07em] text-[#0E1629] uppercase whitespace-nowrap">
                FEATURES
              </span>
            </div>

            <h2 className="max-w-[682px] font-poppins font-medium text-[18px] md:text-[24px] leading-[150%] text-[#0E1629]">
              How the platform works: payments, privacy and the college and exam information behind our pages.
            </h2>
          </div>
        </div>

        <div className="w-full flex flex-col md:flex-row">
          
          <div className="flex-1 md:min-h-[380px] bg-[#C6DDF0]/25 p-6 md:p-10 flex flex-col justify-between">
            <img loading="lazy" decoding="async" 
              src="/feature1.svg" 
              alt="ProCoins" 
              className="w-[60px] h-[60px]" 
            />
            <div className="flex flex-col gap-3 mt-6 md:mt-10">
              <h3 className="font-poppins font-semibold text-[22px] md:text-[28px] leading-tight text-[#0E1629]">
                ProCoins System
              </h3>
              <p className="max-w-[410px] font-poppins font-medium text-[15px] md:text-[18px] leading-[150%] text-[#6B7280]">
                Secure virtual currency (₹1 = 1 ProCoin) for seamless transactions, powered by Razorpay for safe and reliable payments.
              </p>
            </div>
          </div>
          <div className="flex-1 md:min-h-[380px] bg-[#FA660F]/25 p-6 md:p-10 flex flex-col justify-between border-x border-white/10">
            <img loading="lazy" decoding="async" 
              src="/feature2.svg" 
              alt="Secure Platform" 
              className="w-[60px] h-[60px]" 
            />
            <div className="flex flex-col gap-3 mt-6 md:mt-10">
              <h3 className="font-poppins font-semibold text-[22px] md:text-[28px] leading-tight text-[#0E1629]">
                Secure Platform
              </h3>
              <p className="max-w-[410px] font-poppins font-medium text-[15px] md:text-[18px] leading-[150%] text-[#6B7280]">
                Your conversations with counsellors stay private, and chats run over secure channels.
              </p>
            </div>
          </div>
          <div className="flex-1 md:min-h-[380px] bg-[#2F43F2]/25 p-6 md:p-10 flex flex-col justify-between">
            <img loading="lazy" decoding="async" 
              src="/feature3.svg" 
              alt="Database" 
              className="w-[60px] h-[60px]" 
            />
            <div className="flex flex-col gap-3 mt-6 md:mt-10">
              <h3 className="font-poppins font-semibold text-[22px] md:text-[28px] leading-tight text-[#0E1629]">
                Comprehensive Database
              </h3>
              <p className="max-w-[410px] font-poppins font-medium text-[15px] md:text-[18px] leading-[150%] text-[#6B7280]">
                Information about colleges, courses, exams and admission processes across India, with official sources linked on our MBA pages.
              </p>
            </div>
          </div>

        </div>
      </section>

      <section className="w-full mx-auto bg-[#C6DDF040] px-4 md:px-[60px] py-[20px] pb-12 md:pb-[20px] flex flex-col items-center">
        
        <div className="flex flex-col items-center gap-[20px] mb-8 md:mb-[60px]">
          <h2 className="font-poppins font-bold text-[22px] md:text-[28px] leading-tight md:leading-[100%] text-center text-[#0E1629]">
            Reach our <span className="text-[#FA660F]">Help Desk</span> for support
          </h2>
          <p className="w-full max-w-[652px] font-poppins font-semibold text-[16px] leading-[24px] text-center text-[#6B7280]">
            Questions or need help? Our support team can help at each step:
          </p>
        </div>

        <div className="w-full max-w-[1320px] flex flex-col md:flex-row gap-8 md:gap-[40px] justify-center items-start">
          
          <div className="w-full md:w-[568px] flex flex-col">
            <h3 className="font-poppins font-semibold text-[20px] leading-[100%] text-[#0E1629] mb-[24px]">
              How This Helps
            </h3>

            <div className="relative flex flex-col gap-[32px]">
              {/* Connecting Line */}
              <div className="absolute left-[22px] top-[24px] bottom-[60px] w-[4px] bg-[#6B7280] z-0"></div>

              <div className="flex flex-row items-start gap-[16px] relative z-10">
                <div className="w-[48px] h-[48px] rounded-full bg-[#0E1629] flex items-center justify-center shrink-0">
                  <span className="font-poppins font-semibold text-[16px] leading-[100%] text-white">01</span>
                </div>
                <div className="flex flex-col gap-[6px] pt-[12px]">
                  <h4 className="font-poppins font-semibold text-[16px] leading-[100%] text-[#0E1629]">
                    Get in Touch
                  </h4>
                  <p className="font-poppins font-normal text-[14px] leading-[150%] text-[#6B7280]">
                    Leave your number and tell us what you need. Our team calls you back, usually within a day.
                  </p>
                </div>
              </div>

              <div className="flex flex-row items-start gap-[16px] relative z-10">
                <div className="w-[48px] h-[48px] rounded-full bg-[#0E1629] flex items-center justify-center shrink-0">
                  <span className="font-poppins font-semibold text-[16px] leading-[100%] text-white">02</span>
                </div>
                <div className="flex flex-col gap-[6px] pt-[12px]">
                  <h4 className="font-poppins font-semibold text-[16px] leading-[100%] text-[#0E1629]">
                    Counsellor review
                  </h4>
                  <p className="font-poppins font-normal text-[14px] leading-[150%] text-[#6B7280]">
                    A counsellor looks at your exam, scores and preferences and suggests options that fit them.
                  </p>
                </div>
              </div>

              <div className="flex flex-row items-start gap-[16px] relative z-10">
                <div className="w-[48px] h-[48px] rounded-full bg-[#0E1629] flex items-center justify-center shrink-0">
                  <span className="font-poppins font-semibold text-[16px] leading-[100%] text-white">03</span>
                </div>
                <div className="flex flex-col gap-[6px] pt-[12px]">
                  <h4 className="font-poppins font-semibold text-[16px] leading-[100%] text-[#0E1629]">
                    Plan together
                  </h4>
                  <p className="font-poppins font-normal text-[14px] leading-[150%] text-[#6B7280]">
                    We schedule a call and work through your shortlist, forms and deadlines with you.
                  </p>
                </div>
              </div>

            </div>
          </div>

          {/* The old form only showed "We will contact you soon" and sent nothing.
              QuickLeadForm saves a real lead (/api/leads/captureLead). */}
          <div className="w-full md:w-[712px] bg-white rounded-[16px] overflow-hidden">
            <QuickLeadForm
              heading="Contact us"
              subheading="Leave your number and our team will call you back, usually within a day."
              intent="About page: contact us"
              formId="about_contact"
              askCourse
              className="border-0 shadow-none"
            />
          </div>

        </div>
      </section>

      <SeoArticle {...aboutContent} />

      </div>
    </>
  );
}