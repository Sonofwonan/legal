import { ArrowRight, Mail, MessageSquare } from 'lucide-react';
import {
  ATTORNEYS,
  CLIENT_TESTIMONIALS,
  FIRM_ASSETS,
  FIRM_CREDENTIALS,
  PRACTICE_AREAS,
} from '../data/firmData';
import type { AppRoute } from '../types/legal';
import { ResilientImage } from './ResilientImage';

interface HomePageProps {
  onNavigate: (route: AppRoute) => void;
}

export function HomePage({ onNavigate }: HomePageProps) {
  return (
    <main className="flex-1">
      {/* Light, Open Legal Consultancy Hero */}
      <section className="bg-[#F4F7FB] border-b border-[#DCE5F2]">
        <div className="max-w-[1200px] mx-auto px-6 py-12 lg:py-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
            <div className="lg:col-span-6 flex flex-col justify-between py-2">
              <div>
                <p className="text-xs font-semibold tracking-widest uppercase text-[#1E50B5] mb-4">
                  Corporate &amp; Commercial Legal Consultancy · Since 1998
                </p>

                <h1 className="font-editorial text-[clamp(2.25rem,3.8vw,3.45rem)] leading-[1.1] font-semibold text-[#0F172A] text-balance tracking-tight">
                  Trusted legal counsel built around real business decisions.
                </h1>

                <p className="mt-5 text-base leading-[1.7] text-[#475569] max-w-[54ch]">
                  Harlow &amp; Vance LLP helps corporate boards, founders, and general counsel
                  navigate mergers, commercial agreements, governance, and court disputes. Every
                  inquiry goes straight to a senior partner—via scheduled office meetings or clear
                  written email consultations.
                </p>
              </div>

              <div className="mt-9 pt-7 border-t border-[#DCE5F2] flex flex-wrap items-center gap-4">
                <button
                  type="button"
                  onClick={() => onNavigate({ page: 'intake', mode: 'office' })}
                  className="inline-flex items-center gap-2 px-6 py-3.5 text-sm font-semibold text-[#FFFFFF] bg-[#1E50B5] hover:bg-[#173F91] rounded-md transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1E50B5]"
                >
                  <span>Book a Consultation</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>

                <button
                  type="button"
                  onClick={() => onNavigate({ page: 'intake', mode: 'email' })}
                  className="inline-flex items-center gap-2 px-5 py-3.5 text-sm font-semibold text-[#1E50B5] bg-[#FFFFFF] border border-[#DCE5F2] hover:border-[#1E50B5] rounded-md transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1E50B5]"
                >
                  <Mail className="w-4 h-4" aria-hidden="true" />
                  <span>Send an Email Inquiry</span>
                </button>
              </div>
            </div>

            <div className="lg:col-span-6 flex">
              <div className="w-full min-h-[280px] lg:min-h-[410px] bg-[#E2E8F0] border border-[#DCE5F2] rounded-lg overflow-hidden">
                <ResilientImage
                  src={FIRM_ASSETS.courthouseHero}
                  alt="Senior attorneys walking down the granite steps of the federal courthouse"
                  fallbackTitle="Harlow & Vance LLP"
                  className="w-full h-full object-cover object-center"
                />
              </div>
            </div>
          </div>

          {/* 4-Column Firm Approach Strip */}
          <div className="mt-12 pt-9 border-t border-[#DCE5F2] grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {FIRM_CREDENTIALS.map((item) => (
              <div key={item.title} className="space-y-1.5">
                <h2 className="font-sans text-sm font-semibold text-[#0F172A]">{item.title}</h2>
                <p className="text-xs leading-relaxed text-[#475569]">{item.detail}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Practice Areas Overview Linking to Dedicated Practice Pages */}
      <section className="bg-[#FFFFFF] border-b border-[#DCE5F2] py-16">
        <div className="max-w-[1200px] mx-auto px-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-8 border-b border-[#DCE5F2]">
            <div>
              <p className="text-xs font-semibold tracking-widest uppercase text-[#1E50B5] mb-2">
                How We Advise
              </p>
              <h2 className="font-editorial text-3xl font-semibold text-[#0F172A]">
                Explore Our Practice Areas
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigate({ page: 'practices' })}
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#1E50B5] hover:text-[#173F91] cursor-pointer whitespace-nowrap"
            >
              <span>View Full Practice Directory</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>

          <div className="mt-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {PRACTICE_AREAS.map((practice) => (
              <button
                key={practice.id}
                type="button"
                onClick={() => onNavigate({ page: 'practices', practiceId: practice.id })}
                className="text-left bg-[#FFFFFF] border border-[#DCE5F2] hover:border-[#1E50B5] hover:bg-[#F4F7FB]/50 rounded-lg p-6 flex flex-col justify-between transition-colors cursor-pointer group"
              >
                <div>
                  <p className="text-xs font-medium text-[#1E50B5]">
                    {practice.category} · {practice.leadAttorneyName}
                  </p>
                  <h3 className="mt-2 font-editorial text-xl font-semibold text-[#0F172A] group-hover:text-[#1E50B5] transition-colors">
                    {practice.title}
                  </h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-[#475569] line-clamp-3">
                    {practice.summary}
                  </p>
                </div>

                <span className="mt-5 inline-flex items-center gap-1.5 text-xs font-semibold text-[#1E50B5]">
                  <span>Open Practice Page</span>
                  <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </span>
              </button>
            ))}

            {/* Quick Live Desk Chat Card */}
            <div className="bg-[#EBF2FD] border border-[#1E50B5]/25 rounded-lg p-6 flex flex-col justify-between">
              <div>
                <p className="text-xs font-semibold text-[#1E50B5]">Client Desk Support</p>
                <h3 className="mt-2 font-editorial text-xl font-semibold text-[#0F172A]">
                  Not sure where to start?
                </h3>
                <p className="mt-2.5 text-sm leading-relaxed text-[#475569]">
                  Ask our AI Legal Desk Assistant inside the Client Portal to match your matter
                  with the right senior partner or prepare your email brief.
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate({ page: 'portal', tab: 'chat' })}
                className="mt-5 inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-semibold text-[#FFFFFF] bg-[#1E50B5] hover:bg-[#173F91] rounded-md transition-colors cursor-pointer self-start"
              >
                <MessageSquare className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Open Live Legal Chat</span>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Seasoned Senior Partners Preview */}
      <section className="bg-[#F4F7FB] border-b border-[#DCE5F2] py-16">
        <div className="max-w-[1200px] mx-auto px-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-8 border-b border-[#DCE5F2]">
            <div>
              <p className="text-xs font-semibold tracking-widest uppercase text-[#1E50B5] mb-2">
                Leadership
              </p>
              <h2 className="font-editorial text-3xl font-semibold text-[#0F172A]">
                Meet Our Senior Partners
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigate({ page: 'attorneys' })}
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#1E50B5] hover:text-[#173F91] cursor-pointer whitespace-nowrap"
            >
              <span>Browse All Attorneys</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>

          <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {ATTORNEYS.map((attorney) => (
              <button
                key={attorney.id}
                type="button"
                onClick={() => onNavigate({ page: 'attorneys', attorneyId: attorney.id })}
                className="text-left bg-[#FFFFFF] border border-[#DCE5F2] hover:border-[#1E50B5] rounded-lg overflow-hidden flex flex-col justify-between transition-colors cursor-pointer group"
              >
                <div>
                  <div className="aspect-[4/3] bg-[#E2E8F0] overflow-hidden border-b border-[#DCE5F2]">
                    <ResilientImage
                      src={attorney.portraitPath}
                      alt={`Close-up portrait of ${attorney.name}, ${attorney.title}`}
                      fallbackTitle={attorney.name}
                      className="w-full h-full object-cover object-center transition-transform duration-300 group-hover:scale-[1.02]"
                    />
                  </div>
                  <div className="p-5">
                    <p className="text-xs text-[#475569]">
                      {attorney.title} · {attorney.experienceYears} Yrs
                    </p>
                    <h3 className="mt-1 font-editorial text-xl font-semibold text-[#0F172A] group-hover:text-[#1E50B5] transition-colors">
                      {attorney.name}
                    </h3>
                    <p className="mt-1 text-xs font-medium text-[#1E50B5]">{attorney.officeLocation}</p>
                    <p className="mt-2.5 text-xs leading-relaxed text-[#475569]">
                      {attorney.shortBio}
                    </p>
                  </div>
                </div>
                <div className="px-5 py-3 border-t border-[#DCE5F2] bg-[#F8FAFC] text-xs font-semibold text-[#1E50B5] flex items-center justify-between">
                  <span>View Full Profile</span>
                  <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </div>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Client Voices & Consultation Invitation */}
      <section className="bg-[#FFFFFF] py-16">
        <div className="max-w-[1200px] mx-auto px-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {CLIENT_TESTIMONIALS.map((item) => (
              <blockquote
                key={item.author}
                className="bg-[#F4F7FB] border border-[#DCE5F2] rounded-lg p-6 sm:p-8 flex flex-col justify-between"
              >
                <p className="font-editorial italic text-xl leading-relaxed text-[#0F172A]">
                  “{item.quote}”
                </p>
                <footer className="mt-6 pt-4 border-t border-[#DCE5F2] flex flex-wrap items-center justify-between gap-2 text-xs">
                  <span className="font-semibold text-[#0F172A]">
                    {item.author}{' '}
                    <span className="font-normal text-[#475569]">
                      — {item.role}, {item.organization}
                    </span>
                  </span>
                  <span className="text-[#1E50B5] font-semibold">{item.matterContext}</span>
                </footer>
              </blockquote>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}
