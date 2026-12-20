import { PhoneBottomNav } from './PhoneBottomNav';
import { PhoneChassis3D } from './PhoneChassis3D';
import { LiveVoiceOverlay, MealDetailOverlay, OnboardingOverlay } from './PhoneOverlays';
import { useSimulator } from './SimulatorContext';
import { CoachScreen } from './screens/CoachScreen';
import { DashboardScreen } from './screens/DashboardScreen';
import { InsightsScreen } from './screens/InsightsScreen';
import { ScanScreen } from './screens/ScanScreen';
import { SettingsScreen } from './screens/SettingsScreen';
import { WhatIfScreen } from './screens/WhatIfScreen';

export function PhoneAppShell() {
  const { activeTab, overlay } = useSimulator();

  const renderContent = () => {
    if (
      overlay === 'settings' ||
      overlay === 'settings-targets' ||
      overlay === 'settings-model' ||
      overlay === 'settings-privacy'
    ) {
      return <SettingsScreen />;
    }
    if (overlay === 'meal-detail') return <MealDetailOverlay />;
    if (overlay === 'live-voice') return <LiveVoiceOverlay />;
    if (overlay === 'onboarding') return <OnboardingOverlay />;

    switch (activeTab) {
      case 'dashboard':
        return <DashboardScreen />;
      case 'insights':
        return <InsightsScreen />;
      case 'scan':
        return <ScanScreen />;
      case 'whatif':
        return <WhatIfScreen />;
      case 'coach':
        return <CoachScreen />;
    }
  };

  const hideBottomBar =
    overlay === 'settings' ||
    overlay === 'settings-targets' ||
    overlay === 'settings-model' ||
    overlay === 'settings-privacy' ||
    overlay === 'live-voice' ||
    overlay === 'onboarding';

  return (
    <PhoneChassis3D>
      <div className="flex min-h-0 flex-1 flex-col overflow-hidden">
        {renderContent()}
        {!hideBottomBar && <PhoneBottomNav />}
      </div>
    </PhoneChassis3D>
  );
}
