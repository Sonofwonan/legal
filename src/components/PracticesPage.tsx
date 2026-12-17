import { useMemo, useState } from 'react';
import { ArrowLeft, ArrowRight, Check, Mail } from 'lucide-react';
import { ATTORNEYS, FIRM_ASSETS, PRACTICE_AREAS } from '../data/firmData';
import type { AppRoute, PracticeCategory } from '../types/legal';
import { ResilientImage } from './ResilientImage';

interface PracticesPageProps {
  selectedPracticeId?: string;
  onNavigate: (route: AppRoute) => void;
}

const CATEGORIES: PracticeCategory[] = ['All', 'Transactions', 'Commercial', 'Governance'];

export function PracticesPage({ selectedPracticeId, onNavigate }: PracticesPageProps) {
  const [category, setCategory] = useState<PracticeCategory>('All');

  const activePractice = useMemo(
    () => PRACTICE_AREAS.find((p) => p.id === selectedPracticeId) ?? null,
    [selectedPracticeId]
  );

  const filteredPractices = useMemo(() => {
    if (category === 'All') return PRACTICE_AREAS;
    return PRACTICE_AREAS.filter((item) => item.category === category);
  }, [category]);

  if (activePractice) {
    const leadAttorney = ATTORNEYS.find((a) => a.id === activePractice.leadAttorneyId) ?? ATTORNEYS[0];

    return (
      <main className="flex-1 bg-[#FFFFFF] py-12 lg:py-16">
        <div className="max-w-[1200px] mx-auto px-6">
          <button
            type="button"
            onClick={() => onNavigate({ page: 'practices' })}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1E50B5] hover:text-[#173F91] mb-6 cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Back to All Practice Areas</span>
          </button>

          <div className="pb-8 border-b border-[#DCE5F2]">
            <p className="text-xs font-semibold uppercase tracking-widest text-[#1E50B5] mb-2">
              {activePractice.category} Practice · {activePractice.responseSla}
            </p>
            <h1 className="font-editorial text-3xl sm:text-4xl lg:text-5xl font-semibold text-[#0F172A] text-balance max-w-3xl">
              {activePractice.title}
            </h1>
            <p className="mt-5 text-base leading-[1.7] text-[#475569] max-w-[68ch]">
              {activePractice.summary}
            </p>
          </div>

          <div className="mt-10 grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
            {/* Left Main Content */}
            <div className="lg:col-span-8 space-y-10">
              <div>
                <h2 className="font-editorial text-2xl font-semibold text-[#0F172A] mb-4">
                  How We Help Clients in This Area
                </h2>
                <ul className="space-y-3 bg-[#F4F7FB] border border-[#DCE5F2] rounded-lg p-6">
                  {activePractice.scope.map((item) => (
                    <li key={item} className="flex items-start gap-3 text-sm text-[#0F172A] leading-relaxed">
                      <Check className="w-4 h-4 text-[#1E50B5] shrink-0 mt-0.5" aria-hidden="true" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div>
                <h2 className="font-editorial text-2xl font-semibold text-[#0F172A] mb-4">
                  Representative Engagements
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  {activePractice.representativeMatters.map((matter) => (
                    <div key={matter.title} className="bg-[#FFFFFF] border border-[#DCE5F2] rounded-lg p-6">
                      <p className="font-mono text-xs font-medium text-[#1E50B5] tabular-nums">
                        {matter.valueOrScope}
                      </p>
                      <h3 className="mt-1.5 font-editorial text-xl font-semibold text-[#0F172A]">
                        {matter.title}
                      </h3>
                      <p className="mt-2.5 text-sm leading-relaxed text-[#475569]">{matter.outcome}</p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="bg-[#F4F7FB] border border-[#DCE5F2] rounded-lg p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
                <div>
                  <h2 className="font-editorial text-2xl font-semibold text-[#0F172A]">
                    Ready to discuss your matter?
                  </h2>
                  <p className="mt-1.5 text-sm text-[#475569]">
                    Book an in-person office appointment or send a confidential email brief to our team.
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-3 shrink-0">
                  <button
                    type="button"
                    onClick={() =>
                      onNavigate({
                        page: 'intake',
                        mode: 'office',
                        practiceId: activePractice.id,
                        attorneyId: leadAttorney.id,
                      })
                    }
                    className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-semibold text-[#FFFFFF] bg-[#1E50B5] hover:bg-[#173F91] rounded-md transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <span>Book Office Visit</span>
                    <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      onNavigate({
                        page: 'intake',
                        mode: 'email',
                        practiceId: activePractice.id,
                        attorneyId: leadAttorney.id,
                      })
                    }
                    className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold text-[#1E50B5] bg-[#FFFFFF] border border-[#DCE5F2] hover:border-[#1E50B5] rounded-md transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <Mail className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Email Inquiry</span>
                  </button>
                </div>
              </div>
            </div>

            {/* Right Sidebar: Practice Lead & Courtroom Photo */}
            <aside className="lg:col-span-4 space-y-6">
              <div className="bg-[#FFFFFF] border border-[#DCE5F2] rounded-lg overflow-hidden">
                <div className="aspect-[4/3] bg-[#E2E8F0] border-b border-[#DCE5F2]">
                  <ResilientImage
                    src={leadAttorney.portraitPath}
                    alt={`Close-up portrait of ${leadAttorney.name}`}
                    fallbackTitle={leadAttorney.name}
                    className="w-full h-full object-cover object-center"
                  />
                </div>
                <div className="p-5">
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#1E50B5]">
                    Practice Lead
                  </p>
                  <h3 className="mt-1 font-editorial text-2xl font-semibold text-[#0F172A]">
                    {leadAttorney.name}
                  </h3>
                  <p className="text-xs text-[#475569] mt-0.5">
                    {leadAttorney.title} · {leadAttorney.officeLocation}
                  </p>
                  <p className="mt-3 text-xs leading-relaxed text-[#475569]">
                    {leadAttorney.shortBio}
                  </p>
                  <button
                    type="button"
                    onClick={() => onNavigate({ page: 'attorneys', attorneyId: leadAttorney.id })}
                    className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-[#1E50B5] hover:underline cursor-pointer"
                  >
                    <span>Read {leadAttorney.name}&apos;s Full Profile</span>
                    <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                </div>
              </div>

              <div className="bg-[#FFFFFF] border border-[#DCE5F2] rounded-lg overflow-hidden">
                <div className="aspect-[4/3] bg-[#E2E8F0]">
                  <ResilientImage
                    src={FIRM_ASSETS.courtroomTable}
                    alt="Senior attorney reviewing legal briefs at counsel table"
                    fallbackTitle={activePractice.shortTitle}
                    className="w-full h-full object-cover object-center"
                  />
                </div>
                <div className="p-4 text-xs text-[#475569]">
                  <p className="font-semibold text-[#0F172A]">Engagement Options</p>
                  <p className="mt-1">{activePractice.engagementStructures.join(' · ')}</p>
                </div>
              </div>
            </aside>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="flex-1 bg-[#FFFFFF] py-12 lg:py-16">
      <div className="max-w-[1200px] mx-auto px-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-8 border-b border-[#DCE5F2]">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-widest text-[#1E50B5] mb-2">
              Practice Areas Directory
            </p>
            <h1 className="font-editorial text-3xl sm:text-4xl font-semibold text-[#0F172A]">
              Corporate, Commercial &amp; Regulatory Counsel
            </h1>
            <p className="mt-3 text-sm sm:text-base text-[#475569]">
              Select any practice area below to inspect representative engagements, advisory scope,
              and direct partner scheduling.
            </p>
          </div>

          <div
            className="inline-flex items-center gap-1 p-1 bg-[#F4F7FB] border border-[#DCE5F2] rounded-md self-start md:self-auto"
            role="tablist"
            aria-label="Filter practice areas"
          >
            {CATEGORIES.map((cat) => {
              const isActive = category === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setCategory(cat)}
                  className={`px-3.5 py-2 text-xs font-medium rounded-sm transition-colors whitespace-nowrap cursor-pointer ${
                    isActive
                      ? 'bg-[#1E50B5] text-[#FFFFFF] font-semibold'
                      : 'text-[#475569] hover:text-[#0F172A]'
                  }`}
                >
                  {cat === 'All' ? 'All Practices' : cat}
                </button>
              );
            })}
          </div>
        </div>

        <div className="mt-10 space-y-6">
          {filteredPractices.map((practice) => (
            <article
              key={practice.id}
              className="bg-[#FFFFFF] border border-[#DCE5F2] hover:border-[#1E50B5]/60 rounded-lg p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6 transition-colors"
            >
              <div className="max-w-3xl">
                <p className="text-xs font-semibold text-[#1E50B5]">
                  {practice.category} · Practice Lead: {practice.leadAttorneyName} · {practice.responseSla}
                </p>
                <h2 className="mt-2 font-editorial text-2xl sm:text-3xl font-semibold text-[#0F172A]">
                  {practice.title}
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-[#475569]">{practice.summary}</p>
              </div>

              <div className="flex flex-wrap lg:flex-col items-stretch sm:items-center lg:items-end gap-3 shrink-0">
                <button
                  type="button"
                  onClick={() => onNavigate({ page: 'practices', practiceId: practice.id })}
                  className="inline-flex items-center justify-center gap-2 px-5 py-2.5 text-xs font-semibold text-[#FFFFFF] bg-[#1E50B5] hover:bg-[#173F91] rounded-md transition-colors cursor-pointer whitespace-nowrap"
                >
                  <span>View Practice Details</span>
                  <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() =>
                    onNavigate({
                      page: 'intake',
                      mode: 'office',
                      practiceId: practice.id,
                      attorneyId: practice.leadAttorneyId,
                    })
                  }
                  className="inline-flex items-center justify-center px-4 py-2.5 text-xs font-semibold text-[#1E50B5] bg-[#F4F7FB] border border-[#DCE5F2] hover:border-[#1E50B5] rounded-md transition-colors cursor-pointer whitespace-nowrap"
                >
                  Consult With {practice.leadAttorneyName.split(' ')[0]}
                </button>
              </div>
            </article>
          ))}
        </div>
      </div>
    </main>
  );
}
