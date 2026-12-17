import type { AppRoute } from '../types/legal';

interface FooterProps {
  onNavigate: (route: AppRoute) => void;
}

export function Footer({ onNavigate }: FooterProps) {
  return (
    <footer className="bg-[#1E3A5F] text-[#FFFFFF] py-14">
      <div className="max-w-[1200px] mx-auto px-6">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-10 border-b border-[#FFFFFF]/15">
          <div className="md:col-span-5">
            <p className="font-editorial text-2xl font-semibold tracking-tight">
              Harlow &amp; Vance LLP
            </p>
            <p className="mt-3 text-sm leading-relaxed text-[#E2E8F0] max-w-sm">
              Corporate, commercial, and trial counsel serving operating businesses, boards of
              directors, and corporate teams across the United States and London.
            </p>
          </div>

          <div className="md:col-span-4 space-y-2 text-xs text-[#E2E8F0]">
            <p className="font-semibold uppercase tracking-wider text-[#FFFFFF] mb-3">Offices</p>
            <p>New York — 520 Madison Avenue, Suite 3400</p>
            <p>Washington, D.C. — 1401 Pennsylvania Avenue NW</p>
            <p>Chicago — 155 North Wacker Drive, Suite 4200</p>
            <p>London — 22 Bishopsgate, EC2N 4BQ</p>
          </div>

          <div className="md:col-span-3 space-y-2.5 text-xs">
            <p className="font-semibold uppercase tracking-wider text-[#FFFFFF] mb-3">Pages</p>
            <button
              type="button"
              onClick={() => onNavigate({ page: 'practices' })}
              className="block text-[#E2E8F0] hover:text-[#FFFFFF] underline-offset-4 hover:underline cursor-pointer"
            >
              Practice Areas
            </button>
            <button
              type="button"
              onClick={() => onNavigate({ page: 'attorneys' })}
              className="block text-[#E2E8F0] hover:text-[#FFFFFF] underline-offset-4 hover:underline cursor-pointer"
            >
              Senior Partners
            </button>
            <button
              type="button"
              onClick={() => onNavigate({ page: 'intake', mode: 'office' })}
              className="block text-[#E2E8F0] hover:text-[#FFFFFF] underline-offset-4 hover:underline cursor-pointer"
            >
              Case Intake &amp; Booking
            </button>
            <button
              type="button"
              onClick={() => onNavigate({ page: 'portal', tab: 'bookings' })}
              className="block text-[#E2E8F0] hover:text-[#FFFFFF] underline-offset-4 hover:underline cursor-pointer"
            >
              Client Portal &amp; Live Chat
            </button>
          </div>
        </div>

        <div className="pt-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs text-[#CBD5E1]">
          <p>© 2026 Harlow &amp; Vance LLP. All rights reserved.</p>
          <p>
            Attorney Advertising. Prior results do not guarantee a similar outcome. Submitting an
            intake inquiry does not establish an attorney-client relationship.
          </p>
        </div>
      </div>
    </footer>
  );
}
