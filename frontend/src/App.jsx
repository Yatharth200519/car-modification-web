import React from 'react';
import { useAuth } from './contexts/AuthContext.jsx';
import { CanvasViewport } from './components/3d/CanvasViewport.jsx';
import { AuthModal } from './components/auth/AuthModal.jsx';
import { TopNavbar } from './components/hud/TopNavbar.jsx';
import { DesktopDock } from './components/hud/DesktopDock.jsx';
import { MobileDrawer } from './components/hud/MobileDrawer.jsx';
import { RtoModal } from './components/rto/RtoModal.jsx';
import { EmiCalculatorModal } from './components/estimator/EmiCalculatorModal.jsx';
import { SaveBuildModal } from './components/common/SaveBuildModal.jsx';
import { MyGarageDrawer } from './components/common/MyGarageDrawer.jsx';
import { PrivacyModal } from './components/common/PrivacyModal.jsx';
import { GlbImportModal } from './components/common/GlbImportModal.jsx';

export default function App() {
  const { user, isGuest, loading } = useAuth();

  if (loading) {
    return (
      <div className="w-full h-[100dvh] bg-carbon-950 flex flex-col items-center justify-center space-y-4">
        <div className="w-12 h-12 rounded-2xl bg-tuner-neon/20 border border-tuner-neon flex items-center justify-center animate-pulse">
          <div className="w-5 h-5 rounded-full bg-tuner-neon shadow-[0_0_15px_rgba(0,240,255,0.8)]" />
        </div>
        <div className="text-xs font-mono font-bold tracking-widest text-slate-300 uppercase">
          Initializing 3D Indian Studio Engine...
        </div>
      </div>
    );
  }

  const isAuthenticated = !!user || isGuest;

  return (
    <div className="w-full h-[100dvh] relative overflow-hidden bg-carbon-950">
      {!isAuthenticated ? (
        // 3D Interactive Gatekeeper Login / Onboarding Mode
        <div className="w-full h-full relative">
          <CanvasViewport isGatekeeper={true} />
          <AuthModal />
        </div>
      ) : (
        // Full 3D Indian Automotive Customizer Studio
        <div className="w-full h-full relative">
          <CanvasViewport isGatekeeper={false} />
          <TopNavbar />
          <DesktopDock />
          <MobileDrawer />

          {/* Interactive Modals */}
          <RtoModal />
          <EmiCalculatorModal />
          <SaveBuildModal />
          <MyGarageDrawer />
          <PrivacyModal />
          <GlbImportModal />
        </div>
      )}
    </div>
  );
}
