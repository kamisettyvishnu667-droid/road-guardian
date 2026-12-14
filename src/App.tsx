import { useEffect, useMemo, useState } from 'react';
import { MOCK_ALERTS, MOCK_BLACK_SPOTS, MOCK_CAMERAS, MOCK_ROADS } from './data/mockData';
import { AlertStatus, AuthUser, NavTab, RoadAlert } from './types/roadGuardian';
import { Layout } from './components/Layout';
import { LoginPage } from './components/LoginPage';
import { WalkthroughModal } from './components/WalkthroughModal';
import { HelpModal } from './components/HelpModal';
import { HomePage } from './pages/HomePage';
import { RoadsPage } from './pages/RoadsPage';
import { RoadDetailPage } from './pages/RoadDetailPage';
import { AlertsPage } from './pages/AlertsPage';
import { BlackSpotsPage } from './pages/BlackSpotsPage';
import { ReportsPage } from './pages/ReportsPage';
import { SettingsPage } from './pages/SettingsPage';

const WALKTHROUGH_KEY = 'road_guardian_walkthrough_seen_v1';
const THEME_KEY = 'road_guardian_theme_v1';
const AUTH_KEY = 'road_guardian_user_v1';

export function App() {
  const [user, setUser] = useState<AuthUser | null>(() => {
    try {
      const saved = localStorage.getItem(AUTH_KEY);
      return saved ? (JSON.parse(saved) as AuthUser) : null;
    } catch {
      return null;
    }
  });

  const [darkMode, setDarkMode] = useState<boolean>(() => {
    try {
      return localStorage.getItem(THEME_KEY) === 'dark';
    } catch {
      return false;
    }
  });

  const [currentTab, setCurrentTab] = useState<NavTab>('home');
  const [selectedRoadId, setSelectedRoadId] = useState<string | null>(null);
  const [advancedMode, setAdvancedMode] = useState(false);
  const [helpOpen, setHelpOpen] = useState(false);
  const [alerts, setAlerts] = useState<RoadAlert[]>(MOCK_ALERTS);
  const [walkthroughOpen, setWalkthroughOpen] = useState<boolean>(() => {
    try {
      return localStorage.getItem(WALKTHROUGH_KEY) !== 'true';
    } catch {
      return true;
    }
  });

  useEffect(() => {
    document.documentElement.classList.toggle('dark', darkMode);
    try {
      localStorage.setItem(THEME_KEY, darkMode ? 'dark' : 'light');
    } catch {
      // Ignore storage errors
    }
  }, [darkMode]);

  const handleLogin = (loggedInUser: AuthUser) => {
    setUser(loggedInUser);
    setCurrentTab('home');
    setSelectedRoadId(null);
    try {
      localStorage.setItem(AUTH_KEY, JSON.stringify(loggedInUser));
    } catch {
      // Ignore storage errors
    }
  };

  const handleLogout = () => {
    setUser(null);
    setSelectedRoadId(null);
    try {
      localStorage.removeItem(AUTH_KEY);
    } catch {
      // Ignore storage errors
    }
  };

  const handleCloseWalkthrough = () => {
    setWalkthroughOpen(false);
    try {
      localStorage.setItem(WALKTHROUGH_KEY, 'true');
    } catch {
      // Ignore storage errors
    }
  };

  const roadsWithLiveAlertCount = useMemo(
    () =>
      MOCK_ROADS.map((road) => ({
        ...road,
        alertsOpen: alerts.filter((a) => a.roadId === road.id && a.status === 'open').length,
      })),
    [alerts]
  );

  const totalOpenAlerts = useMemo(() => alerts.filter((a) => a.status === 'open').length, [alerts]);
  const selectedRoad = useMemo(() => roadsWithLiveAlertCount.find((r) => r.id === selectedRoadId) ?? null, [roadsWithLiveAlertCount, selectedRoadId]);

  const handleSelectTab = (tab: NavTab) => {
    setCurrentTab(tab);
    setSelectedRoadId(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectRoad = (roadId: string) => {
    setSelectedRoadId(roadId);
    setCurrentTab('roads');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleUpdateAlertStatus = (alertId: string, status: AlertStatus) =>
    setAlerts((prev) => prev.map((a) => (a.id === alertId ? { ...a, status } : a)));

  if (!user) {
    return <LoginPage onLogin={handleLogin} darkMode={darkMode} onToggleDarkMode={() => setDarkMode((d) => !d)} />;
  }

  return (
    <Layout
      user={user}
      onLogout={handleLogout}
      currentTab={currentTab}
      onSelectTab={handleSelectTab}
      openAlertsCount={totalOpenAlerts}
      advancedMode={advancedMode}
      onToggleAdvanced={() => setAdvancedMode((p) => !p)}
      darkMode={darkMode}
      onToggleDarkMode={() => setDarkMode((d) => !d)}
      onOpenHelp={() => setHelpOpen(true)}
    >
      {selectedRoad ? (
        <RoadDetailPage
          road={selectedRoad}
          userRole={user.role}
          advancedMode={advancedMode}
          darkMode={darkMode}
          onBack={() => setSelectedRoadId(null)}
          onGoToAlerts={() => handleSelectTab('alerts')}
        />
      ) : (
        <>
          {currentTab === 'home' && <HomePage roads={roadsWithLiveAlertCount} onSelectRoad={handleSelectRoad} onGoToAlerts={() => handleSelectTab('alerts')} />}
          {currentTab === 'roads' && <RoadsPage roads={roadsWithLiveAlertCount} onSelectRoad={handleSelectRoad} />}
          {currentTab === 'alerts' && <AlertsPage alerts={alerts} userRole={user.role} onUpdateAlertStatus={handleUpdateAlertStatus} onSelectRoad={handleSelectRoad} />}
          {currentTab === 'black_spots' && <BlackSpotsPage blackSpots={MOCK_BLACK_SPOTS} advancedMode={advancedMode} darkMode={darkMode} />}
          {currentTab === 'reports' && <ReportsPage roads={roadsWithLiveAlertCount} darkMode={darkMode} />}
          {currentTab === 'settings' && (
            <SettingsPage
              user={user}
              onLogout={handleLogout}
              cameras={MOCK_CAMERAS}
              advancedMode={advancedMode}
              darkMode={darkMode}
              onToggleDarkMode={() => setDarkMode((d) => !d)}
              onReplayWalkthrough={() => setWalkthroughOpen(true)}
            />
          )}
        </>
      )}

      <WalkthroughModal isOpen={walkthroughOpen} onClose={handleCloseWalkthrough} />
      <HelpModal isOpen={helpOpen} onClose={() => setHelpOpen(false)} currentTab={currentTab} isRoadDetail={Boolean(selectedRoad)} onReplayWalkthrough={() => setWalkthroughOpen(true)} />
    </Layout>
  );
}

export default App;
