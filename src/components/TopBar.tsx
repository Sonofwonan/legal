import { useEffect, useRef, useState } from 'react';
import { ChevronDown, Menu, X } from 'lucide-react';
import { ATTORNEYS, PRACTICE_AREAS } from '../data/firmData';
import type { AppRoute } from '../types/legal';

interface TopBarProps {
  route: AppRoute;
  onNavigate: (route: AppRoute) => void;
}

type DropdownKey = 'practices' | 'attorneys' | 'intake' | 'portal' | null;

export function TopBar({ route, onNavigate }: TopBarProps) {
  const [openDropdown, setOpenDropdown] = useState<DropdownKey>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const navRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (navRef.current && !navRef.current.contains(event.target as Node)) {
        setOpenDropdown(null);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpenDropdown(null);
        setMobileMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  const navigateAndClose = (nextRoute: AppRoute) => {
    setOpenDropdown(null);
    setMobileMenuOpen(false);
    onNavigate(nextRoute);
  };

  const toggleDropdown = (key: Exclude<DropdownKey, null>) => {
    setOpenDropdown((prev) => (prev === key ? null : key));
  };

  return (
    <header className="sticky top-0 z-40 bg-[#FFFFFF]/95 backdrop-blur-xs border-b border-[#DCE5F2]">
      <div
        ref={navRef}
        className="max-w-[1200px] mx-auto px-6 h-16 flex items-center justify-between gap-8"
      >
        {/* Zone 1: Single text element wordmark */}
        <a
          href="#home"
          onClick={(e) => {
            e.preventDefault();
            navigateAndClose({ page: 'home' });
          }}
          className="font-editorial text-xl sm:text-2xl font-semibold tracking-tight text-[#0F172A] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1E50B5]"
        >
          Harlow &amp; Vance LLP
        </a>

        {/* Zone 2: 4 concise single-line dropdown triggers */}
        <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-[#475569]" aria-label="Primary">
          {/* Practice Areas Dropdown */}
          <div className="relative">
            <button
              type="button"
              aria-expanded={openDropdown === 'practices'}
              aria-haspopup="menu"
              onClick={() => toggleDropdown('practices')}
              className={`inline-flex items-center gap-1 py-2 whitespace-nowrap shrink-0 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1E50B5] ${
                route.page === 'practices' || openDropdown === 'practices'
                  ? 'text-[#1E50B5] font-semibold'
                  : 'hover:text-[#0F172A]'
              }`}
            >
              <span>Practice Areas</span>
              <ChevronDown
                className={`w-3.5 h-3.5 transition-transform duration-150 ${
                  openDropdown === 'practices' ? 'rotate-180' : ''
                }`}
                aria-hidden="true"
              />
            </button>

            {openDropdown === 'practices' && (
              <div
                role="menu"
                className="absolute left-0 top-full mt-2 w-80 bg-[#FFFFFF] border border-[#DCE5F2] rounded-lg shadow-lg py-2 z-50"
              >
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => navigateAndClose({ page: 'practices' })}
                  className="w-full text-left px-4 py-2.5 text-xs font-semibold text-[#1E50B5] hover:bg-[#EBF2FD] transition-colors border-b border-[#DCE5F2] cursor-pointer"
                >
                  All Practice Areas Overview
                </button>
                {PRACTICE_AREAS.map((practice) => (
                  <button
                    key={practice.id}
                    type="button"
                    role="menuitem"
                    onClick={() => navigateAndClose({ page: 'practices', practiceId: practice.id })}
                    className="w-full text-left px-4 py-2.5 hover:bg-[#F4F7FB] transition-colors cursor-pointer"
                  >
                    <span className="block text-sm font-medium text-[#0F172A]">{practice.shortTitle}</span>
                    <span className="block text-xs text-[#475569]">Lead: {practice.leadAttorneyName}</span>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Attorneys Dropdown */}
          <div className="relative">
            <button
              type="button"
              aria-expanded={openDropdown === 'attorneys'}
              aria-haspopup="menu"
              onClick={() => toggleDropdown('attorneys')}
              className={`inline-flex items-center gap-1 py-2 whitespace-nowrap shrink-0 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1E50B5] ${
                route.page === 'attorneys' || openDropdown === 'attorneys'
                  ? 'text-[#1E50B5] font-semibold'
                  : 'hover:text-[#0F172A]'
              }`}
            >
              <span>Attorneys</span>
              <ChevronDown
                className={`w-3.5 h-3.5 transition-transform duration-150 ${
                  openDropdown === 'attorneys' ? 'rotate-180' : ''
                }`}
                aria-hidden="true"
              />
            </button>

            {openDropdown === 'attorneys' && (
              <div
                role="menu"
                className="absolute left-0 top-full mt-2 w-72 bg-[#FFFFFF] border border-[#DCE5F2] rounded-lg shadow-lg py-2 z-50"
              >
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => navigateAndClose({ page: 'attorneys' })}
                  className="w-full text-left px-4 py-2.5 text-xs font-semibold text-[#1E50B5] hover:bg-[#EBF2FD] transition-colors border-b border-[#DCE5F2] cursor-pointer"
                >
                  Meet All Senior Partners
                </button>
                {ATTORNEYS.map((att) => (
                  <button
                    key={att.id}
                    type="button"
                    role="menuitem"
                    onClick={() => navigateAndClose({ page: 'attorneys', attorneyId: att.id })}
                    className="w-full text-left px-4 py-2.5 hover:bg-[#F4F7FB] transition-colors cursor-pointer"
                  >
                    <span className="block text-sm font-medium text-[#0F172A]">{att.name}</span>
                    <span className="block text-xs text-[#475569]">
                      {att.title} · {att.specialtyGroup}
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Case Intake Dropdown */}
          <div className="relative">
            <button
              type="button"
              aria-expanded={openDropdown === 'intake'}
              aria-haspopup="menu"
              onClick={() => toggleDropdown('intake')}
              className={`inline-flex items-center gap-1 py-2 whitespace-nowrap shrink-0 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1E50B5] ${
                route.page === 'intake' || openDropdown === 'intake'
                  ? 'text-[#1E50B5] font-semibold'
                  : 'hover:text-[#0F172A]'
              }`}
            >
              <span>Case Intake</span>
              <ChevronDown
                className={`w-3.5 h-3.5 transition-transform duration-150 ${
                  openDropdown === 'intake' ? 'rotate-180' : ''
                }`}
                aria-hidden="true"
              />
            </button>

            {openDropdown === 'intake' && (
              <div
                role="menu"
                className="absolute left-0 top-full mt-2 w-72 bg-[#FFFFFF] border border-[#DCE5F2] rounded-lg shadow-lg py-2 z-50"
              >
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => navigateAndClose({ page: 'intake', mode: 'office' })}
                  className="w-full text-left px-4 py-2.5 hover:bg-[#F4F7FB] transition-colors cursor-pointer"
                >
                  <span className="block text-sm font-medium text-[#0F172A]">
                    Schedule an Office Consultation
                  </span>
                  <span className="block text-xs text-[#475569]">
                    Book an in-person meeting in NY, D.C., or Chicago
                  </span>
                </button>
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => navigateAndClose({ page: 'intake', mode: 'email' })}
                  className="w-full text-left px-4 py-2.5 hover:bg-[#F4F7FB] transition-colors cursor-pointer"
                >
                  <span className="block text-sm font-medium text-[#0F172A]">
                    Send an Email Consultation Inquiry
                  </span>
                  <span className="block text-xs text-[#475569]">
                    Receive a written partner response by email
                  </span>
                </button>
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => navigateAndClose({ page: 'intake', mode: 'process' })}
                  className="w-full text-left px-4 py-2.5 hover:bg-[#F4F7FB] transition-colors cursor-pointer border-t border-[#DCE5F2]"
                >
                  <span className="block text-sm font-medium text-[#0F172A]">
                    Consultation Process &amp; Fees
                  </span>
                  <span className="block text-xs text-[#475569]">
                    What to expect from conflict review to engagement
                  </span>
                </button>
              </div>
            )}
          </div>

          {/* Client Portal Dropdown */}
          <div className="relative">
            <button
              type="button"
              aria-expanded={openDropdown === 'portal'}
              aria-haspopup="menu"
              onClick={() => toggleDropdown('portal')}
              className={`inline-flex items-center gap-1 py-2 whitespace-nowrap shrink-0 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1E50B5] ${
                route.page === 'portal' || openDropdown === 'portal'
                  ? 'text-[#1E50B5] font-semibold'
                  : 'hover:text-[#0F172A]'
              }`}
            >
              <span>Client Portal</span>
              <ChevronDown
                className={`w-3.5 h-3.5 transition-transform duration-150 ${
                  openDropdown === 'portal' ? 'rotate-180' : ''
                }`}
                aria-hidden="true"
              />
            </button>

            {openDropdown === 'portal' && (
              <div
                role="menu"
                className="absolute right-0 top-full mt-2 w-72 bg-[#FFFFFF] border border-[#DCE5F2] rounded-lg shadow-lg py-2 z-50"
              >
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => navigateAndClose({ page: 'portal', tab: 'bookings' })}
                  className="w-full text-left px-4 py-2.5 hover:bg-[#F4F7FB] transition-colors cursor-pointer"
                >
                  <span className="block text-sm font-medium text-[#0F172A]">
                    Bookings &amp; Email Conversations
                  </span>
                  <span className="block text-xs text-[#475569]">
                    Manage office visits and reply to partner emails
                  </span>
                </button>
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => navigateAndClose({ page: 'portal', tab: 'chat' })}
                  className="w-full text-left px-4 py-2.5 hover:bg-[#F4F7FB] transition-colors cursor-pointer"
                >
                  <span className="block text-sm font-medium text-[#0F172A]">
                    Live Legal Desk Chat (AI)
                  </span>
                  <span className="block text-xs text-[#475569]">
                    Ask questions and get guided to the right partner
                  </span>
                </button>
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => navigateAndClose({ page: 'portal', tab: 'account' })}
                  className="w-full text-left px-4 py-2.5 hover:bg-[#F4F7FB] transition-colors cursor-pointer border-t border-[#DCE5F2]"
                >
                  <span className="block text-sm font-medium text-[#0F172A]">
                    Client Account &amp; Profile
                  </span>
                  <span className="block text-xs text-[#475569]">
                    Update contact details or switch client email
                  </span>
                </button>
              </div>
            )}
          </div>
        </nav>

        {/* Zone 3: 1 friendly primary action */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => navigateAndClose({ page: 'intake', mode: 'office' })}
            className="hidden sm:inline-flex items-center justify-center px-5 py-2.5 text-xs font-semibold text-[#FFFFFF] bg-[#1E50B5] hover:bg-[#173F91] rounded-md transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1E50B5]"
          >
            Talk With Our Team
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="md:hidden inline-flex items-center justify-center w-11 h-11 text-[#0F172A] hover:bg-[#F4F7FB] rounded-md transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-[#1E50B5]"
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileMenuOpen}
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer with Subsections */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-[#DCE5F2] bg-[#FFFFFF] px-6 py-4 space-y-4 max-h-[80vh] overflow-y-auto">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[#1E50B5] mb-1.5">
              Practice Areas
            </p>
            <div className="space-y-1 pl-2">
              <button
                type="button"
                onClick={() => navigateAndClose({ page: 'practices' })}
                className="block w-full text-left py-1.5 text-sm font-medium text-[#0F172A]"
              >
                All Practice Areas
              </button>
              {PRACTICE_AREAS.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => navigateAndClose({ page: 'practices', practiceId: p.id })}
                  className="block w-full text-left py-1.5 text-sm text-[#475569]"
                >
                  {p.shortTitle}
                </button>
              ))}
            </div>
          </div>

          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[#1E50B5] mb-1.5">
              Attorneys
            </p>
            <div className="space-y-1 pl-2">
              <button
                type="button"
                onClick={() => navigateAndClose({ page: 'attorneys' })}
                className="block w-full text-left py-1.5 text-sm font-medium text-[#0F172A]"
              >
                All Senior Partners
              </button>
              {ATTORNEYS.map((a) => (
                <button
                  key={a.id}
                  type="button"
                  onClick={() => navigateAndClose({ page: 'attorneys', attorneyId: a.id })}
                  className="block w-full text-left py-1.5 text-sm text-[#475569]"
                >
                  {a.name}
                </button>
              ))}
            </div>
          </div>

          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[#1E50B5] mb-1.5">
              Case Intake
            </p>
            <div className="space-y-1 pl-2">
              <button
                type="button"
                onClick={() => navigateAndClose({ page: 'intake', mode: 'office' })}
                className="block w-full text-left py-1.5 text-sm text-[#0F172A]"
              >
                Schedule Office Consultation
              </button>
              <button
                type="button"
                onClick={() => navigateAndClose({ page: 'intake', mode: 'email' })}
                className="block w-full text-left py-1.5 text-sm text-[#475569]"
              >
                Send Email Inquiry
              </button>
              <button
                type="button"
                onClick={() => navigateAndClose({ page: 'intake', mode: 'process' })}
                className="block w-full text-left py-1.5 text-sm text-[#475569]"
              >
                Consultation Process &amp; Fees
              </button>
            </div>
          </div>

          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[#1E50B5] mb-1.5">
              Client Portal
            </p>
            <div className="space-y-1 pl-2">
              <button
                type="button"
                onClick={() => navigateAndClose({ page: 'portal', tab: 'bookings' })}
                className="block w-full text-left py-1.5 text-sm text-[#0F172A]"
              >
                Bookings &amp; Email Conversations
              </button>
              <button
                type="button"
                onClick={() => navigateAndClose({ page: 'portal', tab: 'chat' })}
                className="block w-full text-left py-1.5 text-sm text-[#475569]"
              >
                Live Legal Desk Chat (AI)
              </button>
              <button
                type="button"
                onClick={() => navigateAndClose({ page: 'portal', tab: 'account' })}
                className="block w-full text-left py-1.5 text-sm text-[#475569]"
              >
                Client Account &amp; Profile
              </button>
            </div>
          </div>

          <div className="pt-2 border-t border-[#DCE5F2]">
            <button
              type="button"
              onClick={() => navigateAndClose({ page: 'intake', mode: 'office' })}
              className="w-full py-3 px-4 text-xs font-semibold text-[#FFFFFF] bg-[#1E50B5] hover:bg-[#173F91] rounded-md transition-colors"
            >
              Talk With Our Team
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
