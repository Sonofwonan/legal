/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useState } from 'react';
import { AttorneysPage } from './components/AttorneysPage';
import { CaseIntakePage } from './components/CaseIntakePage';
import { ClientPortalPage } from './components/ClientPortalPage';
import { Footer } from './components/Footer';
import { HomePage } from './components/HomePage';
import { PracticesPage } from './components/PracticesPage';
import { TopBar } from './components/TopBar';
import type { AppRoute } from './types/legal';

function parseRouteFromHash(): AppRoute {
  const raw = window.location.hash.replace(/^#/, '');
  if (!raw || raw === 'home') return { page: 'home' };
  const [segment, param] = raw.split('/');
  if (segment === 'practices') return { page: 'practices', practiceId: param || undefined };
  if (segment === 'attorneys') return { page: 'attorneys', attorneyId: param || undefined };
  if (segment === 'intake') {
    const mode = param === 'email' || param === 'process' ? param : 'office';
    return { page: 'intake', mode };
  }
  if (segment === 'portal') {
    const tab = param === 'chat' || param === 'account' ? param : 'bookings';
    return { page: 'portal', tab };
  }
  return { page: 'home' };
}

function serializeRouteToHash(route: AppRoute): string {
  switch (route.page) {
    case 'home':
      return '#home';
    case 'practices':
      return route.practiceId ? `#practices/${route.practiceId}` : '#practices';
    case 'attorneys':
      return route.attorneyId ? `#attorneys/${route.attorneyId}` : '#attorneys';
    case 'intake':
      return `#intake/${route.mode ?? 'office'}`;
    case 'portal':
      return `#portal/${route.tab ?? 'bookings'}`;
  }
}

export default function App() {
  const [route, setRoute] = useState<AppRoute>(() => parseRouteFromHash());

  useEffect(() => {
    const handleHashChange = () => {
      setRoute(parseRouteFromHash());
    };
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  const navigate = (nextRoute: AppRoute) => {
    setRoute(nextRoute);
    const nextHash = serializeRouteToHash(nextRoute);
    if (window.location.hash !== nextHash) {
      window.history.pushState(null, '', nextHash);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FFFFFF] text-[#0F172A]">
      <TopBar route={route} onNavigate={navigate} />

      {route.page === 'home' && <HomePage onNavigate={navigate} />}

      {route.page === 'practices' && (
        <PracticesPage selectedPracticeId={route.practiceId} onNavigate={navigate} />
      )}

      {route.page === 'attorneys' && (
        <AttorneysPage selectedAttorneyId={route.attorneyId} onNavigate={navigate} />
      )}

      {route.page === 'intake' && (
        <CaseIntakePage
          initialMode={route.mode ?? 'office'}
          initialPracticeId={route.practiceId}
          initialAttorneyId={route.attorneyId}
          onNavigate={navigate}
        />
      )}

      {route.page === 'portal' && (
        <ClientPortalPage initialTab={route.tab ?? 'bookings'} onNavigate={navigate} />
      )}

      <Footer onNavigate={navigate} />
    </div>
  );
}
