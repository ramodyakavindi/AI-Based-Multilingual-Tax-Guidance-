import { useApp } from '../../contexts/AppContext';
import DashboardLayout from './DashboardLayout';
import Overview from './Overview';
import AIAssistant from './AIAssistant';
import TaxCalculator from './TaxCalculator';
import TaxRelief from './TaxRelief';
import KnowledgeBase from './KnowledgeBase';
import Reports from './Reports';
import Notifications from './Notifications';
import Profile from './Profile';
import Settings from './Settings';

export default function Dashboard() {
  const { dashboardSection } = useApp();

  const sections = {
    overview: <Overview />,
    'ai-assistant': <AIAssistant />,
    calculator: <TaxCalculator />,
    'tax-relief': <TaxRelief />,
    knowledge: <KnowledgeBase />,
    reports: <Reports />,
    notifications: <Notifications />,
    profile: <Profile />,
    settings: <Settings />,
  };

  return (
    <DashboardLayout>
      {sections[dashboardSection] ?? <Overview />}
    </DashboardLayout>
  );
}
