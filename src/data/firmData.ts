import type { Attorney, MeetingFormat, PracticeArea } from '../types/legal';

export const FIRM_ASSETS = {
  courthouseHero: '/src/assets/images/courthouse_steps_hero_1797465772478.jpg',
  courtroomTable: '/src/assets/images/courtroom_counsel_table_1797465774026.jpg',
};

export const OFFICE_FORMATS: Exclude<MeetingFormat, 'Email Consultation'>[] = [
  'New York Office',
  'Washington, D.C. Office',
  'Chicago Office',
];

export const FIRM_CREDENTIALS = [
  {
    title: 'Direct Partner Access',
    detail: 'Every business inquiry and office appointment is reviewed directly by a senior partner.',
  },
  {
    title: 'Clear Email & Office Consults',
    detail: 'Choose written partner email consultations or scheduled in-office meetings in NY, D.C., or Chicago.',
  },
  {
    title: '24-Hour Conflict Review',
    detail: 'We complete conflict screening within one business day so your transaction stays on schedule.',
  },
  {
    title: 'Practical Legal Guidance',
    detail: 'Plain-language contracts, clear fee structures, and representation built for real business decisions.',
  },
];

export const PRACTICE_AREAS: PracticeArea[] = [
  {
    id: 'mergers-acquisitions',
    index: 'I',
    title: 'Mergers, Acquisitions & Strategic Transactions',
    shortTitle: 'Mergers & Acquisitions',
    category: 'Transactions',
    leadAttorneyId: 'eleanor-harlow',
    leadAttorneyName: 'Eleanor Harlow',
    summary:
      'Counsel to operating companies, family-owned enterprises, and private equity sponsors on acquisitions, divestitures, corporate carve-outs, and joint ventures across domestic and international jurisdictions.',
    scope: [
      'Stock purchase, asset purchase, and statutory merger agreements',
      'Carve-out transition services agreements and intellectual property separation',
      'Earn-out structuring, escrow holdbacks, and indemnity negotiations',
      'Representation and warranty insurance (RWI) policy alignment',
    ],
    engagementStructures: ['Transaction Retainer', 'Fixed-Milestone Deal Counsel'],
    responseSla: 'Partner intake review within 12 business hours',
    representativeMatters: [
      {
        title: 'Cross-Border Industrial Software Carve-Out',
        valueOrScope: '$420M Transaction',
        outcome: 'Closed across six US and European jurisdictions in 11 weeks with full indemnity protection.',
      },
      {
        title: 'Acquisition of Regional Freight & Logistics Network',
        valueOrScope: '$185M Buyout',
        outcome: 'Structured management equity rollover and multi-state regulatory transfers under Delaware law.',
      },
    ],
  },
  {
    id: 'commercial-contracts',
    index: 'II',
    title: 'Commercial Contracts & Technology Licensing',
    shortTitle: 'Commercial & Tech Contracts',
    category: 'Commercial',
    leadAttorneyId: 'claire-chen',
    leadAttorneyName: 'Diane Brooks',
    summary:
      'Clear, enforceable contract drafting and negotiation for enterprise vendor agreements, global supply and distribution frameworks, software licensing, and strategic commercial alliances.',
    scope: [
      'Master Services Agreements (MSAs), SLAs, and enterprise sales playbooks',
      'Software, proprietary data, and commercial IP licensing structures',
      'Long-term manufacturing, procurement, and exclusive distribution agreements',
      'Contract dispute resolution, termination notices, and commercial renegotiation',
    ],
    engagementStructures: ['Outside Commercial Retainer', 'Fixed-Fee Contract Review'],
    responseSla: 'Contract markups returned by email within 24–48 hours',
    representativeMatters: [
      {
        title: 'Enterprise Cloud Distribution Framework',
        valueOrScope: '$92M Annual Volume',
        outcome: 'Standardized master procurement terms across 14 operating regions without expanding liability caps.',
      },
      {
        title: 'Joint Manufacturing & Patent Cross-License',
        valueOrScope: 'Multi-Year Alliance',
        outcome: 'Defined clear foreground and background IP ownership between industrial partners.',
      },
    ],
  },
  {
    id: 'corporate-governance',
    index: 'III',
    title: 'Corporate Governance & Board Advisory',
    shortTitle: 'Corporate Governance',
    category: 'Governance',
    leadAttorneyId: 'julian-thorne',
    leadAttorneyName: 'Julian Thorne',
    summary:
      'Confidential counsel to boards of directors, audit and special committees, and senior officers on fiduciary duties, shareholder disputes, executive transitions, and internal investigations.',
    scope: [
      'Board fiduciary counseling and independent special committee mandates',
      'Corporate charters, bylaws, and closely held shareholder agreements',
      'Executive employment, severance, and equity compensation governance',
      'Internal board inquiries, whistleblower response, and crisis counsel',
    ],
    engagementStructures: ['Board Retainer', 'Special Committee Counsel'],
    responseSla: 'Written partner briefing within 24 hours',
    representativeMatters: [
      {
        title: 'Special Committee Independent Transaction Review',
        valueOrScope: '$610M Restructuring',
        outcome: 'Guided independent directors through Delaware entire fairness review to unanimous approval.',
      },
      {
        title: 'Pre-Listing Governance & Committee Overhaul',
        valueOrScope: 'Public Readiness',
        outcome: 'Drafted audit, compensation, and nominating charters ahead of public exchange registration.',
      },
    ],
  },
  {
    id: 'venture-financing',
    index: 'IV',
    title: 'Private Capital, Debt & Commercial Litigation',
    shortTitle: 'Private Capital & Disputes',
    category: 'Transactions',
    leadAttorneyId: 'marcus-vance',
    leadAttorneyName: 'Marcus Vance',
    summary:
      'Representation for borrowers, institutional sponsors, and growth companies across senior credit facilities, preferred equity financings, and high-stakes commercial litigation in state and federal court.',
    scope: [
      'Senior secured credit lines, mezzanine debt, and preferred equity rounds',
      'Founder secondary transactions and corporate capital restructurings',
      'Breach of contract, fiduciary duty, and post-closing M&A disputes',
      'Federal and Delaware Court of Chancery trial representation',
    ],
    engagementStructures: ['Financing Counsel', 'Commercial Trial Representation'],
    responseSla: 'Term sheet or complaint review within 24 hours',
    representativeMatters: [
      {
        title: 'Series C Growth Equity & Secondary Tender',
        valueOrScope: '$140M Capital Raise',
        outcome: 'Structured dual-tranche preferred financing alongside $22M shareholder liquidity program.',
      },
      {
        title: 'Federal Commercial Contract Jury Trial',
        valueOrScope: '$68M Claim Defense',
        outcome: 'Secured complete defense summary judgment on earn-out and supply-chain claims in S.D.N.Y.',
      },
    ],
  },
  {
    id: 'regulatory-compliance',
    index: 'V',
    title: 'Cross-Border Regulatory & Antitrust Clearance',
    shortTitle: 'Regulatory & Compliance',
    category: 'Governance',
    leadAttorneyId: 'julian-thorne',
    leadAttorneyName: 'Julian Thorne',
    summary:
      'Practical regulatory strategy covering HSR antitrust filings, CFIUS national security reviews, international trade sanctions, export controls, and cross-border corporate compliance.',
    scope: [
      'Hart-Scott-Rodino (HSR) and multi-jurisdictional merger filings',
      'CFIUS foreign investment review and mitigation counseling',
      'OFAC sanctions, EAR export controls, and supply-chain compliance audits',
      'Cross-border commercial data transfer and privacy compliance',
    ],
    engagementStructures: ['Regulatory Clearance Mandate', 'Compliance Audit'],
    responseSla: 'Initial regulatory memo within 48 business hours',
    representativeMatters: [
      {
        title: 'CFIUS Clearance for Semiconductor Merger',
        valueOrScope: '$310M Cross-Border Deal',
        outcome: 'Obtained unconditional clearance within the initial 45-day review period.',
      },
      {
        title: 'Global Trade & Sanctions Harmonization',
        valueOrScope: '14 Operating Entities',
        outcome: 'Unified screening procedures and supplier warranty clauses across North America and Europe.',
      },
    ],
  },
];

export const ATTORNEYS: Attorney[] = [
  {
    id: 'eleanor-harlow',
    name: 'Eleanor Harlow',
    title: 'Managing Partner',
    specialtyGroup: 'M&A & Finance',
    practiceIds: ['mergers-acquisitions', 'corporate-governance'],
    jurisdictions: 'New York & Delaware Bar',
    officeLocation: 'New York Office',
    experienceYears: 31,
    education: ['J.D., Columbia Law School (Harlan Fiske Stone Scholar)', 'B.A., Economics, Yale University'],
    barAdmissions: ['New York State Bar', 'Delaware Supreme Court', 'U.S. District Court, S.D.N.Y.'],
    portraitPath: '/src/assets/images/senior_partner_woman_closeup_1797465772704.jpg',
    shortBio:
      'Three decades advising corporate boards and founders on complex mergers, carve-outs, and fiduciary governance.',
    fullBio:
      'Eleanor Harlow has spent 31 years guiding middle-market corporations, family-controlled enterprises, and private equity boards through pivotal acquisitions, spin-offs, and governance transitions. Clients value her steady judgment at the negotiating table and her insistence on clear, durable contract language that holds up years after closing.',
    notableTransactions: [
      'Lead counsel to Meridian Industrial Systems in its $420M European software carve-out.',
      'Advised Northbridge Logistics Group in its $185M acquisition and management rollover.',
      'Counsel to special committee of independent directors in a $610M Delaware restructuring.',
    ],
    consultationFormat: 'Office Appointment (NY) or Direct Email Consultation',
    availableSlots: ['09:30 EST', '11:00 EST', '14:00 EST', '15:30 EST', '17:00 EST'],
  },
  {
    id: 'marcus-vance',
    name: 'Marcus Vance',
    title: 'Senior Partner',
    specialtyGroup: 'M&A & Finance',
    practiceIds: ['venture-financing', 'mergers-acquisitions'],
    jurisdictions: 'New York, Illinois & Federal Trial Bar',
    officeLocation: 'Chicago Office',
    experienceYears: 34,
    education: ['J.D., University of Chicago Law School', 'B.S., Finance, Wharton School (UPenn)'],
    barAdmissions: ['New York State Bar', 'Illinois State Bar', 'U.S. Court of Appeals, Second Circuit'],
    portraitPath: '/src/assets/images/senior_partner_man_closeup_1797465773017.jpg',
    shortBio:
      'Seasoned deal and trial counsel representing enterprises in capital financings, debt facilities, and commercial court disputes.',
    fullBio:
      'With 34 years spanning corporate finance and federal commercial litigation, Marcus Vance brings courtroom discipline to every deal he structures. He represents operating companies and institutional lenders in major credit facilities, private capital raises, and high-stakes post-closing contract disputes in federal and Delaware courts.',
    notableTransactions: [
      'Secured defense summary judgment in a $68M federal post-closing earn-out dispute.',
      'Lead borrower counsel on $140M growth equity raise and $22M tender offer.',
      'Structured $75M cross-border senior credit facility for industrial borrower.',
    ],
    consultationFormat: 'Office Appointment (Chicago/NY) or Email Consultation',
    availableSlots: ['09:30 EST', '11:00 EST', '13:30 EST', '15:30 EST', '17:00 EST'],
  },
  {
    id: 'claire-chen',
    name: 'Diane Brooks',
    title: 'Senior Partner',
    specialtyGroup: 'Commercial & IP',
    practiceIds: ['commercial-contracts'],
    jurisdictions: 'D.C., California & New York Bar',
    officeLocation: 'Washington, D.C. Office',
    experienceYears: 26,
    education: ['J.D., Stanford Law School', 'B.A., Political Science, Howard University'],
    barAdmissions: ['District of Columbia Bar', 'State Bar of California', 'New York State Bar'],
    portraitPath: '/src/assets/images/partner_woman_court_closeup_1797465772948.jpg',
    shortBio:
      'Leads commercial contract negotiations, enterprise licensing frameworks, and high-value supplier dispute resolution.',
    fullBio:
      'Diane Brooks chairs the Commercial Contracts & Licensing practice. Over 26 years in Washington, California, and New York, she has negotiated thousands of master supply agreements, technology licenses, and commercial joint ventures—helping executive teams close critical contracts without accepting hidden operational risk.',
    notableTransactions: [
      'Negotiated $92M global enterprise cloud distribution and licensing framework.',
      'Resolved multi-year OEM manufacturing supply dispute prior to trial.',
      'Structured joint robotics co-development and patent cross-licensing alliance.',
    ],
    consultationFormat: 'Office Appointment (D.C.) or Direct Email Contract Review',
    availableSlots: ['10:00 EST', '11:30 EST', '14:00 EST', '16:00 EST', '17:30 EST'],
  },
  {
    id: 'julian-thorne',
    name: 'Julian Thorne',
    title: 'Senior Partner',
    specialtyGroup: 'Governance & Regulatory',
    practiceIds: ['corporate-governance', 'regulatory-compliance'],
    jurisdictions: 'New York, D.C. & England/Wales',
    officeLocation: 'New York Office',
    experienceYears: 29,
    education: ['J.D., Harvard Law School', 'M.Phil., International Relations, University of Oxford'],
    barAdmissions: ['New York State Bar', 'District of Columbia Bar', 'Solicitor of England & Wales'],
    portraitPath: '/src/assets/images/partner_man_chambers_closeup_1797465774274.jpg',
    shortBio:
      'Advises directors, audit committees, and multinational companies on fiduciary governance, CFIUS, and regulatory compliance.',
    fullBio:
      'Dual-qualified in the United States and England & Wales, Julian Thorne brings 29 years of experience guiding corporate boards and audit committees through regulatory clearances, cross-border compliance audits, and sensitive internal governance inquiries in Washington, New York, and London.',
    notableTransactions: [
      'Obtained unconditional CFIUS clearance for $310M semiconductor supply-chain merger.',
      'Advised board audit committee on multi-jurisdictional regulatory inquiry.',
      'Directed 14-country sanctions and export control harmonization program.',
    ],
    consultationFormat: 'Office Appointment (NY/D.C.) or Direct Email Advisory',
    availableSlots: ['09:00 EST', '11:00 EST', '14:00 EST', '15:30 EST', '16:30 EST'],
  },
];

export const CLIENT_TESTIMONIALS = [
  {
    quote:
      'Eleanor Harlow and her partners stepped into a stalled European carve-out and brought immediate clarity to the negotiating table. We closed six weeks ahead of schedule with clean protections.',
    author: 'Henrik Lindqvist',
    role: 'Chief Financial Officer',
    organization: 'Nordic Telemetry Systems AB',
    matterContext: 'Cross-Border Carve-Out · $420M Transaction',
  },
  {
    quote:
      'When a supplier dispute threatened our national distribution schedule, Marcus Vance and Diane Brooks gave us clear, practical guidance right away and resolved the matter without disrupting operations.',
    author: 'Rachel Delgado',
    role: 'VP & General Counsel',
    organization: 'StrataGrid Industrial Corp.',
    matterContext: 'Commercial Contracts & Dispute Advisory',
  },
];

export function getUpcomingBusinessDays(count = 10): { iso: string; label: string; weekday: string }[] {
  const days: { iso: string; label: string; weekday: string }[] = [];
  const cursor = new Date();
  cursor.setDate(cursor.getDate() + 1);

  while (days.length < count) {
    const dayOfWeek = cursor.getDay();
    if (dayOfWeek !== 0 && dayOfWeek !== 6) {
      const iso = cursor.toISOString().split('T')[0];
      const weekday = cursor.toLocaleDateString('en-US', { weekday: 'short' });
      const label = cursor.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
      days.push({ iso, label, weekday });
    }
    cursor.setDate(cursor.getDate() + 1);
  }
  return days;
}
