import { useEffect, useRef } from 'react';
import { BrowserRouter, Routes, Route, Navigate, Outlet, useLocation } from 'react-router-dom';
import { ThemeProvider } from './context/ThemeContext';
import { AuthProvider } from './context/AuthContext';
import { CaseProvider, useCase } from './context/CaseContext';
import { TopHeader } from './components/layout/TopHeader';
import { SidebarNav } from './components/layout/SidebarNav';
import { CopilotHUD } from './components/layout/CopilotHUD';

import { LoginScreen } from './components/screens/LoginScreen';
import { CaseLogScreen } from './components/screens/CaseLogScreen';
import { DashboardScreen } from './components/screens/DashboardScreen';
import { TimelineScreen } from './components/screens/TimelineScreen';
import { VisionGaitScreen } from './components/screens/VisionGaitScreen';
import { LegalAuditScreen } from './components/screens/LegalAuditScreen';
import { CourtDossierScreen } from './components/screens/CourtDossierScreen';
import { KnowledgeGraphScreen } from './components/screens/KnowledgeGraphScreen';
import { DebateArenaScreen } from './components/screens/DebateArenaScreen';
import { ProtectedRoute } from './components/guards/ProtectedRoute';

const CaseGuard = () => {
  const { isCaseSelected } = useCase();
  const location = useLocation();

  // If no case is selected, lock down other sections and redirect to Case Archives
  if (!isCaseSelected && location.pathname !== '/cases') {
    return <Navigate to="/cases" replace />;
  }

  return <Outlet />;
};

const MainLayout = () => {
  const location = useLocation();
  const mainViewportRef = useRef<HTMLElement>(null);

  // Smoothly scroll main viewport to top on route change
  useEffect(() => {
    if (mainViewportRef.current) {
      mainViewportRef.current.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, [location.pathname]);

  return (
    <div className="flex-1 flex flex-col min-h-0 h-full overflow-hidden">
      <TopHeader />

      {/* Body with Left Navigation Drawer & Main Content Viewport */}
      <div className="flex-1 flex flex-row min-w-0 min-h-0 relative z-10 overflow-hidden">
        <SidebarNav />
        
        <main 
          ref={mainViewportRef}
          className="flex-1 flex flex-col min-w-0 min-h-0 relative overflow-y-auto overflow-x-hidden smooth-scroll"
        >
          <div key={location.pathname} className="page-enter flex-1 flex flex-col min-w-0 min-h-0">
            <Outlet />
          </div>
        </main>
      </div>

      <CopilotHUD />
    </div>
  );
};

export function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <CaseProvider>
          <BrowserRouter>
            <div className="h-screen bg-[#0e0e0e] text-[#e2e4e9] flex flex-col font-sans relative overflow-hidden">
              {/* Stitch Atmospheric Background Layer */}
              <div className="fixed inset-0 z-0 pointer-events-none">
                <div 
                  className="absolute inset-0 bg-cover bg-center w-full h-full opacity-60 mix-blend-screen stitch-atmospheric-bg"
                  style={{
                    backgroundImage: `url('https://lh3.googleusercontent.com/aida/AP1WRLvNh70lyc5oANTxovb14AjhH1vZpN6gfz2bLBgcaaiwl-_ODYqQhe-WcV08ECw3xHNh1zEz33SFwM79b_RLWRKj5ZmaOmM4yXz4VPCr4j7AwcJECELesm0zeNDXFfpGeBxb70oM6al_PbJJYO3fpOdKWLPdK6kkTuN4Vjbj6OVs1qS4PK4Jl_gKiCU5cSFdbPnOEtDR2wxAtsQmGThufSvRpNCcmZMWuEDkp7wqtdbJt5mVUUZ1u3swOhA')`
                  }}
                />
                <div className="absolute inset-0 bg-gradient-to-br from-[#0b0c0e]/75 via-[#0e1015]/65 to-[#14171f]/75 stitch-atmospheric-gradient" />
              </div>

              <Routes>
                {/* Public Routes */}
                <Route path="/login" element={<LoginScreen />} />

                {/* Protected Routes */}
                <Route element={<ProtectedRoute />}>
                  <Route element={<MainLayout />}>
                    {/* Case Archives (Always accessible) */}
                    <Route path="/cases" element={<CaseLogScreen />} />

                    {/* Investigation Suite Routes (Locked until a case is entered) */}
                    <Route element={<CaseGuard />}>
                      <Route path="/" element={<DashboardScreen />} />
                      <Route path="/timeline" element={<TimelineScreen />} />
                      <Route path="/vision-gait" element={<VisionGaitScreen />} />
                      {/* Backward compatibility redirects */}
                      <Route path="/gait-analysis" element={<Navigate to="/vision-gait?tab=gait" replace />} />
                      <Route path="/field-capture" element={<Navigate to="/vision-gait?tab=intake" replace />} />
                      <Route path="/legal-audit" element={<LegalAuditScreen />} />
                      <Route path="/court-dossier" element={<CourtDossierScreen />} />
                      <Route path="/knowledge-graph" element={<KnowledgeGraphScreen />} />
                      <Route path="/debate-arena" element={<DebateArenaScreen />} />
                      <Route path="*" element={<Navigate to="/" replace />} />
                    </Route>
                  </Route>
                </Route>
              </Routes>
            </div>
          </BrowserRouter>
        </CaseProvider>
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App;
