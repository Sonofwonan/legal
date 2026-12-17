import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { ArrowRight, Building2, Calendar, CheckCircle2, Clock, Mail, ShieldCheck } from 'lucide-react';
import { ATTORNEYS, OFFICE_FORMATS, PRACTICE_AREAS, getUpcomingBusinessDays } from '../data/firmData';
import {
  createConsultationRecord,
  formatReadableDate,
  getReservedSlotsForAttorneyDate,
  loadClientProfile,
  saveClientProfile,
} from '../services/consultationStore';
import type { AppRoute, ConsultationRecord, MatterUrgency, MeetingFormat } from '../types/legal';
import { ResilientImage } from './ResilientImage';

interface CaseIntakePageProps {
  initialMode?: 'office' | 'email' | 'process';
  initialPracticeId?: string;
  initialAttorneyId?: string;
  onNavigate: (route: AppRoute) => void;
}

const URGENCY_OPTIONS: MatterUrgency[] = [
  'Standard (5-7 Business Days)',
  'Priority (48 Hours)',
  'Time-Sensitive Transaction (24 Hours)',
];

export function CaseIntakePage({
  initialMode = 'office',
  initialPracticeId,
  initialAttorneyId,
  onNavigate,
}: CaseIntakePageProps) {
  const businessDays = useMemo(() => getUpcomingBusinessDays(10), []);
  const initialProfile = useMemo(() => loadClientProfile(), []);

  const [subPage, setSubPage] = useState<'office' | 'email' | 'process'>(initialMode);
  const [practiceId, setPracticeId] = useState<string>(initialPracticeId ?? PRACTICE_AREAS[0].id);
  const [attorneyId, setAttorneyId] = useState<string>(initialAttorneyId ?? ATTORNEYS[0].id);

  const [selectedDate, setSelectedDate] = useState<string>(businessDays[0]?.iso ?? '');
  const [selectedTime, setSelectedTime] = useState<string>('');
  const [officeLocation, setOfficeLocation] = useState<Exclude<MeetingFormat, 'Email Consultation'>>(
    'New York Office'
  );

  const [clientName, setClientName] = useState(initialProfile.name);
  const [clientEmail, setClientEmail] = useState(initialProfile.email);
  const [companyName, setCompanyName] = useState(initialProfile.company);
  const [urgency, setUrgency] = useState<MatterUrgency>('Standard (5-7 Business Days)');
  const [counterpartyContext, setCounterpartyContext] = useState('');
  const [matterSummary, setMatterSummary] = useState('');
  const [conflictAcknowledged, setConflictAcknowledged] = useState(false);

  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [confirmedRecord, setConfirmedRecord] = useState<ConsultationRecord | null>(null);
  const [slotRefreshTick, setSlotRefreshTick] = useState(0);

  useEffect(() => {
    setSubPage(initialMode);
    setConfirmedRecord(null);
    setErrorMessage(null);
  }, [initialMode]);

  useEffect(() => {
    if (initialPracticeId) setPracticeId(initialPracticeId);
  }, [initialPracticeId]);

  useEffect(() => {
    if (initialAttorneyId) setAttorneyId(initialAttorneyId);
  }, [initialAttorneyId]);

  const activePractice = useMemo(
    () => PRACTICE_AREAS.find((p) => p.id === practiceId) ?? PRACTICE_AREAS[0],
    [practiceId]
  );

  const activeAttorney = useMemo(
    () => ATTORNEYS.find((a) => a.id === attorneyId) ?? ATTORNEYS[0],
    [attorneyId]
  );

  const reservedSlots = useMemo(() => {
    void slotRefreshTick;
    if (!selectedDate) return [];
    return getReservedSlotsForAttorneyDate(activeAttorney.id, selectedDate);
  }, [activeAttorney.id, selectedDate, slotRefreshTick]);

  useEffect(() => {
    const firstAvailable = activeAttorney.availableSlots.find((s) => !reservedSlots.includes(s)) ?? '';
    if (!selectedTime || reservedSlots.includes(selectedTime) || !activeAttorney.availableSlots.includes(selectedTime)) {
      setSelectedTime(firstAvailable);
    }
  }, [activeAttorney, reservedSlots, selectedTime]);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    const trimmedName = clientName.trim();
    const trimmedEmail = clientEmail.trim();
    const trimmedCompany = companyName.trim();
    const trimmedSummary = matterSummary.trim();

    if (!trimmedName || !trimmedEmail || !trimmedCompany) {
      setErrorMessage('Please enter your name, business email, and company name.');
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(trimmedEmail)) {
      setErrorMessage('Please enter a valid email address so our partners can reply.');
      return;
    }

    if (trimmedSummary.length < 20) {
      setErrorMessage('Please share at least 20 characters describing how we can help.');
      return;
    }

    if (!conflictAcknowledged) {
      setErrorMessage('Please confirm the conflict-review notice before sending your request.');
      return;
    }

    const isOffice = subPage === 'office';
    if (isOffice && (!selectedDate || !selectedTime)) {
      setErrorMessage('Please choose an available date and time slot for your office visit.');
      return;
    }

    try {
      const created = createConsultationRecord({
        type: isOffice ? 'consultation' : 'inquiry',
        practiceAreaId: activePractice.id,
        practiceAreaTitle: activePractice.title,
        attorneyId: activeAttorney.id,
        attorneyName: activeAttorney.name,
        scheduledDate: isOffice ? selectedDate : null,
        scheduledTime: isOffice ? selectedTime : null,
        meetingFormat: isOffice ? officeLocation : 'Email Consultation',
        clientName: trimmedName,
        clientEmail: trimmedEmail,
        companyName: trimmedCompany,
        urgency,
        counterpartyContext: counterpartyContext.trim() || 'Not specified',
        matterSummary: trimmedSummary,
        conflictAcknowledged: true,
      });

      saveClientProfile({
        name: trimmedName,
        email: trimmedEmail,
        company: trimmedCompany,
      });

      setConfirmedRecord(created);
      setSlotRefreshTick((t) => t + 1);
      setMatterSummary('');
      setCounterpartyContext('');
      setConflictAcknowledged(false);
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : 'Unable to save your request. Please choose another time slot.'
      );
    }
  };

  return (
    <main className="flex-1 bg-[#F4F7FB] py-12 lg:py-16">
      <div className="max-w-[1200px] mx-auto px-6">
        {/* Page Header & Sub-Page Switcher */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-8 border-b border-[#DCE5F2]">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-widest text-[#1E50B5] mb-2">
              Case Intake &amp; Appointments
            </p>
            <h1 className="font-editorial text-3xl sm:text-4xl font-semibold text-[#0F172A]">
              {subPage === 'office'
                ? 'Schedule an In-Person Office Consultation'
                : subPage === 'email'
                ? 'Send an Email Consultation Inquiry'
                : 'How Our Consultation Process & Fees Work'}
            </h1>
            <p className="mt-3 text-sm sm:text-base text-[#475569]">
              {subPage === 'process'
                ? 'Clear steps, transparent engagement options, and direct partner communication.'
                : 'Tell us about your business matter. We verify conflicts within one business day and respond directly.'}
            </p>
          </div>

          <div
            className="inline-flex flex-wrap items-center gap-1 p-1 bg-[#FFFFFF] border border-[#DCE5F2] rounded-md self-start lg:self-auto"
            role="tablist"
            aria-label="Case intake options"
          >
            <button
              type="button"
              role="tab"
              aria-selected={subPage === 'office'}
              onClick={() => {
                setSubPage('office');
                setConfirmedRecord(null);
              }}
              className={`px-3.5 py-2 text-xs font-medium rounded-sm transition-colors whitespace-nowrap cursor-pointer ${
                subPage === 'office'
                  ? 'bg-[#1E50B5] text-[#FFFFFF] font-semibold'
                  : 'text-[#475569] hover:text-[#0F172A]'
              }`}
            >
              Office Consultation
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={subPage === 'email'}
              onClick={() => {
                setSubPage('email');
                setConfirmedRecord(null);
              }}
              className={`px-3.5 py-2 text-xs font-medium rounded-sm transition-colors whitespace-nowrap cursor-pointer ${
                subPage === 'email'
                  ? 'bg-[#1E50B5] text-[#FFFFFF] font-semibold'
                  : 'text-[#475569] hover:text-[#0F172A]'
              }`}
            >
              Email Inquiry
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={subPage === 'process'}
              onClick={() => {
                setSubPage('process');
                setConfirmedRecord(null);
              }}
              className={`px-3.5 py-2 text-xs font-medium rounded-sm transition-colors whitespace-nowrap cursor-pointer ${
                subPage === 'process'
                  ? 'bg-[#1E50B5] text-[#FFFFFF] font-semibold'
                  : 'text-[#475569] hover:text-[#0F172A]'
              }`}
            >
              Process &amp; Fees
            </button>
          </div>
        </div>

        {subPage === 'process' ? (
          <div className="mt-10 space-y-8">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="bg-[#FFFFFF] border border-[#DCE5F2] rounded-lg p-6 space-y-3">
                <ShieldCheck className="w-6 h-6 text-[#1E50B5]" aria-hidden="true" />
                <h2 className="font-editorial text-xl font-semibold text-[#0F172A]">
                  Step 1: Conflict Review
                </h2>
                <p className="text-sm leading-relaxed text-[#475569]">
                  Before discussing confidential deal details, our team runs an immediate conflict
                  check across all offices using the counterparty names you provide.
                </p>
              </div>
              <div className="bg-[#FFFFFF] border border-[#DCE5F2] rounded-lg p-6 space-y-3">
                <Mail className="w-6 h-6 text-[#1E50B5]" aria-hidden="true" />
                <h2 className="font-editorial text-xl font-semibold text-[#0F172A]">
                  Step 2: Email or Office Review
                </h2>
                <p className="text-sm leading-relaxed text-[#475569]">
                  You choose whether to meet a senior partner in our New York, D.C., or Chicago
                  offices or conduct your consultation directly via written email correspondence.
                </p>
              </div>
              <div className="bg-[#FFFFFF] border border-[#DCE5F2] rounded-lg p-6 space-y-3">
                <Building2 className="w-6 h-6 text-[#1E50B5]" aria-hidden="true" />
                <h2 className="font-editorial text-xl font-semibold text-[#0F172A]">
                  Step 3: Clear Scope &amp; Fee Proposal
                </h2>
                <p className="text-sm leading-relaxed text-[#475569]">
                  After your initial consultation, we send a written engagement letter outlining
                  fixed-fee milestones or transparent monthly retainers—no surprise billing.
                </p>
              </div>
            </div>

            <div className="bg-[#FFFFFF] border border-[#DCE5F2] rounded-lg p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
              <div>
                <h2 className="font-editorial text-2xl font-semibold text-[#0F172A]">
                  Ready to submit your matter?
                </h2>
                <p className="mt-1 text-sm text-[#475569]">
                  Choose your preferred consultation style to get started.
                </p>
              </div>
              <div className="flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() => setSubPage('office')}
                  className="px-5 py-2.5 text-xs font-semibold text-[#FFFFFF] bg-[#1E50B5] hover:bg-[#173F91] rounded-md cursor-pointer"
                >
                  Schedule Office Visit
                </button>
                <button
                  type="button"
                  onClick={() => setSubPage('email')}
                  className="px-5 py-2.5 text-xs font-semibold text-[#1E50B5] bg-[#F4F7FB] border border-[#DCE5F2] hover:border-[#1E50B5] rounded-md cursor-pointer"
                >
                  Send Email Inquiry
                </button>
              </div>
            </div>
          </div>
        ) : confirmedRecord ? (
          <div className="mt-10 bg-[#FFFFFF] border border-[#DCE5F2] rounded-lg p-8 sm:p-10 max-w-3xl mx-auto">
            <div className="flex items-start gap-4 pb-6 border-b border-[#DCE5F2]">
              <CheckCircle2 className="w-7 h-7 text-[#0D7A6F] shrink-0 mt-0.5" aria-hidden="true" />
              <div>
                <p className="font-mono text-xs font-medium text-[#1E50B5] tabular-nums">
                  Reference ID · {confirmedRecord.referenceId}
                </p>
                <h2 className="mt-1 font-editorial text-3xl font-semibold text-[#0F172A]">
                  {confirmedRecord.type === 'consultation'
                    ? 'Your Office Appointment Is Booked'
                    : 'Your Email Inquiry Has Been Sent'}
                </h2>
                <p className="mt-2 text-sm text-[#475569]">
                  You can review this appointment and exchange email messages anytime inside your
                  Client Portal under{' '}
                  <span className="font-medium text-[#0F172A]">{confirmedRecord.clientEmail}</span>.
                </p>
              </div>
            </div>

            <dl className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-5 text-sm">
              <div>
                <dt className="text-xs text-[#475569]">Practice Area</dt>
                <dd className="mt-1 font-medium text-[#0F172A]">{confirmedRecord.practiceAreaTitle}</dd>
              </div>
              <div>
                <dt className="text-xs text-[#475569]">Partner Assigned</dt>
                <dd className="mt-1 font-medium text-[#0F172A]">{confirmedRecord.attorneyName}</dd>
              </div>
              <div>
                <dt className="text-xs text-[#475569]">Consultation Details</dt>
                <dd className="mt-1 font-mono text-xs font-medium text-[#1E50B5] tabular-nums">
                  {confirmedRecord.type === 'consultation'
                    ? `${formatReadableDate(confirmedRecord.scheduledDate)} · ${confirmedRecord.scheduledTime} (${confirmedRecord.meetingFormat})`
                    : 'Email Consultation · Partner Reply Within 24 Hours'}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-[#475569]">Company &amp; Priority</dt>
                <dd className="mt-1 font-medium text-[#0F172A]">
                  {confirmedRecord.companyName} · {confirmedRecord.urgency}
                </dd>
              </div>
            </dl>

            <div className="mt-8 pt-6 border-t border-[#DCE5F2] flex flex-wrap items-center justify-between gap-4">
              <button
                type="button"
                onClick={() => setConfirmedRecord(null)}
                className="text-xs font-semibold text-[#1E50B5] hover:underline cursor-pointer"
              >
                Send Another Request
              </button>
              <button
                type="button"
                onClick={() => onNavigate({ page: 'portal', tab: 'bookings' })}
                className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-semibold text-[#FFFFFF] bg-[#1E50B5] hover:bg-[#173F91] rounded-md transition-colors cursor-pointer"
              >
                <span>Go to Client Portal</span>
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start" noValidate>
            {/* Left Selection Column */}
            <div className="lg:col-span-5 space-y-6 bg-[#FFFFFF] border border-[#DCE5F2] rounded-lg p-6 sm:p-7">
              <div>
                <label htmlFor="intake-practice" className="block text-xs font-semibold text-[#0F172A] mb-2">
                  Which area best fits your matter?
                </label>
                <select
                  id="intake-practice"
                  value={activePractice.id}
                  onChange={(e) => {
                    const nextId = e.target.value;
                    setPracticeId(nextId);
                    const matched = PRACTICE_AREAS.find((p) => p.id === nextId);
                    if (matched) setAttorneyId(matched.leadAttorneyId);
                  }}
                  className="w-full px-3.5 py-2.5 text-sm bg-[#F4F7FB] border border-[#DCE5F2] rounded-md text-[#0F172A] focus:outline-2 focus:outline-[#1E50B5]"
                >
                  {PRACTICE_AREAS.map((practice) => (
                    <option key={practice.id} value={practice.id}>
                      {practice.shortTitle}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="intake-attorney" className="block text-xs font-semibold text-[#0F172A] mb-2">
                  Preferred Senior Partner
                </label>
                <select
                  id="intake-attorney"
                  value={activeAttorney.id}
                  onChange={(e) => setAttorneyId(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm bg-[#F4F7FB] border border-[#DCE5F2] rounded-md text-[#0F172A] focus:outline-2 focus:outline-[#1E50B5]"
                >
                  {ATTORNEYS.map((att) => (
                    <option key={att.id} value={att.id}>
                      {att.name} — {att.title} ({att.officeLocation})
                    </option>
                  ))}
                </select>

                <div className="mt-3 p-3 bg-[#F4F7FB] border border-[#DCE5F2] rounded-md flex items-center gap-3.5">
                  <div className="w-16 h-12 shrink-0 bg-[#E2E8F0] rounded-sm overflow-hidden">
                    <ResilientImage
                      src={activeAttorney.portraitPath}
                      alt={activeAttorney.name}
                      fallbackTitle={activeAttorney.name}
                      className="w-full h-full object-cover object-center"
                    />
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-[#0F172A] truncate">{activeAttorney.name}</p>
                    <p className="text-xs text-[#475569] truncate">{activeAttorney.jurisdictions}</p>
                  </div>
                </div>
              </div>

              {subPage === 'office' ? (
                <>
                  <div>
                    <span className="block text-xs font-semibold text-[#0F172A] mb-2">
                      Choose Office Location
                    </span>
                    <div className="grid grid-cols-1 gap-2">
                      {OFFICE_FORMATS.map((loc) => (
                        <button
                          key={loc}
                          type="button"
                          onClick={() => setOfficeLocation(loc)}
                          className={`py-2.5 px-3.5 text-left text-xs font-medium rounded-md border transition-colors cursor-pointer ${
                            officeLocation === loc
                              ? 'bg-[#1E50B5] text-[#FFFFFF] border-[#1E50B5]'
                              : 'bg-[#FFFFFF] text-[#0F172A] border-[#DCE5F2] hover:border-[#1E50B5]'
                          }`}
                        >
                          {loc}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-xs font-semibold text-[#0F172A] inline-flex items-center gap-1.5">
                        <Calendar className="w-3.5 h-3.5 text-[#1E50B5]" aria-hidden="true" />
                        Choose an Appointment Date
                      </span>
                      <span className="text-[11px] text-[#475569]">Weekdays</span>
                    </div>
                    <div className="grid grid-cols-5 gap-1.5">
                      {businessDays.map((day) => {
                        const isSelected = selectedDate === day.iso;
                        return (
                          <button
                            key={day.iso}
                            type="button"
                            onClick={() => setSelectedDate(day.iso)}
                            className={`py-2 px-1 text-center rounded-md border transition-colors cursor-pointer ${
                              isSelected
                                ? 'bg-[#1E50B5] text-[#FFFFFF] border-[#1E50B5]'
                                : 'bg-[#FFFFFF] text-[#0F172A] border-[#DCE5F2] hover:border-[#1E50B5]'
                            }`}
                          >
                            <span className="block text-[10px] opacity-80">{day.weekday}</span>
                            <span className="block font-mono text-[11px] font-medium tabular-nums mt-0.5">
                              {day.label}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-xs font-semibold text-[#0F172A] inline-flex items-center gap-1.5">
                        <Clock className="w-3.5 h-3.5 text-[#1E50B5]" aria-hidden="true" />
                        Select an Open Time
                      </span>
                      <span className="text-[11px] text-[#475569]">45-Min Visit</span>
                    </div>
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                      {activeAttorney.availableSlots.map((slot) => {
                        const isTaken = reservedSlots.includes(slot);
                        const isSelected = selectedTime === slot && !isTaken;
                        return (
                          <button
                            key={slot}
                            type="button"
                            disabled={isTaken}
                            onClick={() => setSelectedTime(slot)}
                            className={`py-2 px-2.5 text-xs font-mono tabular-nums rounded-md border transition-colors ${
                              isTaken
                                ? 'bg-[#F1F5F9] text-[#94A3B8] border-[#DCE5F2] line-through cursor-not-allowed'
                                : isSelected
                                ? 'bg-[#1E50B5] text-[#FFFFFF] border-[#1E50B5] font-semibold cursor-pointer'
                                : 'bg-[#FFFFFF] text-[#0F172A] border-[#DCE5F2] hover:border-[#1E50B5] cursor-pointer'
                            }`}
                          >
                            {isTaken ? `${slot} (Booked)` : slot}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </>
              ) : (
                <div className="p-4 bg-[#EBF2FD] border border-[#1E50B5]/20 rounded-md space-y-2">
                  <div className="flex items-center gap-2 text-xs font-semibold text-[#1E50B5]">
                    <Mail className="w-4 h-4" aria-hidden="true" />
                    <span>Direct Email Consultation</span>
                  </div>
                  <p className="text-xs leading-relaxed text-[#475569]">
                    No office visit required. Your inquiry opens an email consultation thread with{' '}
                    <span className="font-semibold text-[#0F172A]">{activeAttorney.name}</span>,
                    tracked inside your Client Portal.
                  </p>
                </div>
              )}
            </div>

            {/* Right Matter Details Form */}
            <div className="lg:col-span-7 bg-[#FFFFFF] border border-[#DCE5F2] rounded-lg p-6 sm:p-8 space-y-5">
              <div className="pb-4 border-b border-[#DCE5F2] flex flex-wrap items-center justify-between gap-2">
                <h2 className="font-editorial text-2xl font-semibold text-[#0F172A]">
                  Tell Us About Your Matter
                </h2>
                <span className="text-xs text-[#475569]">Confidential intake</span>
              </div>

              {errorMessage && (
                <div
                  role="alert"
                  className="p-3.5 bg-[#FEF2F2] border border-[#FCA5A5] rounded-md text-xs font-medium text-[#991B1B]"
                >
                  {errorMessage}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <label htmlFor="client-name" className="block text-xs font-medium text-[#0F172A] mb-1.5">
                    Your Full Name *
                  </label>
                  <input
                    id="client-name"
                    type="text"
                    required
                    value={clientName}
                    onChange={(e) => setClientName(e.target.value)}
                    placeholder="e.g. Daniel Sterling"
                    className="w-full px-3.5 py-2.5 text-sm bg-[#FFFFFF] border border-[#DCE5F2] rounded-md text-[#0F172A] focus:outline-2 focus:outline-[#1E50B5]"
                  />
                </div>

                <div>
                  <label htmlFor="client-email" className="block text-xs font-medium text-[#0F172A] mb-1.5">
                    Business Email *
                  </label>
                  <input
                    id="client-email"
                    type="email"
                    required
                    value={clientEmail}
                    onChange={(e) => setClientEmail(e.target.value)}
                    placeholder="name@company.com"
                    className="w-full px-3.5 py-2.5 text-sm bg-[#FFFFFF] border border-[#DCE5F2] rounded-md text-[#0F172A] focus:outline-2 focus:outline-[#1E50B5]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <label htmlFor="company-name" className="block text-xs font-medium text-[#0F172A] mb-1.5">
                    Company or Organization *
                  </label>
                  <input
                    id="company-name"
                    type="text"
                    required
                    value={companyName}
                    onChange={(e) => setCompanyName(e.target.value)}
                    placeholder="e.g. Meridian Holdings Corp."
                    className="w-full px-3.5 py-2.5 text-sm bg-[#FFFFFF] border border-[#DCE5F2] rounded-md text-[#0F172A] focus:outline-2 focus:outline-[#1E50B5]"
                  />
                </div>

                <div>
                  <label htmlFor="matter-urgency" className="block text-xs font-medium text-[#0F172A] mb-1.5">
                    How Soon Do You Need Help?
                  </label>
                  <select
                    id="matter-urgency"
                    value={urgency}
                    onChange={(e) => setUrgency(e.target.value as MatterUrgency)}
                    className="w-full px-3.5 py-2.5 text-sm bg-[#FFFFFF] border border-[#DCE5F2] rounded-md text-[#0F172A] focus:outline-2 focus:outline-[#1E50B5]"
                  >
                    {URGENCY_OPTIONS.map((opt) => (
                      <option key={opt} value={opt}>
                        {opt}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label htmlFor="counterparty-context" className="block text-xs font-medium text-[#0F172A] mb-1.5">
                  Other Parties Involved (for standard conflict check)
                </label>
                <input
                  id="counterparty-context"
                  type="text"
                  value={counterpartyContext}
                  onChange={(e) => setCounterpartyContext(e.target.value)}
                  placeholder="e.g. Acme Industrial GmbH · Delaware & German law"
                  className="w-full px-3.5 py-2.5 text-sm bg-[#FFFFFF] border border-[#DCE5F2] rounded-md text-[#0F172A] focus:outline-2 focus:outline-[#1E50B5]"
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label htmlFor="matter-summary" className="block text-xs font-medium text-[#0F172A]">
                    How Can Our Team Help? *
                  </label>
                  <span className="font-mono text-[11px] text-[#475569] tabular-nums">
                    {matterSummary.length} / 1200
                  </span>
                </div>
                <textarea
                  id="matter-summary"
                  rows={4}
                  maxLength={1200}
                  required
                  value={matterSummary}
                  onChange={(e) => setMatterSummary(e.target.value)}
                  placeholder="Share a brief overview of your transaction, agreement, or question, along with any key dates..."
                  className="w-full px-3.5 py-2.5 text-sm bg-[#FFFFFF] border border-[#DCE5F2] rounded-md text-[#0F172A] leading-relaxed focus:outline-2 focus:outline-[#1E50B5]"
                />
              </div>

              <div className="pt-2">
                <label className="flex items-start gap-3 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={conflictAcknowledged}
                    onChange={(e) => setConflictAcknowledged(e.target.checked)}
                    className="mt-1 w-4 h-4 accent-[#1E50B5] cursor-pointer"
                  />
                  <span className="text-xs leading-relaxed text-[#475569]">
                    I understand this inquiry lets your team perform a preliminary conflict check and
                    does not create an attorney-client relationship until we sign an engagement agreement.
                  </span>
                </label>
              </div>

              <div className="pt-4 border-t border-[#DCE5F2] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <p className="text-xs text-[#475569]">
                  {subPage === 'office' && selectedDate && selectedTime
                    ? `${officeLocation} · ${formatReadableDate(selectedDate)} at ${selectedTime}`
                    : 'Written partner reply sent by email within 24 hours'}
                </p>

                <button
                  type="submit"
                  className="inline-flex items-center justify-center gap-2 px-6 py-3 text-xs font-semibold text-[#FFFFFF] bg-[#1E50B5] hover:bg-[#173F91] rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1E50B5]"
                >
                  <span>
                    {subPage === 'office' ? 'Confirm My Appointment' : 'Send Email Inquiry'}
                  </span>
                  <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              </div>
            </div>
          </form>
        )}
      </div>
    </main>
  );
}
