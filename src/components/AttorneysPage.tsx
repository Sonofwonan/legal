import { useMemo, useState } from 'react';
import { ArrowLeft, ArrowRight, Mail, MapPin } from 'lucide-react';
import { ATTORNEYS, PRACTICE_AREAS } from '../data/firmData';
import type { AppRoute, Attorney } from '../types/legal';
import { ResilientImage } from './ResilientImage';

interface AttorneysPageProps {
  selectedAttorneyId?: string;
  onNavigate: (route: AppRoute) => void;
}

type SpecialtyFilter = 'All' | Attorney['specialtyGroup'];
const FILTERS: SpecialtyFilter[] = ['All', 'M&A & Finance', 'Commercial & IP', 'Governance & Regulatory'];

export function AttorneysPage({ selectedAttorneyId, onNavigate }: AttorneysPageProps) {
  const [filter, setFilter] = useState<SpecialtyFilter>('All');

  const activeAttorney = useMemo(
    () => ATTORNEYS.find((a) => a.id === selectedAttorneyId) ?? null,
    [selectedAttorneyId]
  );

  const visibleAttorneys = useMemo(() => {
    if (filter === 'All') return ATTORNEYS;
    return ATTORNEYS.filter((att) => att.specialtyGroup === filter);
  }, [filter]);

  const getPracticeObjects = (practiceIds: string[]) => {
    return practiceIds
      .map((id) => PRACTICE_AREAS.find((p) => p.id === id))
      .filter((p): p is NonNullable<typeof p> => Boolean(p));
  };

  if (activeAttorney) {
    const practices = getPracticeObjects(activeAttorney.practiceIds);

    return (
      <main className="flex-1 bg-[#FFFFFF] py-12 lg:py-16">
        <div className="max-w-[1200px] mx-auto px-6">
          <button
            type="button"
            onClick={() => onNavigate({ page: 'attorneys' })}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1E50B5] hover:text-[#173F91] mb-6 cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Back to All Senior Partners</span>
          </button>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
            {/* Left Portrait & Credentials Column */}
            <div className="lg:col-span-4 space-y-6">
              <div className="aspect-[4/3] bg-[#E2E8F0] border border-[#DCE5F2] rounded-lg overflow-hidden">
                <ResilientImage
                  src={activeAttorney.portraitPath}
                  alt={`Close-up portrait of ${activeAttorney.name}, ${activeAttorney.title}`}
                  fallbackTitle={activeAttorney.name}
                  className="w-full h-full object-cover object-center"
                />
              </div>

              <div className="bg-[#F4F7FB] border border-[#DCE5F2] rounded-lg p-5 space-y-5">
                <div>
                  <h2 className="text-xs font-semibold uppercase tracking-wider text-[#1E50B5] mb-2">
                    Primary Office
                  </h2>
                  <p className="text-sm font-medium text-[#0F172A] inline-flex items-center gap-1.5">
                    <MapPin className="w-4 h-4 text-[#1E50B5]" aria-hidden="true" />
                    <span>{activeAttorney.officeLocation}</span>
                  </p>
                </div>

                <div className="border-t border-[#DCE5F2] pt-4">
                  <h2 className="text-xs font-semibold uppercase tracking-wider text-[#1E50B5] mb-2">
                    Education
                  </h2>
                  <ul className="space-y-1.5 text-xs text-[#475569] leading-relaxed">
                    {activeAttorney.education.map((edu) => (
                      <li key={edu}>{edu}</li>
                    ))}
                  </ul>
                </div>

                <div className="border-t border-[#DCE5F2] pt-4">
                  <h2 className="text-xs font-semibold uppercase tracking-wider text-[#1E50B5] mb-2">
                    Bar Admissions
                  </h2>
                  <ul className="space-y-1.5 text-xs text-[#475569] leading-relaxed">
                    {activeAttorney.barAdmissions.map((bar) => (
                      <li key={bar}>{bar}</li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>

            {/* Right Biography & Consultation Actions */}
            <div className="lg:col-span-8 space-y-8">
              <div className="pb-6 border-b border-[#DCE5F2]">
                <p className="text-xs font-semibold uppercase tracking-widest text-[#1E50B5]">
                  {activeAttorney.title} · {activeAttorney.experienceYears} Years in Practice ·{' '}
                  {activeAttorney.jurisdictions}
                </p>
                <h1 className="mt-2 font-editorial text-4xl sm:text-5xl font-semibold text-[#0F172A]">
                  {activeAttorney.name}
                </h1>
                <div className="mt-3 flex flex-wrap gap-3">
                  {practices.map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => onNavigate({ page: 'practices', practiceId: p.id })}
                      className="text-xs font-semibold text-[#1E50B5] hover:underline cursor-pointer"
                    >
                      {p.title}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <h2 className="font-editorial text-2xl font-semibold text-[#0F172A] mb-3">
                  Practice Background
                </h2>
                <p className="text-base leading-[1.75] text-[#475569] max-w-[68ch]">
                  {activeAttorney.fullBio}
                </p>
              </div>

              <div>
                <h2 className="font-editorial text-2xl font-semibold text-[#0F172A] mb-4">
                  Selected Engagements &amp; Decisions
                </h2>
                <ul className="space-y-3 bg-[#F4F7FB] border border-[#DCE5F2] rounded-lg p-6">
                  {activeAttorney.notableTransactions.map((tx) => (
                    <li key={tx} className="text-sm text-[#0F172A] leading-relaxed">
                      — {tx}
                    </li>
                  ))}
                </ul>
              </div>

              <div className="bg-[#EBF2FD] border border-[#1E50B5]/25 rounded-lg p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
                <div>
                  <h2 className="font-editorial text-2xl font-semibold text-[#0F172A]">
                    Consult with {activeAttorney.name}
                  </h2>
                  <p className="mt-1 text-sm text-[#475569]">{activeAttorney.consultationFormat}</p>
                </div>
                <div className="flex flex-wrap items-center gap-3 shrink-0">
                  <button
                    type="button"
                    onClick={() =>
                      onNavigate({
                        page: 'intake',
                        mode: 'office',
                        practiceId: activeAttorney.practiceIds[0],
                        attorneyId: activeAttorney.id,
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
                        practiceId: activeAttorney.practiceIds[0],
                        attorneyId: activeAttorney.id,
                      })
                    }
                    className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold text-[#1E50B5] bg-[#FFFFFF] border border-[#DCE5F2] hover:border-[#1E50B5] rounded-md transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <Mail className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Email {activeAttorney.name.split(' ')[0]}</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="flex-1 bg-[#F4F7FB] py-12 lg:py-16">
      <div className="max-w-[1200px] mx-auto px-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-8 border-b border-[#DCE5F2]">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-widest text-[#1E50B5] mb-2">
              Attorney Directory
            </p>
            <h1 className="font-editorial text-3xl sm:text-4xl font-semibold text-[#0F172A]">
              Meet Our Senior Partners
            </h1>
            <p className="mt-3 text-sm sm:text-base text-[#475569]">
              Every client matter is led directly by a senior partner—no handoffs to junior call centers.
            </p>
          </div>

          <div
            className="inline-flex flex-wrap items-center gap-1 p-1 bg-[#FFFFFF] border border-[#DCE5F2] rounded-md self-start md:self-auto"
            role="tablist"
            aria-label="Filter partners by specialty"
          >
            {FILTERS.map((item) => {
              const isActive = filter === item;
              return (
                <button
                  key={item}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setFilter(item)}
                  className={`px-3.5 py-2 text-xs font-medium rounded-sm transition-colors whitespace-nowrap cursor-pointer ${
                    isActive
                      ? 'bg-[#1E50B5] text-[#FFFFFF] font-semibold'
                      : 'text-[#475569] hover:text-[#0F172A]'
                  }`}
                >
                  {item === 'All' ? 'All Partners' : item}
                </button>
              );
            })}
          </div>
        </div>

        <div className="mt-10 grid grid-cols-1 md:grid-cols-2 gap-8">
          {visibleAttorneys.map((attorney) => (
            <article
              key={attorney.id}
              className="bg-[#FFFFFF] border border-[#DCE5F2] rounded-lg overflow-hidden grid grid-cols-1 sm:grid-cols-12"
            >
              <button
                type="button"
                onClick={() => onNavigate({ page: 'attorneys', attorneyId: attorney.id })}
                className="sm:col-span-5 aspect-[4/3] sm:aspect-auto bg-[#E2E8F0] overflow-hidden cursor-pointer"
                aria-label={`Open full profile for ${attorney.name}`}
              >
                <ResilientImage
                  src={attorney.portraitPath}
                  alt={`Close-up portrait of ${attorney.name}`}
                  fallbackTitle={attorney.name}
                  className="w-full h-full object-cover object-center"
                />
              </button>

              <div className="sm:col-span-7 p-6 flex flex-col justify-between">
                <div>
                  <p className="text-xs text-[#475569]">
                    {attorney.title} · {attorney.experienceYears} Yrs
                  </p>
                  <h2 className="mt-1 font-editorial text-2xl font-semibold text-[#0F172A]">
                    <button
                      type="button"
                      onClick={() => onNavigate({ page: 'attorneys', attorneyId: attorney.id })}
                      className="text-left hover:text-[#1E50B5] transition-colors cursor-pointer"
                    >
                      {attorney.name}
                    </button>
                  </h2>
                  <p className="mt-1 text-xs font-semibold text-[#1E50B5]">
                    {attorney.officeLocation} · {attorney.jurisdictions}
                  </p>
                  <p className="mt-3 text-xs leading-relaxed text-[#475569]">{attorney.shortBio}</p>
                </div>

                <div className="mt-5 pt-4 border-t border-[#DCE5F2] flex flex-wrap items-center justify-between gap-3">
                  <button
                    type="button"
                    onClick={() => onNavigate({ page: 'attorneys', attorneyId: attorney.id })}
                    className="text-xs font-semibold text-[#0F172A] hover:text-[#1E50B5] underline underline-offset-4 cursor-pointer"
                  >
                    Read Full Profile
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      onNavigate({
                        page: 'intake',
                        mode: 'office',
                        practiceId: attorney.practiceIds[0],
                        attorneyId: attorney.id,
                      })
                    }
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-[#FFFFFF] bg-[#1E50B5] hover:bg-[#173F91] rounded-md transition-colors cursor-pointer"
                  >
                    <span>Book With {attorney.name.split(' ')[0]}</span>
                    <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </main>
  );
}
