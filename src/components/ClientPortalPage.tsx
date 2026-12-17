import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import {
  ArrowRight,
  Bot,
  Building2,
  Calendar,
  CheckCircle2,
  Clock,
  Mail,
  MessageSquare,
  Plus,
  RefreshCw,
  Send,
  UserCheck,
  XCircle,
} from 'lucide-react';
import { ATTORNEYS, OFFICE_FORMATS, getUpcomingBusinessDays } from '../data/firmData';
import {
  cancelConsultationRecord,
  formatReadableDate,
  getReservedSlotsForAttorneyDate,
  loadAllConsultations,
  loadClientProfile,
  loadConsultationsForClient,
  rescheduleConsultationRecord,
  saveClientProfile,
  sendEmailReplyToConsultation,
} from '../services/consultationStore';
import type {
  AppRoute,
  ClientProfile,
  ConsultationRecord,
  ConsultationStatus,
  MeetingFormat,
} from '../types/legal';

interface ClientPortalPageProps {
  initialTab?: 'bookings' | 'chat' | 'account';
  onNavigate: (route: AppRoute) => void;
}

type StatusFilter = 'all' | ConsultationStatus;

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
}

const STARTER_QUESTIONS = [
  'Which partner handles a middle-market business acquisition?',
  'How do your email consultations work compared to office visits?',
  'What details should I prepare before sending a contract review inquiry?',
];

const STATUS_META: Record<
  ConsultationStatus,
  { label: string; textColor: string; bgColor: string; borderColor: string }
> = {
  scheduled: {
    label: 'Office Visit Booked',
    textColor: 'text-[#1E50B5]',
    bgColor: 'bg-[#EBF2FD]',
    borderColor: 'border-[#1E50B5]/25',
  },
  under_review: {
    label: 'Email Thread Open',
    textColor: 'text-[#0D7A6F]',
    bgColor: 'bg-[#E6F4F1]',
    borderColor: 'border-[#0D7A6F]/25',
  },
  completed: {
    label: 'Completed',
    textColor: 'text-[#166534]',
    bgColor: 'bg-[#DCFCE7]',
    borderColor: 'border-[#166534]/25',
  },
  cancelled: {
    label: 'Cancelled',
    textColor: 'text-[#475569]',
    bgColor: 'bg-[#F1F5F9]',
    borderColor: 'border-[#DCE5F2]',
  },
};

function renderStatusIcon(status: ConsultationStatus) {
  switch (status) {
    case 'scheduled':
      return <Building2 className="w-3.5 h-3.5" aria-hidden="true" />;
    case 'under_review':
      return <Mail className="w-3.5 h-3.5" aria-hidden="true" />;
    case 'completed':
      return <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />;
    case 'cancelled':
      return <XCircle className="w-3.5 h-3.5" aria-hidden="true" />;
  }
}

export function ClientPortalPage({ initialTab = 'bookings', onNavigate }: ClientPortalPageProps) {
  const [activeTab, setActiveTab] = useState<'bookings' | 'chat' | 'account'>(initialTab);
  const [profile, setProfile] = useState<ClientProfile>(() => loadClientProfile());
  const [records, setRecords] = useState<ConsultationRecord[]>(() =>
    loadConsultationsForClient(loadClientProfile().email)
  );
  const [showAllFirmRecords, setShowAllFirmRecords] = useState(false);
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');

  // Account edit form
  const [draftName, setDraftName] = useState(profile.name);
  const [draftEmail, setDraftEmail] = useState(profile.email);
  const [draftCompany, setDraftCompany] = useState(profile.company);

  // Reschedule state (Office visits only — never video)
  const [reschedulingId, setReschedulingId] = useState<string | null>(null);
  const [rescheduleDate, setRescheduleDate] = useState<string>('');
  const [rescheduleTime, setRescheduleTime] = useState<string>('');
  const [rescheduleOffice, setRescheduleOffice] = useState<Exclude<MeetingFormat, 'Email Consultation'>>(
    'New York Office'
  );
  const [rescheduleError, setRescheduleError] = useState<string | null>(null);

  // Email conversation composer
  const [replyingId, setReplyingId] = useState<string | null>(null);
  const [replySubject, setReplySubject] = useState('');
  const [replyBody, setReplyBody] = useState('');

  // Inline cancel confirmation
  const [confirmCancelId, setConfirmCancelId] = useState<string | null>(null);
  const [portalToast, setPortalToast] = useState<string | null>(null);

  // AI Live Desk Chat state
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([
    {
      id: 'chat-welcome',
      role: 'assistant',
      content:
        'Welcome to the Harlow & Vance LLP Legal Desk. I can help you choose the right practice area, match you with a senior partner, or help organize details for an office visit or email consultation. How can I help today?',
      timestamp: new Date().toISOString(),
    },
  ]);
  const [chatInput, setChatInput] = useState('');
  const [chatLoading, setChatLoading] = useState(false);
  const [chatError, setChatError] = useState<string | null>(null);
  const chatEndRef = useRef<HTMLDivElement>(null);

  const businessDays = useMemo(() => getUpcomingBusinessDays(10), []);

  useEffect(() => {
    setActiveTab(initialTab);
  }, [initialTab]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatMessages, chatLoading]);

  const refreshRecords = (email: string, includeAll = showAllFirmRecords) => {
    setRecords(includeAll ? loadAllConsultations() : loadConsultationsForClient(email));
  };

  const showFeedback = (msg: string) => {
    setPortalToast(msg);
    window.setTimeout(() => {
      setPortalToast((current) => (current === msg ? null : current));
    }, 4500);
  };

  const counts = useMemo(() => {
    return {
      all: records.length,
      scheduled: records.filter((r) => r.status === 'scheduled').length,
      under_review: records.filter((r) => r.status === 'under_review').length,
      completed: records.filter((r) => r.status === 'completed').length,
      cancelled: records.filter((r) => r.status === 'cancelled').length,
    };
  }, [records]);

  const filteredRecords = useMemo(() => {
    if (statusFilter === 'all') return records;
    return records.filter((r) => r.status === statusFilter);
  }, [records, statusFilter]);

  const handleSaveProfile = (e: FormEvent) => {
    e.preventDefault();
    const trimmedEmail = draftEmail.trim();
    const trimmedName = draftName.trim();
    const trimmedCompany = draftCompany.trim();
    if (!trimmedEmail || !trimmedName) return;

    const nextProfile: ClientProfile = {
      name: trimmedName,
      email: trimmedEmail,
      company: trimmedCompany || 'Corporate Client',
    };
    saveClientProfile(nextProfile);
    setProfile(nextProfile);
    setShowAllFirmRecords(false);
    refreshRecords(nextProfile.email, false);
    setActiveTab('bookings');
    showFeedback(`Client workspace updated for ${nextProfile.email}.`);
  };

  const startReschedule = (record: ConsultationRecord) => {
    const attorney = ATTORNEYS.find((a) => a.id === record.attorneyId) ?? ATTORNEYS[0];
    const defaultDate =
      record.scheduledDate && businessDays.some((d) => d.iso === record.scheduledDate)
        ? record.scheduledDate
        : businessDays[0]?.iso ?? '';
    const taken = getReservedSlotsForAttorneyDate(attorney.id, defaultDate, record.id);
    const openSlot = attorney.availableSlots.find((s) => !taken.includes(s)) ?? '';

    setReschedulingId(record.id);
    setRescheduleDate(defaultDate);
    setRescheduleTime(openSlot);
    setRescheduleOffice(
      record.meetingFormat === 'Washington, D.C. Office' || record.meetingFormat === 'Chicago Office'
        ? record.meetingFormat
        : 'New York Office'
    );
    setRescheduleError(null);
    setConfirmCancelId(null);
    setReplyingId(null);
  };

  const handleConfirmReschedule = (record: ConsultationRecord) => {
    if (!rescheduleDate || !rescheduleTime) {
      setRescheduleError('Please select a date and an open appointment slot.');
      return;
    }
    try {
      rescheduleConsultationRecord(record.id, rescheduleDate, rescheduleTime, rescheduleOffice);
      setReschedulingId(null);
      setRescheduleError(null);
      refreshRecords(profile.email);
      showFeedback(
        `Appointment ${record.referenceId} updated to ${formatReadableDate(rescheduleDate)} at ${rescheduleTime}.`
      );
    } catch (err) {
      setRescheduleError(err instanceof Error ? err.message : 'Unable to update this appointment.');
    }
  };

  const handleSendEmailReply = (record: ConsultationRecord) => {
    if (!replyBody.trim()) return;
    sendEmailReplyToConsultation(
      record.id,
      profile.name,
      profile.email,
      replySubject || `Re: ${record.practiceAreaTitle}`,
      replyBody
    );
    setReplyBody('');
    setReplySubject('');
    setReplyingId(null);
    refreshRecords(profile.email);
    showFeedback(`Email message sent to ${record.attorneyName} (${record.referenceId}).`);
  };

  const handleCancelConsultation = (record: ConsultationRecord) => {
    cancelConsultationRecord(record.id);
    setConfirmCancelId(null);
    refreshRecords(profile.email);
    showFeedback(`Appointment ${record.referenceId} cancelled.`);
  };

  const sendChatMessage = async (textToSend: string) => {
    const trimmed = textToSend.trim();
    if (!trimmed || chatLoading) return;

    setChatError(null);
    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      role: 'user',
      content: trimmed,
      timestamp: new Date().toISOString(),
    };

    const nextHistory = [...chatMessages, userMsg];
    setChatMessages(nextHistory);
    setChatInput('');
    setChatLoading(true);

    try {
      const response = await fetch('/api/legal-chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: trimmed,
          history: chatMessages
            .filter((m) => m.id !== 'chat-welcome')
            .map((m) => ({ role: m.role, content: m.content })),
          clientContext: {
            name: profile.name,
            company: profile.company,
            activeBookings: records.length,
          },
        }),
      });

      const data = (await response.json()) as { reply?: string; error?: string };
      if (!response.ok || !data.reply) {
        throw new Error(data.error || 'Unable to receive a response from the Legal Desk Assistant.');
      }

      const assistantMsg: ChatMessage = {
        id: `assistant-${Date.now()}`,
        role: 'assistant',
        content: data.reply,
        timestamp: new Date().toISOString(),
      };
      setChatMessages((prev) => [...prev, assistantMsg]);
    } catch (err) {
      setChatError(
        err instanceof Error
          ? err.message
          : 'Could not reach the Live Legal Desk Chat. Please try again.'
      );
    } finally {
      setChatLoading(false);
    }
  };

  return (
    <main className="flex-1 bg-[#F4F7FB] py-12 lg:py-16">
      <div className="max-w-[1200px] mx-auto px-6">
        {/* Portal Header & Navigation Tabs */}
        <div className="pb-8 border-b border-[#DCE5F2] flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-[#1E50B5] mb-2">
              Client Portal
            </p>
            <h1 className="font-editorial text-3xl sm:text-4xl font-semibold text-[#0F172A]">
              Welcome back, {profile.name}
            </h1>
            <p className="mt-2 text-sm text-[#475569]">
              {profile.company} · <span className="font-mono text-xs">{profile.email}</span>
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div
              className="inline-flex flex-wrap items-center gap-1 p-1 bg-[#FFFFFF] border border-[#DCE5F2] rounded-md"
              role="tablist"
              aria-label="Client portal sections"
            >
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'bookings'}
                onClick={() => setActiveTab('bookings')}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-sm transition-colors whitespace-nowrap cursor-pointer ${
                  activeTab === 'bookings'
                    ? 'bg-[#1E50B5] text-[#FFFFFF] font-semibold'
                    : 'text-[#475569] hover:text-[#0F172A]'
                }`}
              >
                <Mail className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Bookings &amp; Emails</span>
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'chat'}
                onClick={() => setActiveTab('chat')}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-sm transition-colors whitespace-nowrap cursor-pointer ${
                  activeTab === 'chat'
                    ? 'bg-[#1E50B5] text-[#FFFFFF] font-semibold'
                    : 'text-[#475569] hover:text-[#0F172A]'
                }`}
              >
                <MessageSquare className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Live Legal Desk Chat</span>
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'account'}
                onClick={() => setActiveTab('account')}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-sm transition-colors whitespace-nowrap cursor-pointer ${
                  activeTab === 'account'
                    ? 'bg-[#1E50B5] text-[#FFFFFF] font-semibold'
                    : 'text-[#475569] hover:text-[#0F172A]'
                }`}
              >
                <UserCheck className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Account</span>
              </button>
            </div>

            <button
              type="button"
              onClick={() => onNavigate({ page: 'intake', mode: 'office' })}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 text-xs font-semibold text-[#FFFFFF] bg-[#1E50B5] hover:bg-[#173F91] rounded-md transition-colors whitespace-nowrap cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Book Consultation</span>
            </button>
          </div>
        </div>

        {portalToast && (
          <div
            role="status"
            className="mt-6 p-3.5 bg-[#FFFFFF] border border-[#1E50B5]/30 rounded-md text-xs font-medium text-[#1E50B5]"
          >
            {portalToast}
          </div>
        )}

        {/* TAB 1: BOOKINGS & EMAIL CONVERSATIONS */}
        {activeTab === 'bookings' && (
          <div className="mt-8 space-y-6">
            {/* Summary Strip */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              {[
                { label: 'Total Matters', value: counts.all },
                { label: 'Office Appointments', value: counts.scheduled },
                { label: 'Open Email Threads', value: counts.under_review },
                { label: 'Completed Matters', value: counts.completed },
              ].map((stat) => (
                <div key={stat.label} className="bg-[#FFFFFF] border border-[#DCE5F2] rounded-lg p-5">
                  <p className="font-mono text-2xl font-medium text-[#1E50B5] tabular-nums">{stat.value}</p>
                  <p className="mt-1 text-xs font-medium text-[#475569]">{stat.label}</p>
                </div>
              ))}
            </div>

            {/* Filter Bar + Show All Toggle */}
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div
                className="inline-flex flex-wrap items-center gap-1 p-1 bg-[#FFFFFF] border border-[#DCE5F2] rounded-md"
                role="tablist"
                aria-label="Filter consultations by status"
              >
                {(
                  [
                    { id: 'all', label: `All (${counts.all})` },
                    { id: 'scheduled', label: `Office Booked (${counts.scheduled})` },
                    { id: 'under_review', label: `Email Open (${counts.under_review})` },
                    { id: 'completed', label: `Completed (${counts.completed})` },
                    { id: 'cancelled', label: `Cancelled (${counts.cancelled})` },
                  ] as const
                ).map((tab) => {
                  const isActive = statusFilter === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      onClick={() => setStatusFilter(tab.id)}
                      className={`px-3.5 py-2 text-xs font-medium rounded-sm transition-colors whitespace-nowrap cursor-pointer ${
                        isActive
                          ? 'bg-[#1E50B5] text-[#FFFFFF] font-semibold'
                          : 'text-[#475569] hover:text-[#0F172A]'
                      }`}
                    >
                      {tab.label}
                    </button>
                  );
                })}
              </div>

              <button
                type="button"
                onClick={() => {
                  const nextAll = !showAllFirmRecords;
                  setShowAllFirmRecords(nextAll);
                  refreshRecords(profile.email, nextAll);
                }}
                className="px-3.5 py-2 text-xs font-medium bg-[#FFFFFF] border border-[#DCE5F2] rounded-md text-[#0F172A] hover:border-[#1E50B5] transition-colors cursor-pointer"
              >
                {showAllFirmRecords ? 'Showing All Saved Records' : 'Show All Saved Records'}
              </button>
            </div>

            {/* Consultations & Email Threads List */}
            {filteredRecords.length === 0 ? (
              <div className="bg-[#FFFFFF] border border-[#DCE5F2] rounded-lg p-12 text-center">
                <p className="font-editorial text-2xl font-semibold text-[#0F172A]">
                  No consultation records found
                </p>
                <p className="mt-2 text-sm text-[#475569] max-w-md mx-auto">
                  Book an office visit or send an email consultation inquiry to start a thread with
                  a senior partner.
                </p>
                <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
                  <button
                    type="button"
                    onClick={() => onNavigate({ page: 'intake', mode: 'office' })}
                    className="px-5 py-2.5 text-xs font-semibold text-[#FFFFFF] bg-[#1E50B5] hover:bg-[#173F91] rounded-md cursor-pointer"
                  >
                    Book Office Visit
                  </button>
                  <button
                    type="button"
                    onClick={() => onNavigate({ page: 'intake', mode: 'email' })}
                    className="px-5 py-2.5 text-xs font-semibold text-[#1E50B5] bg-[#F4F7FB] border border-[#DCE5F2] hover:border-[#1E50B5] rounded-md cursor-pointer"
                  >
                    Send Email Inquiry
                  </button>
                </div>
              </div>
            ) : (
              <div className="space-y-6">
                {filteredRecords.map((record) => {
                  const statusMeta = STATUS_META[record.status];
                  const attorney = ATTORNEYS.find((a) => a.id === record.attorneyId) ?? ATTORNEYS[0];
                  const takenSlotsForReschedule =
                    reschedulingId === record.id && rescheduleDate
                      ? getReservedSlotsForAttorneyDate(attorney.id, rescheduleDate, record.id)
                      : [];

                  return (
                    <article key={record.id} className="bg-[#FFFFFF] border border-[#DCE5F2] rounded-lg p-6 sm:p-8">
                      <div className="flex flex-wrap items-start justify-between gap-4 pb-5 border-b border-[#DCE5F2]">
                        <div>
                          <div className="flex flex-wrap items-center gap-2 text-xs text-[#475569]">
                            <span className="font-mono font-medium text-[#1E50B5] tabular-nums">
                              {record.referenceId}
                            </span>
                            <span aria-hidden="true">·</span>
                            <span>
                              {record.type === 'consultation'
                                ? 'In-Person Office Appointment'
                                : 'Email Consultation Thread'}
                            </span>
                            <span aria-hidden="true">·</span>
                            <span>{record.companyName}</span>
                          </div>
                          <h2 className="mt-1.5 font-editorial text-2xl font-semibold text-[#0F172A]">
                            {record.practiceAreaTitle}
                          </h2>
                        </div>

                        <div
                          className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md border ${statusMeta.bgColor} ${statusMeta.textColor} ${statusMeta.borderColor}`}
                        >
                          {renderStatusIcon(record.status)}
                          <span>{statusMeta.label}</span>
                        </div>
                      </div>

                      <dl className="mt-5 grid grid-cols-1 sm:grid-cols-3 gap-5 text-sm">
                        <div>
                          <dt className="text-xs text-[#475569]">Partner Assigned</dt>
                          <dd className="mt-1 font-medium text-[#0F172A]">{record.attorneyName}</dd>
                        </div>
                        <div>
                          <dt className="text-xs text-[#475569]">Appointment &amp; Format</dt>
                          <dd className="mt-1 font-mono text-xs font-medium text-[#1E50B5] tabular-nums">
                            {record.scheduledDate && record.scheduledTime
                              ? `${formatReadableDate(record.scheduledDate)} · ${record.scheduledTime} (${record.meetingFormat})`
                              : 'Email Consultation (Written Correspondence)'}
                          </dd>
                        </div>
                        <div>
                          <dt className="text-xs text-[#475569]">Timeline &amp; Counterparty</dt>
                          <dd className="mt-1 text-xs text-[#0F172A]">
                            {record.urgency} <span aria-hidden="true">·</span> {record.counterpartyContext}
                          </dd>
                        </div>
                      </dl>

                      {/* Email Correspondence Thread */}
                      <div className="mt-6 space-y-3">
                        <div className="flex items-center justify-between">
                          <h3 className="text-xs font-semibold uppercase tracking-wider text-[#475569] inline-flex items-center gap-1.5">
                            <Mail className="w-3.5 h-3.5 text-[#1E50B5]" aria-hidden="true" />
                            <span>Email Conversation ({record.emails.length})</span>
                          </h3>
                        </div>

                        <div className="space-y-3">
                          {record.emails.map((email) => (
                            <div
                              key={email.id}
                              className={`p-4 rounded-md border text-sm ${
                                email.senderRole === 'firm'
                                  ? 'bg-[#EBF2FD]/60 border-[#1E50B5]/20'
                                  : 'bg-[#F4F7FB] border-[#DCE5F2]'
                              }`}
                            >
                              <div className="flex flex-wrap items-center justify-between gap-2 text-xs mb-1.5">
                                <span className="font-semibold text-[#0F172A]">
                                  {email.senderName}{' '}
                                  <span className="font-normal text-[#475569]">&lt;{email.senderEmail}&gt;</span>
                                </span>
                                <span className="font-mono text-[11px] text-[#475569] tabular-nums">
                                  {new Date(email.sentAt).toLocaleDateString('en-US', {
                                    month: 'short',
                                    day: 'numeric',
                                    hour: 'numeric',
                                    minute: '2-digit',
                                  })}
                                </span>
                              </div>
                              <p className="text-xs font-semibold text-[#1E50B5] mb-1">
                                Subject: {email.subject}
                              </p>
                              <p className="text-sm leading-relaxed text-[#0F172A]/90">{email.body}</p>
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* Inline Office Reschedule Drawer */}
                      {reschedulingId === record.id && (
                        <div className="mt-5 p-5 bg-[#F4F7FB] border border-[#1E50B5]/30 rounded-md space-y-4">
                          <div className="flex items-center justify-between">
                            <h3 className="text-xs font-semibold uppercase tracking-wider text-[#1E50B5]">
                              Update Office Appointment with {attorney.name}
                            </h3>
                            <button
                              type="button"
                              onClick={() => setReschedulingId(null)}
                              className="text-xs text-[#475569] hover:text-[#0F172A] cursor-pointer"
                            >
                              Close
                            </button>
                          </div>

                          {rescheduleError && (
                            <p className="text-xs font-medium text-[#991B1B]">{rescheduleError}</p>
                          )}

                          <div className="flex flex-wrap gap-2">
                            {OFFICE_FORMATS.map((loc) => (
                              <button
                                key={loc}
                                type="button"
                                onClick={() => setRescheduleOffice(loc)}
                                className={`px-3 py-1.5 text-xs rounded-md border cursor-pointer ${
                                  rescheduleOffice === loc
                                    ? 'bg-[#1E50B5] text-[#FFFFFF] border-[#1E50B5]'
                                    : 'bg-[#FFFFFF] text-[#0F172A] border-[#DCE5F2]'
                                }`}
                              >
                                {loc}
                              </button>
                            ))}
                          </div>

                          <div className="grid grid-cols-5 sm:grid-cols-10 gap-1.5">
                            {businessDays.map((day) => (
                              <button
                                key={day.iso}
                                type="button"
                                onClick={() => {
                                  setRescheduleDate(day.iso);
                                  const nextTaken = getReservedSlotsForAttorneyDate(
                                    attorney.id,
                                    day.iso,
                                    record.id
                                  );
                                  const open =
                                    attorney.availableSlots.find((s) => !nextTaken.includes(s)) ?? '';
                                  setRescheduleTime(open);
                                }}
                                className={`py-2 px-1 text-center rounded-md border text-xs cursor-pointer ${
                                  rescheduleDate === day.iso
                                    ? 'bg-[#1E50B5] text-[#FFFFFF] border-[#1E50B5]'
                                    : 'bg-[#FFFFFF] text-[#0F172A] border-[#DCE5F2] hover:border-[#1E50B5]'
                                }`}
                              >
                                <span className="block text-[10px] opacity-80">{day.weekday}</span>
                                <span className="block font-mono text-[11px] tabular-nums">{day.label}</span>
                              </button>
                            ))}
                          </div>

                          <div className="flex flex-wrap gap-2">
                            {attorney.availableSlots.map((slot) => {
                              const isTaken = takenSlotsForReschedule.includes(slot);
                              return (
                                <button
                                  key={slot}
                                  type="button"
                                  disabled={isTaken}
                                  onClick={() => setRescheduleTime(slot)}
                                  className={`px-3 py-1.5 text-xs font-mono tabular-nums rounded-md border ${
                                    isTaken
                                      ? 'bg-[#E2E8F0] text-[#94A3B8] border-[#DCE5F2] line-through cursor-not-allowed'
                                      : rescheduleTime === slot
                                      ? 'bg-[#1E50B5] text-[#FFFFFF] border-[#1E50B5] cursor-pointer'
                                      : 'bg-[#FFFFFF] text-[#0F172A] border-[#DCE5F2] hover:border-[#1E50B5] cursor-pointer'
                                  }`}
                                >
                                  {isTaken ? `${slot} (Booked)` : slot}
                                </button>
                              );
                            })}
                          </div>

                          <div className="flex justify-end pt-2">
                            <button
                              type="button"
                              onClick={() => handleConfirmReschedule(record)}
                              className="px-4 py-2 text-xs font-semibold text-[#FFFFFF] bg-[#1E50B5] hover:bg-[#173F91] rounded-md cursor-pointer"
                            >
                              Save Appointment Time
                            </button>
                          </div>
                        </div>
                      )}

                      {/* Inline Email Reply Composer */}
                      {replyingId === record.id && (
                        <div className="mt-5 p-4 bg-[#F4F7FB] border border-[#DCE5F2] rounded-md space-y-3">
                          <p className="text-xs font-semibold text-[#0F172A]">
                            Send Email to {record.attorneyName}
                          </p>
                          <input
                            type="text"
                            value={replySubject}
                            onChange={(e) => setReplySubject(e.target.value)}
                            placeholder={`Re: ${record.practiceAreaTitle}`}
                            className="w-full px-3 py-2 text-sm bg-[#FFFFFF] border border-[#DCE5F2] rounded-md text-[#0F172A]"
                          />
                          <textarea
                            rows={3}
                            maxLength={1000}
                            value={replyBody}
                            onChange={(e) => setReplyBody(e.target.value)}
                            placeholder="Write your email update, attach context, or ask a question for your partner..."
                            className="w-full px-3 py-2 text-sm bg-[#FFFFFF] border border-[#DCE5F2] rounded-md text-[#0F172A]"
                          />
                          <div className="flex items-center justify-end gap-2">
                            <button
                              type="button"
                              onClick={() => {
                                setReplyingId(null);
                                setReplyBody('');
                                setReplySubject('');
                              }}
                              className="px-3 py-1.5 text-xs text-[#475569] hover:text-[#0F172A] cursor-pointer"
                            >
                              Cancel
                            </button>
                            <button
                              type="button"
                              onClick={() => handleSendEmailReply(record)}
                              className="inline-flex items-center gap-1.5 px-4 py-1.5 text-xs font-semibold text-[#FFFFFF] bg-[#1E50B5] hover:bg-[#173F91] rounded-md cursor-pointer"
                            >
                              <Send className="w-3 h-3" aria-hidden="true" />
                              <span>Send Email</span>
                            </button>
                          </div>
                        </div>
                      )}

                      {/* Inline Cancel Confirmation */}
                      {confirmCancelId === record.id && (
                        <div className="mt-5 p-4 bg-[#FEF2F2] border border-[#FCA5A5] rounded-md flex flex-wrap items-center justify-between gap-4">
                          <p className="text-xs font-medium text-[#991B1B]">
                            Cancel appointment {record.referenceId}? This frees up the reserved office slot.
                          </p>
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => setConfirmCancelId(null)}
                              className="px-3 py-1.5 text-xs font-medium bg-[#FFFFFF] border border-[#DCE5F2] rounded-md text-[#0F172A] cursor-pointer"
                            >
                              Keep Appointment
                            </button>
                            <button
                              type="button"
                              onClick={() => handleCancelConsultation(record)}
                              className="px-3.5 py-1.5 text-xs font-semibold bg-[#991B1B] text-[#FFFFFF] hover:bg-[#7F1D1D] rounded-md cursor-pointer"
                            >
                              Yes, Cancel Appointment
                            </button>
                          </div>
                        </div>
                      )}

                      {/* Action Buttons */}
                      <div className="mt-5 pt-4 border-t border-[#DCE5F2] flex flex-wrap items-center justify-between gap-3">
                        <div className="flex flex-wrap items-center gap-3">
                          {record.status !== 'cancelled' && (
                            <button
                              type="button"
                              onClick={() => {
                                setReplyingId((prev) => (prev === record.id ? null : record.id));
                                setReplySubject(`Re: ${record.practiceAreaTitle}`);
                                setReplyBody('');
                                setReschedulingId(null);
                                setConfirmCancelId(null);
                              }}
                              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold bg-[#1E50B5] text-[#FFFFFF] hover:bg-[#173F91] rounded-md transition-colors cursor-pointer"
                            >
                              <Mail className="w-3.5 h-3.5" aria-hidden="true" />
                              <span>Reply by Email</span>
                            </button>
                          )}

                          {(record.status === 'scheduled' || record.status === 'under_review') && (
                            <button
                              type="button"
                              onClick={() => startReschedule(record)}
                              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium bg-[#F4F7FB] border border-[#DCE5F2] text-[#0F172A] hover:border-[#1E50B5] rounded-md transition-colors cursor-pointer"
                            >
                              {record.status === 'under_review' ? (
                                <Calendar className="w-3.5 h-3.5 text-[#1E50B5]" aria-hidden="true" />
                              ) : (
                                <RefreshCw className="w-3.5 h-3.5 text-[#1E50B5]" aria-hidden="true" />
                              )}
                              <span>
                                {record.status === 'under_review'
                                  ? 'Book an Office Visit'
                                  : 'Change Date or Office'}
                              </span>
                            </button>
                          )}
                        </div>

                        {record.status === 'scheduled' && (
                          <button
                            type="button"
                            onClick={() => {
                              setConfirmCancelId(record.id);
                              setReschedulingId(null);
                              setReplyingId(null);
                            }}
                            className="text-xs font-medium text-[#991B1B] hover:underline underline-offset-4 cursor-pointer"
                          >
                            Cancel Appointment
                          </button>
                        )}
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* TAB 2: AI-INTEGRATED LIVE LEGAL DESK CHAT */}
        {activeTab === 'chat' && (
          <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-8 bg-[#FFFFFF] border border-[#DCE5F2] rounded-lg overflow-hidden flex flex-col h-[600px]">
              {/* Chat Header */}
              <div className="px-6 py-4 bg-[#EBF2FD] border-b border-[#DCE5F2] flex items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-md bg-[#1E50B5] text-[#FFFFFF] flex items-center justify-center shrink-0">
                    <Bot className="w-5 h-5" aria-hidden="true" />
                  </div>
                  <div>
                    <h2 className="font-editorial text-lg font-semibold text-[#0F172A]">
                      Harlow &amp; Vance Legal Desk Assistant
                    </h2>
                    <p className="text-xs text-[#475569]">
                      Instant guidance on practices, partners, and consultation prep
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => onNavigate({ page: 'intake', mode: 'email' })}
                  className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-[#1E50B5] bg-[#FFFFFF] border border-[#DCE5F2] hover:border-[#1E50B5] rounded-md cursor-pointer"
                >
                  <Mail className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Switch to Partner Email</span>
                </button>
              </div>

              {/* Chat Messages */}
              <div className="flex-1 overflow-y-auto p-6 space-y-4 bg-[#FFFFFF]">
                {chatMessages.map((msg) => (
                  <div
                    key={msg.id}
                    className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                  >
                    <div
                      className={`max-w-[82%] rounded-lg px-4 py-3 text-sm leading-relaxed whitespace-pre-wrap ${
                        msg.role === 'user'
                          ? 'bg-[#1E50B5] text-[#FFFFFF]'
                          : 'bg-[#F4F7FB] border border-[#DCE5F2] text-[#0F172A]'
                      }`}
                    >
                      {msg.content}
                    </div>
                  </div>
                ))}

                {chatLoading && (
                  <div className="flex justify-start">
                    <div className="bg-[#F4F7FB] border border-[#DCE5F2] rounded-lg px-4 py-3 text-xs text-[#475569] inline-flex items-center gap-2">
                      <Clock className="w-3.5 h-3.5 animate-spin text-[#1E50B5]" aria-hidden="true" />
                      <span>Preparing response...</span>
                    </div>
                  </div>
                )}

                {chatError && (
                  <div
                    role="alert"
                    className="p-3.5 bg-[#FEF2F2] border border-[#FCA5A5] rounded-md text-xs font-medium text-[#991B1B]"
                  >
                    {chatError}
                  </div>
                )}
                <div ref={chatEndRef} />
              </div>

              {/* Chat Composer */}
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  void sendChatMessage(chatInput);
                }}
                className="p-4 bg-[#F4F7FB] border-t border-[#DCE5F2] flex items-center gap-3"
              >
                <label htmlFor="legal-chat-input" className="sr-only">
                  Ask the legal desk assistant
                </label>
                <input
                  id="legal-chat-input"
                  type="text"
                  value={chatInput}
                  onChange={(e) => setChatInput(e.target.value)}
                  placeholder="Ask about our practice areas, partners, or how to prepare your inquiry..."
                  className="flex-1 px-4 py-2.5 text-sm bg-[#FFFFFF] border border-[#DCE5F2] rounded-md text-[#0F172A] focus:outline-2 focus:outline-[#1E50B5]"
                />
                <button
                  type="submit"
                  disabled={chatLoading || !chatInput.trim()}
                  className="inline-flex items-center gap-1.5 px-5 py-2.5 text-xs font-semibold text-[#FFFFFF] bg-[#1E50B5] hover:bg-[#173F91] disabled:opacity-50 rounded-md transition-colors cursor-pointer shrink-0"
                >
                  <span>Send</span>
                  <Send className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              </form>
            </div>

            {/* Right Helpful Prompts & Quick Actions */}
            <aside className="lg:col-span-4 space-y-6">
              <div className="bg-[#FFFFFF] border border-[#DCE5F2] rounded-lg p-6 space-y-3">
                <h3 className="font-editorial text-xl font-semibold text-[#0F172A]">
                  Common Questions
                </h3>
                <p className="text-xs text-[#475569]">
                  Click any topic below to start a conversation with the Legal Desk Assistant:
                </p>
                <div className="space-y-2 pt-1">
                  {STARTER_QUESTIONS.map((q) => (
                    <button
                      key={q}
                      type="button"
                      disabled={chatLoading}
                      onClick={() => void sendChatMessage(q)}
                      className="w-full text-left p-3 text-xs font-medium text-[#0F172A] bg-[#F4F7FB] hover:bg-[#EBF2FD] border border-[#DCE5F2] hover:border-[#1E50B5] rounded-md transition-colors cursor-pointer"
                    >
                      {q}
                    </button>
                  ))}
                </div>
              </div>

              <div className="bg-[#FFFFFF] border border-[#DCE5F2] rounded-lg p-6 space-y-4">
                <h3 className="font-editorial text-xl font-semibold text-[#0F172A]">
                  Ready for Partner Counsel?
                </h3>
                <p className="text-xs leading-relaxed text-[#475569]">
                  Our live chat gives fast general guidance. For formal legal advice on your
                  specific contract or transaction, book an office visit or send an email inquiry.
                </p>
                <div className="space-y-2">
                  <button
                    type="button"
                    onClick={() => onNavigate({ page: 'intake', mode: 'office' })}
                    className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-semibold text-[#FFFFFF] bg-[#1E50B5] hover:bg-[#173F91] rounded-md cursor-pointer"
                  >
                    <span>Book Office Visit</span>
                    <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onNavigate({ page: 'intake', mode: 'email' })}
                    className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-semibold text-[#1E50B5] bg-[#F4F7FB] border border-[#DCE5F2] hover:border-[#1E50B5] rounded-md cursor-pointer"
                  >
                    <span>Send Partner Email Inquiry</span>
                  </button>
                </div>
              </div>
            </aside>
          </div>
        )}

        {/* TAB 3: CLIENT ACCOUNT */}
        {activeTab === 'account' && (
          <div className="mt-8 max-w-2xl bg-[#FFFFFF] border border-[#DCE5F2] rounded-lg p-6 sm:p-8">
            <h2 className="font-editorial text-2xl font-semibold text-[#0F172A]">
              Client Profile &amp; Contact Email
            </h2>
            <p className="mt-2 text-sm text-[#475569]">
              Update your contact details or switch to another corporate email address to view its
              saved office appointments and email threads.
            </p>

            <form onSubmit={handleSaveProfile} className="mt-6 space-y-5">
              <div>
                <label htmlFor="portal-name" className="block text-xs font-medium text-[#0F172A] mb-1.5">
                  Full Name
                </label>
                <input
                  id="portal-name"
                  type="text"
                  required
                  value={draftName}
                  onChange={(e) => setDraftName(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm bg-[#FFFFFF] border border-[#DCE5F2] rounded-md text-[#0F172A]"
                />
              </div>

              <div>
                <label htmlFor="portal-email" className="block text-xs font-medium text-[#0F172A] mb-1.5">
                  Corporate Email
                </label>
                <input
                  id="portal-email"
                  type="email"
                  required
                  value={draftEmail}
                  onChange={(e) => setDraftEmail(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm bg-[#FFFFFF] border border-[#DCE5F2] rounded-md text-[#0F172A]"
                />
              </div>

              <div>
                <label htmlFor="portal-company" className="block text-xs font-medium text-[#0F172A] mb-1.5">
                  Company / Legal Entity
                </label>
                <input
                  id="portal-company"
                  type="text"
                  value={draftCompany}
                  onChange={(e) => setDraftCompany(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm bg-[#FFFFFF] border border-[#DCE5F2] rounded-md text-[#0F172A]"
                />
              </div>

              <div className="pt-4 border-t border-[#DCE5F2] flex items-center gap-3">
                <button
                  type="submit"
                  className="px-5 py-2.5 text-xs font-semibold text-[#FFFFFF] bg-[#1E50B5] hover:bg-[#173F91] rounded-md cursor-pointer"
                >
                  Save Profile &amp; View Bookings
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('bookings')}
                  className="px-4 py-2.5 text-xs font-medium text-[#475569] hover:text-[#0F172A] cursor-pointer"
                >
                  Back to Bookings
                </button>
              </div>
            </form>
          </div>
        )}
      </div>
    </main>
  );
}
