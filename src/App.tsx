import { AppProvider, useApp } from './contexts/AppContext';
import SplashScreen from './components/SplashScreen';
import WelcomeScreen from './components/WelcomeScreen';
import TINVerification from './components/TINVerification';
import TINGuide from './components/TINGuide';
import Registration from './components/Registration';
import Login from './components/Login';
import Dashboard from './components/dashboard/Dashboard';

function AppRoutes() {
  const { currentPage } = useApp();

  switch (currentPage) {
    case 'splash': return <SplashScreen />;
    case 'welcome': return <WelcomeScreen />;
    case 'tin-verification': return <TINVerification />;
    case 'tin-guide': return <TINGuide />;
    case 'register': return <Registration />;
    case 'login': return <Login />;
    case 'dashboard': return <Dashboard />;
    default: return <SplashScreen />;
  }
}

export default function App() {
  return (
    <AppProvider>
      <AppRoutes />
    </AppProvider>
  );
}
