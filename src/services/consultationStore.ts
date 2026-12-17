import { getUpcomingBusinessDays } from '../data/firmData';
import type { ClientProfile, ConsultationRecord, ConsultationStatus, EmailMessage, MeetingFormat } from '../types/legal';

const CONSULTATIONS_KEY = 'hv_legal_consultations_v2';
const PROFILE_KEY = 'hv_legal_client_profile_v2';
const SEEDED_FLAG_KEY = 'hv_legal_seeded_v2';

const DEFAULT_PROFILE: ClientProfile = {
  name: 'Daniel Sterling',
  email: 'd.sterling@meridianholdings.com',
  company: 'Meridian Holdings Corp.',
};

function buildInitialConsultations(): ConsultationRecord[] {
  const upcomingDays = getUpcomingBusinessDays(6);
  const upcomingDate = upcomingDays[2]?.iso ?? '2026-12-21';

  return [
    {
      id: 'cons-seed-01',
      referenceId: 'HV-2026-4108',
      type: 'consultation',
      practiceAreaId: 'mergers-acquisitions',
      practiceAreaTitle: 'Mergers, Acquisitions & Strategic Transactions',
      attorneyId: 'eleanor-harlow',
      attorneyName: 'Eleanor Harlow',
      scheduledDate: upcomingDate,
      scheduledTime: '11:00 EST',
      meetingFormat: 'New York Office',
      clientName: DEFAULT_PROFILE.name,
      clientEmail: DEFAULT_PROFILE.email,
      companyName: DEFAULT_PROFILE.company,
      urgency: 'Priority (48 Hours)',
      counterpartyContext: 'Target: Northstar Automation GmbH (Germany / Delaware)',
      matterSummary:
        'Cross-border asset and IP acquisition scoping. Looking for a preliminary structure review on earn-out terms and indemnity coverage prior to signing the Letter of Intent.',
      conflictAcknowledged: true,
      status: 'scheduled',
      emails: [
        {
          id: 'email-seed-1',
          senderName: 'Daniel Sterling',
          senderEmail: DEFAULT_PROFILE.email,
          senderRole: 'client',
          subject: 'Draft LOI summary for Thursday office meeting',
          body: 'Hello Eleanor, I have attached our internal timeline and key earn-out questions ahead of our New York office consultation.',
          sentAt: new Date(Date.now() - 86400000 * 2).toISOString(),
        },
        {
          id: 'email-seed-2',
          senderName: 'Eleanor Harlow (Harlow & Vance LLP)',
          senderEmail: 'e.harlow@harlowvance.example',
          senderRole: 'firm',
          subject: 'Re: Draft LOI summary for Thursday office meeting',
          body: 'Thank you, Daniel. Conflict clearance is complete and we have reviewed the LOI summary. Looking forward to welcoming you at 520 Madison Avenue.',
          sentAt: new Date(Date.now() - 86400000 * 1).toISOString(),
        },
      ],
      createdAt: new Date(Date.now() - 86400000 * 3).toISOString(),
      updatedAt: new Date(Date.now() - 86400000 * 1).toISOString(),
    },
    {
      id: 'cons-seed-02',
      referenceId: 'HV-2026-3892',
      type: 'inquiry',
      practiceAreaId: 'commercial-contracts',
      practiceAreaTitle: 'Commercial Contracts & Technology Licensing',
      attorneyId: 'claire-chen',
      attorneyName: 'Diane Brooks',
      scheduledDate: null,
      scheduledTime: null,
      meetingFormat: 'Email Consultation',
      clientName: DEFAULT_PROFILE.name,
      clientEmail: DEFAULT_PROFILE.email,
      companyName: DEFAULT_PROFILE.company,
      urgency: 'Standard (5-7 Business Days)',
      counterpartyContext: 'Counterparty: Global Enterprise Cloud Provider',
      matterSummary:
        'Annual enterprise SaaS Master Services Agreement renewal and data-processing addendum alignment for EU and US operating subsidiaries.',
      conflictAcknowledged: true,
      status: 'completed',
      emails: [
        {
          id: 'email-seed-3',
          senderName: 'Diane Brooks (Harlow & Vance LLP)',
          senderEmail: 'd.brooks@harlowvance.example',
          senderRole: 'firm',
          subject: 'Completed MSA Markup & Risk Summary',
          body: 'Daniel, please find our final redlined Master Services Agreement and liability-cap memo attached for your procurement team.',
          sentAt: '2026-11-20T16:30:00.000Z',
        },
      ],
      createdAt: '2026-11-14T10:15:00.000Z',
      updatedAt: '2026-11-20T16:30:00.000Z',
    },
  ];
}

function ensureSeeded(): void {
  if (typeof window === 'undefined') return;
  if (!window.localStorage.getItem(SEEDED_FLAG_KEY)) {
    const initial = buildInitialConsultations();
    window.localStorage.setItem(CONSULTATIONS_KEY, JSON.stringify(initial));
    window.localStorage.setItem(PROFILE_KEY, JSON.stringify(DEFAULT_PROFILE));
    window.localStorage.setItem(SEEDED_FLAG_KEY, 'true');
  }
}

export function loadClientProfile(): ClientProfile {
  ensureSeeded();
  try {
    const raw = window.localStorage.getItem(PROFILE_KEY);
    if (!raw) return DEFAULT_PROFILE;
    return JSON.parse(raw) as ClientProfile;
  } catch {
    return DEFAULT_PROFILE;
  }
}

export function saveClientProfile(profile: ClientProfile): void {
  window.localStorage.setItem(PROFILE_KEY, JSON.stringify(profile));
}

export function loadAllConsultations(): ConsultationRecord[] {
  ensureSeeded();
  try {
    const raw = window.localStorage.getItem(CONSULTATIONS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as ConsultationRecord[];
    return parsed.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  } catch {
    return [];
  }
}

export function loadConsultationsForClient(email: string): ConsultationRecord[] {
  const normalized = email.trim().toLowerCase();
  return loadAllConsultations().filter((item) => item.clientEmail.toLowerCase() === normalized);
}

function persistConsultations(records: ConsultationRecord[]): void {
  window.localStorage.setItem(CONSULTATIONS_KEY, JSON.stringify(records));
}

export function getReservedSlotsForAttorneyDate(
  attorneyId: string,
  scheduledDate: string,
  excludeConsultationId?: string
): string[] {
  return loadAllConsultations()
    .filter(
      (rec) =>
        rec.attorneyId === attorneyId &&
        rec.scheduledDate === scheduledDate &&
        rec.status === 'scheduled' &&
        rec.id !== excludeConsultationId
    )
    .map((rec) => rec.scheduledTime)
    .filter((t): t is string => Boolean(t));
}

export function generateReferenceId(): string {
  const randomDigits = Math.floor(1000 + Math.random() * 8999);
  return `HV-2026-${randomDigits}`;
}

export function createConsultationRecord(
  input: Omit<ConsultationRecord, 'id' | 'referenceId' | 'status' | 'emails' | 'createdAt' | 'updatedAt'>
): ConsultationRecord {
  const records = loadAllConsultations();

  if (input.type === 'consultation' && input.scheduledDate && input.scheduledTime) {
    const taken = getReservedSlotsForAttorneyDate(input.attorneyId, input.scheduledDate);
    if (taken.includes(input.scheduledTime)) {
      throw new Error('That appointment time was just reserved. Please select another open slot.');
    }
  }

  const now = new Date().toISOString();
  const status: ConsultationStatus = input.type === 'consultation' ? 'scheduled' : 'under_review';
  const initialEmail: EmailMessage = {
    id: `email-${Date.now()}`,
    senderName: input.clientName,
    senderEmail: input.clientEmail,
    senderRole: 'client',
    subject:
      input.type === 'consultation'
        ? `Office Consultation Request: ${input.practiceAreaTitle}`
        : `Email Consultation Inquiry: ${input.practiceAreaTitle}`,
    body: input.matterSummary,
    sentAt: now,
  };

  const record: ConsultationRecord = {
    ...input,
    id: `cons-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    referenceId: generateReferenceId(),
    status,
    emails: [initialEmail],
    createdAt: now,
    updatedAt: now,
  };

  persistConsultations([record, ...records]);
  return record;
}

export function rescheduleConsultationRecord(
  consultationId: string,
  newDate: string,
  newTime: string,
  meetingFormat: MeetingFormat
): ConsultationRecord | null {
  const records = loadAllConsultations();
  const target = records.find((r) => r.id === consultationId);
  if (!target) return null;

  const taken = getReservedSlotsForAttorneyDate(target.attorneyId, newDate, consultationId);
  if (taken.includes(newTime)) {
    throw new Error('That time slot is already booked with this partner.');
  }

  const now = new Date().toISOString();
  const updated: ConsultationRecord = {
    ...target,
    type: 'consultation',
    scheduledDate: newDate,
    scheduledTime: newTime,
    meetingFormat,
    status: 'scheduled',
    updatedAt: now,
    emails: [
      ...target.emails,
      {
        id: `email-${Date.now()}`,
        senderName: target.clientName,
        senderEmail: target.clientEmail,
        senderRole: 'client',
        subject: `Appointment Update — ${target.referenceId}`,
        body: `Updated appointment to ${formatReadableDate(newDate)} at ${newTime} (${meetingFormat}).`,
        sentAt: now,
      },
    ],
  };

  persistConsultations(records.map((r) => (r.id === consultationId ? updated : r)));
  return updated;
}

export function cancelConsultationRecord(consultationId: string): ConsultationRecord | null {
  const records = loadAllConsultations();
  const target = records.find((r) => r.id === consultationId);
  if (!target) return null;

  const now = new Date().toISOString();
  const updated: ConsultationRecord = {
    ...target,
    status: 'cancelled',
    updatedAt: now,
    emails: [
      ...target.emails,
      {
        id: `email-${Date.now()}`,
        senderName: target.clientName,
        senderEmail: target.clientEmail,
        senderRole: 'client',
        subject: `Appointment Cancelled — ${target.referenceId}`,
        body: 'Consultation appointment cancelled by client via portal.',
        sentAt: now,
      },
    ],
  };

  persistConsultations(records.map((r) => (r.id === consultationId ? updated : r)));
  return updated;
}

export function sendEmailReplyToConsultation(
  consultationId: string,
  senderName: string,
  senderEmail: string,
  subject: string,
  body: string
): ConsultationRecord | null {
  const trimmedBody = body.trim();
  if (!trimmedBody) return null;

  const records = loadAllConsultations();
  const target = records.find((r) => r.id === consultationId);
  if (!target) return null;

  const now = new Date().toISOString();
  const updated: ConsultationRecord = {
    ...target,
    updatedAt: now,
    emails: [
      ...target.emails,
      {
        id: `email-${Date.now()}`,
        senderName,
        senderEmail,
        senderRole: 'client',
        subject: subject.trim() || `Follow-Up: ${target.practiceAreaTitle}`,
        body: trimmedBody,
        sentAt: now,
      },
    ],
  };

  persistConsultations(records.map((r) => (r.id === consultationId ? updated : r)));
  return updated;
}

export function formatReadableDate(isoDate: string | null): string {
  if (!isoDate) return 'Email Consultation (No Office Visit)';
  const [y, m, d] = isoDate.split('-').map(Number);
  if (!y || !m || !d) return isoDate;
  const dateObj = new Date(y, m - 1, d);
  return dateObj.toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}
