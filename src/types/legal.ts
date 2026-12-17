export type PracticeCategory = 'All' | 'Transactions' | 'Commercial' | 'Governance';

export type ConsultationType = 'consultation' | 'inquiry';

export type ConsultationStatus =
  | 'scheduled'
  | 'under_review'
  | 'completed'
  | 'cancelled';

export type MeetingFormat =
  | 'Email Consultation'
  | 'New York Office'
  | 'Washington, D.C. Office'
  | 'Chicago Office';

export type MatterUrgency =
  | 'Standard (5-7 Business Days)'
  | 'Priority (48 Hours)'
  | 'Time-Sensitive Transaction (24 Hours)';

export interface RepresentativeMatter {
  title: string;
  valueOrScope: string;
  outcome: string;
}

export interface PracticeArea {
  id: string;
  index: string;
  title: string;
  shortTitle: string;
  category: Exclude<PracticeCategory, 'All'>;
  leadAttorneyId: string;
  leadAttorneyName: string;
  summary: string;
  scope: string[];
  engagementStructures: string[];
  responseSla: string;
  representativeMatters: RepresentativeMatter[];
}

export interface Attorney {
  id: string;
  name: string;
  title: string;
  specialtyGroup: 'M&A & Finance' | 'Commercial & IP' | 'Governance & Regulatory';
  practiceIds: string[];
  jurisdictions: string;
  officeLocation: string;
  experienceYears: number;
  education: string[];
  barAdmissions: string[];
  portraitPath: string;
  shortBio: string;
  fullBio: string;
  notableTransactions: string[];
  consultationFormat: string;
  availableSlots: string[];
}

export interface EmailMessage {
  id: string;
  senderName: string;
  senderEmail: string;
  senderRole: 'client' | 'firm';
  subject: string;
  body: string;
  sentAt: string;
}

export interface ConsultationRecord {
  id: string;
  referenceId: string;
  type: ConsultationType;
  practiceAreaId: string;
  practiceAreaTitle: string;
  attorneyId: string;
  attorneyName: string;
  scheduledDate: string | null;
  scheduledTime: string | null;
  meetingFormat: MeetingFormat;
  clientName: string;
  clientEmail: string;
  companyName: string;
  urgency: MatterUrgency;
  counterpartyContext: string;
  matterSummary: string;
  conflictAcknowledged: boolean;
  status: ConsultationStatus;
  emails: EmailMessage[];
  createdAt: string;
  updatedAt: string;
}

export interface ClientProfile {
  name: string;
  email: string;
  company: string;
}

export type AppRoute =
  | { page: 'home' }
  | { page: 'practices'; practiceId?: string }
  | { page: 'attorneys'; attorneyId?: string }
  | { page: 'intake'; mode?: 'office' | 'email' | 'process'; practiceId?: string; attorneyId?: string }
  | { page: 'portal'; tab?: 'bookings' | 'chat' | 'account' };
