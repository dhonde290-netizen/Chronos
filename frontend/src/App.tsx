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

import { BottomNavBar } from './components/layout/BottomNavBar';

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
  const { isCaseSelected } = useCase();
  const mainViewportRef = useRef<HTMLElement>(null);

  // Smoothly scroll main viewport to top on route change
  useEffect(() => {
    if (mainViewportRef.current) {
      mainViewportRef.current.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, [location.pathname]);

  const hasSidebar = isCaseSelected && location.pathname !== '/cases';

  return (
    <div className="flex-1 flex flex-col min-h-0 h-full overflow-hidden">
      <TopHeader />

      {/* Body with Left Navigation Drawer & Main Content Viewport */}
      <div className={`flex-1 flex flex-row min-w-0 min-h-0 relative z-10 overflow-hidden ${hasSidebar ? 'app-shell-row' : ''}`}>
        <SidebarNav />
        
        {/* Main Canvas Frame with merged right and bottom border */}
        <div className={`flex-1 flex flex-col min-w-0 min-h-0 relative overflow-hidden ${hasSidebar ? 'main-canvas-frame' : ''}`}>
          <main 
            ref={mainViewportRef}
            className={`flex-1 flex flex-col min-w-0 min-h-0 relative overflow-y-auto overflow-x-hidden smooth-scroll ${
              hasSidebar ? 'main-canvas-curved' : ''
            }`}
          >
            <div key={location.pathname} className="page-enter flex-1 flex flex-col min-w-0 min-h-0">
              <Outlet />

              {/* Dedicated clearance spacer so fixed mobile bottom navigation bar never obscures card contents */}
              {hasSidebar && (
                <div 
                  aria-hidden="true" 
                  className="w-full shrink-0 pointer-events-none lg:hidden"
                  style={{ height: 'calc(5.5rem + max(16px, env(safe-area-inset-bottom, 0px)))' }}
                />
              )}
            </div>
          </main>
        </div>
      </div>

      <BottomNavBar />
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
            <div className="h-screen bg-[#d1deea] text-[#021024] flex flex-col font-sans relative overflow-hidden">
              {/* Stitch Atmospheric Background Layer */}
              <div className="fixed inset-0 z-0 pointer-events-none overflow-hidden">
                <div className="absolute inset-0 bg-cover bg-center w-full h-full stitch-atmospheric-bg" />
                <div className="absolute inset-0 stitch-atmospheric-gradient" />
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
