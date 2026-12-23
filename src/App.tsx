import React, { useState, useEffect, useCallback } from 'react';
import { Screen, MainTab, DeviceStatus } from './types';
import { initialDeviceState } from './data/mockData';
import { leakxApi } from './utils/leakxApi';
import { AndroidFrame } from './components/common/AndroidFrame';
import { BottomNav } from './components/common/BottomNav';

// Screens
import { WelcomeScreen } from './components/screens/WelcomeScreen';
import { OnboardingScreen } from './components/screens/OnboardingScreen';
import { CreateAccountScreen } from './components/screens/CreateAccountScreen';
import { LoginScreen } from './components/screens/LoginScreen';
import { GoogleSignInModal } from './components/screens/GoogleSignInModal';
import { ForgotPasswordScreen } from './components/screens/ForgotPasswordScreen';
import { VerifyOtpScreen } from './components/screens/VerifyOtpScreen';
import { CreateNewPasswordScreen } from './components/screens/CreateNewPasswordScreen';
import { BiometricLoginScreen } from './components/screens/BiometricLoginScreen';
import { AppPermissionsScreen } from './components/screens/AppPermissionsScreen';
import { DevicePairingFlow } from './components/screens/DevicePairingFlow';
import { DashboardScreen } from './components/screens/DashboardScreen';
import { RemoteControlScreen } from './components/screens/RemoteControlScreen';
import { BluetoothSensorScreen } from './components/screens/BluetoothSensorScreen';
import { CylinderRefillScreen } from './components/screens/CylinderRefillScreen';
import { EmergencyScreen } from './components/screens/EmergencyScreen';
import { NightModeScreen } from './components/screens/NightModeScreen';
import { UsageScreen } from './components/screens/UsageScreen';
import { AnalyticsScreen } from './components/screens/AnalyticsScreen';
import { ReportsScreen } from './components/screens/ReportsScreen';
import { LeakHistoryScreen } from './components/screens/LeakHistoryScreen';
import { SupportScreen } from './components/screens/SupportScreen';
import { NotificationsScreen } from './components/screens/NotificationsScreen';
import { ProfileScreen } from './components/screens/ProfileScreen';
import { SettingsScreen } from './components/screens/SettingsScreen';
import { ManagerDashboardScreen } from './components/screens/ManagerDashboardScreen';
import { SplashScreen } from './components/screens/SplashScreen';

const PROTECTED_SCREENS: Screen[] = [
  'dashboard',
  'remote-control',
  'bluetooth-sensor',
  'cylinder-refill',
  'emergency',
  'night-mode',
  'usage',
  'analytics',
  'reports',
  'leak-history',
  'support',
  'notifications',
  'profile',
  'settings',
  'manager-dashboard',
  'usage-monthly-breakdown',
  'usage-distribution-detail',
  'usage-detailed-report',
  'day-usage-detail',
  'session-detail',
];

export default function App() {
  const [currentScreen, setCurrentScreen] = useState<Screen>('splash');
  const [currentTab, setCurrentTab] = useState<MainTab>('home');
  const [deviceState, setDeviceState] = useState<DeviceStatus>(initialDeviceState);
  const [unreadNotifsCount, setUnreadNotifsCount] = useState<number>(0);
  const [otpPhone, setOtpPhone] = useState('+91 98765 43210');
  const [isGuest, setIsGuest] = useState(false);
  const [accountCreatedSuccess, setAccountCreatedSuccess] = useState(false);
  const [userRole, setUserRole] = useState<'user' | 'manager'>(() =>
    localStorage.getItem('userRole') === 'manager' ? 'manager' : 'user'
  );
  const [registeredUser, setRegisteredUser] = useState<{ name: string; email: string }>({
    name: 'Aadhithya',
    email: 'aadhi@email.com',
  });

  const syncTelemetry = useCallback(async () => {
    try {
      const telemetry = await leakxApi.getTelemetry();
      setDeviceState(telemetry);
    } catch {
      // Retain last known telemetry if backend is unavailable
    }
  }, []);

  const syncNotifications = useCallback(async () => {
    try {
      const res = await leakxApi.getNotifications();
      const count =
        typeof res.unreadCount === 'number'
          ? res.unreadCount
          : res.notifications.filter((n) => !n.isRead).length;
      setUnreadNotifsCount(count);
    } catch {
      // Retain last known count if backend is unavailable
    }
  }, []);

  // Initial telemetry and notification sync on mount
  useEffect(() => {
    syncTelemetry();
    syncNotifications();
  }, [syncTelemetry, syncNotifications]);

  // Sync state to URL hash
  useEffect(() => {
    const newHash = `#${currentScreen}`;
    if (window.location.hash !== newHash) {
      window.history.pushState(null, '', newHash);
    }
  }, [currentScreen]);

  // Synchronize Tab changes with active screen
  useEffect(() => {
    if (currentScreen === 'dashboard') setCurrentTab('home');
    if (
      [
        'usage',
        'usage-monthly-breakdown',
        'usage-distribution-detail',
        'usage-detailed-report',
        'day-usage-detail',
        'session-detail',
      ].includes(currentScreen)
    ) {
      setCurrentTab('usage');
    }
    if (currentScreen === 'analytics') setCurrentTab('analytics');
    if (currentScreen === 'cylinder-refill') setCurrentTab('refill');
    if (currentScreen === 'profile') setCurrentTab('profile');
  }, [currentScreen]);

  // Route protection and auto-redirects
  useEffect(() => {
    const isProtected = PROTECTED_SCREENS.includes(currentScreen);
    const authenticated = localStorage.getItem('isAuthenticated') === 'true';

    if (isProtected && !authenticated && !isGuest) {
      setCurrentScreen('welcome');
    }

    if (currentScreen === 'login' && authenticated) {
      setCurrentScreen('dashboard');
    }
  }, [currentScreen, isGuest]);

  // Watch popstate for browser back/forward buttons
  useEffect(() => {
    const handlePopState = () => {
      const hash = window.location.hash.replace('#', '') as Screen;
      if (hash) {
        const authenticated = localStorage.getItem('isAuthenticated') === 'true';
        const isProtected = PROTECTED_SCREENS.includes(hash);

        if (isProtected && !authenticated && !isGuest) {
          setCurrentScreen('welcome');
        } else if (hash === 'login' && authenticated) {
          setCurrentScreen('dashboard');
        } else {
          setCurrentScreen(hash);
        }
      }
    };

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, [isGuest]);

  const updateDeviceState = (updates: Partial<DeviceStatus>) => {
    setDeviceState((prev) => ({ ...prev, ...updates }));
  };

  const handleLogout = () => {
    localStorage.removeItem('isAuthenticated');
    localStorage.removeItem('userRole');
    setUserRole('user');
    setIsGuest(false);
    setCurrentScreen('welcome');
  };

  // Synchronize Tab changes with active screen
  const handleTabChange = (tab: MainTab) => {
    setCurrentTab(tab);
    switch (tab) {
      case 'home':
        setCurrentScreen('dashboard');
        break;
      case 'usage':
        setCurrentScreen('usage');
        break;
      case 'analytics':
        setCurrentScreen('analytics');
        break;
      case 'refill':
        setCurrentScreen('cylinder-refill');
        break;
      case 'profile':
        setCurrentScreen('profile');
        break;
    }
  };

  const handleNavigate = (screen: Screen) => {
    setCurrentScreen(screen);
  };

  // Every screen except light Onboarding uses the obsidian #08111E frame base so Splash -> Welcome blends seamlessly
  const isDarkScreen = currentScreen === 'splash' || currentScreen === 'welcome' || currentScreen === 'app-permissions';

  // Bottom Navigation visibility
  const showBottomNav = [
    'dashboard',
    'usage',
    'usage-monthly-breakdown',
    'usage-distribution-detail',
    'usage-detailed-report',
    'analytics',
    'cylinder-refill',
    'profile',
  ].includes(currentScreen);

  const handleSplashFinish = () => {
    const authenticated = localStorage.getItem('isAuthenticated') === 'true';
    if (authenticated) {
      setCurrentScreen('dashboard');
    } else {
      setCurrentScreen('welcome');
    }
  };

  return (
    <AndroidFrame
      currentScreen={currentScreen}
      onJumpToScreen={handleNavigate}
      statusTheme={isDarkScreen ? 'dark' : 'light'}
    >
      <div className="flex-1 min-h-0 flex flex-col w-full h-full overflow-hidden relative">
        {/* Screen Routing with subtle enter transition */}
        <div
          key={currentScreen}
          className="flex-1 min-h-0 w-full h-full overflow-hidden relative flex flex-col lx-screen-enter"
        >
          {currentScreen === 'splash' && (
            <SplashScreen onFinish={handleSplashFinish} />
          )}

          {currentScreen === 'welcome' && (
            <WelcomeScreen
              onGetStarted={() => {
                setAccountCreatedSuccess(false);
                setCurrentScreen('onboarding');
              }}
              onSignIn={() => {
                setAccountCreatedSuccess(false);
                setCurrentScreen('login');
              }}
              onGuest={() => {
                setIsGuest(true);
                setUserRole('user');
                setCurrentScreen('dashboard');
              }}
            />
          )}

          {currentScreen === 'onboarding' && (
            <OnboardingScreen
              onComplete={() => setCurrentScreen('create-account')}
              onSkip={() => setCurrentScreen('login')}
              onBack={() => setCurrentScreen('welcome')}
            />
          )}

          {currentScreen === 'create-account' && (
            <CreateAccountScreen
              onAccountCreated={(userData) => {
                const role = userData.role || userData.user?.role || 'user';
                setRegisteredUser({ name: userData.name, email: userData.email });
                setUserRole(role);
                localStorage.setItem('userRole', role);
                setAccountCreatedSuccess(true);
                setCurrentScreen('login');
              }}
              onGoToLogin={() => {
                setAccountCreatedSuccess(false);
                setCurrentScreen('login');
              }}
              onBack={() => setCurrentScreen('onboarding')}
            />
          )}

          {currentScreen === 'login' && (
            <LoginScreen
              onSignInSuccess={(user) => {
                localStorage.setItem('isAuthenticated', 'true');
                if (user) {
                  const role = user.role || 'user';
                  setRegisteredUser({ name: user.name, email: user.email });
                  setUserRole(role);
                  localStorage.setItem('userRole', role);
                }
                setIsGuest(false);
                setAccountCreatedSuccess(false);
                setCurrentScreen('app-permissions');
              }}
              onGoogleSignIn={() => {
                setIsGuest(false);
                setCurrentScreen('google-signin');
              }}
              onBiometricClick={() => {
                setIsGuest(false);
                setCurrentScreen('biometric-login');
              }}
              onForgotPassword={() => setCurrentScreen('forgot-password')}
              onCreateAccount={() => {
                setAccountCreatedSuccess(false);
                setCurrentScreen('create-account');
              }}
              onBack={() => setCurrentScreen('welcome')}
              accountCreatedSuccess={accountCreatedSuccess}
              defaultEmail={registeredUser.email}
            />
          )}

          {currentScreen === 'google-signin' && (
            <GoogleSignInModal
              onSuccess={() => {
                localStorage.setItem('isAuthenticated', 'true');
                setCurrentScreen('app-permissions');
              }}
              onCancel={() => setCurrentScreen('login')}
            />
          )}

          {currentScreen === 'forgot-password' && (
            <ForgotPasswordScreen
              onBack={() => setCurrentScreen('login')}
              onSendOtp={(phone) => {
                setOtpPhone(phone);
                setCurrentScreen('verify-otp');
              }}
              onGoToBiometric={() => setCurrentScreen('biometric-login')}
              onGoToCreatePassword={() => setCurrentScreen('create-new-password')}
            />
          )}

          {currentScreen === 'verify-otp' && (
            <VerifyOtpScreen
              targetPhone={otpPhone}
              onBack={() => setCurrentScreen('forgot-password')}
              onVerifySuccess={() => setCurrentScreen('create-new-password')}
            />
          )}

          {currentScreen === 'create-new-password' && (
            <CreateNewPasswordScreen
              onBack={() => setCurrentScreen('verify-otp')}
              onResetSuccess={() => setCurrentScreen('login')}
            />
          )}

          {currentScreen === 'biometric-login' && (
            <BiometricLoginScreen
              onBack={() => setCurrentScreen('login')}
              onSuccess={() => {
                localStorage.setItem('isAuthenticated', 'true');
                setCurrentScreen('app-permissions');
              }}
              onSkip={() => {
                localStorage.setItem('isAuthenticated', 'true');
                setCurrentScreen('app-permissions');
              }}
            />
          )}

          {currentScreen === 'app-permissions' && (
            <AppPermissionsScreen
              onBack={() => setCurrentScreen('login')}
              onContinue={() => setCurrentScreen('device-scanning')}
            />
          )}

          {(currentScreen === 'device-scanning' ||
            currentScreen === 'device-pairing' ||
            currentScreen === 'wifi-setup' ||
            currentScreen === 'device-paired' ||
            currentScreen === 'account-created') && (
            <DevicePairingFlow
              onComplete={() => {
                syncTelemetry();
                syncNotifications();
                setCurrentScreen('dashboard');
              }}
            />
          )}

          {currentScreen === 'dashboard' && (
            <DashboardScreen
              deviceState={deviceState}
              onUpdateDeviceState={updateDeviceState}
              onRefreshTelemetry={syncTelemetry}
              onNavigate={handleNavigate}
              unreadNotifsCount={unreadNotifsCount}
              isGuest={isGuest}
              userName={registeredUser.name}
              onUpgradeFromGuest={() => {
                setAccountCreatedSuccess(false);
                setCurrentScreen('create-account');
              }}
            />
          )}

          {currentScreen === 'remote-control' && (
            <RemoteControlScreen
              deviceState={deviceState}
              onUpdateDeviceState={(updates) => {
                updateDeviceState(updates);
                syncTelemetry();
                syncNotifications();
              }}
              onBack={() => handleNavigate('dashboard')}
            />
          )}

          {currentScreen === 'bluetooth-sensor' && (
            <BluetoothSensorScreen
              deviceState={deviceState}
              onBack={() => handleNavigate('dashboard')}
              onTelemetryUpdate={(telemetry) => {
                setDeviceState(telemetry);
                syncNotifications();
              }}
            />
          )}

          {currentScreen === 'cylinder-refill' && (
            <CylinderRefillScreen
              deviceState={deviceState}
              onBack={() => handleNavigate('dashboard')}
              onRefillConfirmed={() => {
                syncTelemetry();
                syncNotifications();
              }}
            />
          )}

          {currentScreen === 'emergency' && (
            <EmergencyScreen
              deviceState={deviceState}
              onBack={() => handleNavigate('dashboard')}
              onShutoffValve={() => {
                updateDeviceState({ isValveOpen: false, gasFlowRate: 0.0 });
                syncTelemetry();
                syncNotifications();
              }}
            />
          )}

          {currentScreen === 'night-mode' && (
            <NightModeScreen
              onBack={() => handleNavigate('dashboard')}
              isNightModeEnabled={deviceState.isNightModeEnabled}
              onToggleNightMode={(enabled) => {
                updateDeviceState({ isNightModeEnabled: enabled });
                syncTelemetry();
              }}
              startTime={deviceState.nightModeStart}
              endTime={deviceState.nightModeEnd}
              onUpdateTimes={(start, end) => {
                updateDeviceState({
                  nightModeStart: start,
                  nightModeEnd: end,
                });
                syncTelemetry();
              }}
            />
          )}

          {(currentScreen === 'usage' ||
            currentScreen === 'usage-monthly-breakdown' ||
            currentScreen === 'usage-distribution-detail' ||
            currentScreen === 'usage-detailed-report' ||
            currentScreen === 'day-usage-detail' ||
            currentScreen === 'session-detail') && (
            <UsageScreen
              onNavigate={handleNavigate}
              deviceState={deviceState}
              currentScreen={currentScreen}
            />
          )}

          {currentScreen === 'analytics' && (
            <AnalyticsScreen
              onBack={() => handleNavigate('dashboard')}
              onNavigate={handleNavigate}
            />
          )}

          {currentScreen === 'reports' && (
            <ReportsScreen onBack={() => handleNavigate('dashboard')} />
          )}

          {currentScreen === 'leak-history' && (
            <LeakHistoryScreen onBack={() => handleNavigate('dashboard')} />
          )}

          {currentScreen === 'support' && (
            <SupportScreen onBack={() => handleNavigate('dashboard')} />
          )}

          {currentScreen === 'notifications' && (
            <NotificationsScreen
              onBack={() => {
                syncNotifications();
                handleNavigate('dashboard');
              }}
              onEmergencyClick={() => handleNavigate('emergency')}
              onNavigate={handleNavigate}
            />
          )}

          {currentScreen === 'profile' && (
            <ProfileScreen
              onBack={() => handleNavigate('dashboard')}
              onOpenSettings={() => handleNavigate('settings')}
              onLogout={handleLogout}
              userRole={userRole}
              userEmail={registeredUser.email}
              onOpenManager={() => handleNavigate('manager-dashboard')}
            />
          )}

          {currentScreen === 'settings' && (
            <SettingsScreen
              onBack={() => handleNavigate('profile')}
              onLogout={handleLogout}
              onNavigateProfile={() => handleNavigate('profile')}
              onNavigateSupport={() => handleNavigate('support')}
              onNavigateDevices={() => handleNavigate('device-scanning')}
              userRole={userRole}
              userEmail={registeredUser.email}
              onOpenManager={() => handleNavigate('manager-dashboard')}
            />
          )}

          {currentScreen === 'manager-dashboard' && (
            <ManagerDashboardScreen
              onBack={() => handleNavigate('profile')}
              userRole={userRole}
            />
          )}
        </div>

        {/* Persistent Android Bottom Tab Bar */}
        {showBottomNav && (
          <BottomNav
            currentTab={currentTab}
            onTabChange={handleTabChange}
          />
        )}
      </div>
    </AndroidFrame>
  );
}
