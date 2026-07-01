import React, { createContext, useContext, useState, ReactNode } from 'react';

export type Page =
  | 'splash'
  | 'welcome'
  | 'tin-verification'
  | 'tin-guide'
  | 'login'
  | 'register'
  | 'dashboard';

export type DashboardSection =
  | 'overview'
  | 'ai-assistant'
  | 'calculator'
  | 'tax-relief'
  | 'knowledge'
  | 'reports'
  | 'notifications'
  | 'profile'
  | 'settings';

export type Language = 'en' | 'si' | 'ta';

interface User {
  name: string;
  tin: string;
  email: string;
  mobile: string;
  nic: string;
  language: Language;
}

interface AppContextType {
  currentPage: Page;
  setCurrentPage: (page: Page) => void;
  dashboardSection: DashboardSection;
  setDashboardSection: (section: DashboardSection) => void;
  language: Language;
  setLanguage: (lang: Language) => void;
  user: User | null;
  setUser: (user: User | null) => void;
  tinVerified: boolean;
  setTinVerified: (verified: boolean) => void;
  verifiedTin: string;
  setVerifiedTin: (tin: string) => void;
  isGuest: boolean;
  setIsGuest: (guest: boolean) => void;
  pendingAction: 'login' | 'register' | 'guest' | null;
  setPendingAction: (action: 'login' | 'register' | 'guest' | null) => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export function AppProvider({ children }: { children: ReactNode }) {
  const [currentPage, setCurrentPage] = useState<Page>('splash');
  const [dashboardSection, setDashboardSection] = useState<DashboardSection>('overview');
  const [language, setLanguage] = useState<Language>('en');
  const [user, setUser] = useState<User | null>(null);
  const [tinVerified, setTinVerified] = useState(false);
  const [verifiedTin, setVerifiedTin] = useState('');
  const [isGuest, setIsGuest] = useState(false);
  const [pendingAction, setPendingAction] = useState<'login' | 'register' | 'guest' | null>(null);

  return (
    <AppContext.Provider value={{
      currentPage, setCurrentPage,
      dashboardSection, setDashboardSection,
      language, setLanguage,
      user, setUser,
      tinVerified, setTinVerified,
      verifiedTin, setVerifiedTin,
      isGuest, setIsGuest,
      pendingAction, setPendingAction,
    }}>
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
}

export const translations: Record<Language, Record<string, string>> = {
  en: {
    welcome: 'Welcome',
    welcomeDesc: 'Understand your personal income tax easily using Artificial Intelligence.',
    login: 'Login',
    register: 'Register',
    guestContinue: 'Continue as Guest',
    selectLanguage: 'Select Language',
    english: 'English',
    sinhala: 'සිංහල',
    tamil: 'தமிழ்',
    tinTitle: 'Verify Your Taxpayer Identification Number (TIN)',
    tinDesc: 'Please enter your TIN Number to continue.',
    tinPlaceholder: 'Enter your TIN Number',
    verify: 'Verify',
    noTin: "Don't have a TIN Number?",
    getTin: 'Get a TIN Number',
    dashboard: 'Dashboard',
    aiAssistant: 'AI Tax Assistant',
    calculator: 'Tax Calculator',
    taxRelief: 'Tax Relief',
    knowledge: 'Tax Knowledge',
    reports: 'Reports',
    notifications: 'Notifications',
    profile: 'Profile',
    settings: 'Settings',
  },
  si: {
    welcome: 'සාදරයෙන් පිළිගනිමු',
    welcomeDesc: 'කෘත්‍රිම බුද්ධිය භාවිතයෙන් ඔබේ ආදායම් බදු පහසුවෙන් තේරුම් ගන්න.',
    login: 'ප්‍රවේශය',
    register: 'ලියාපදිංචිය',
    guestContinue: 'අමුත්තෙකු ලෙස ඉදිරියට යන්න',
    selectLanguage: 'භාෂාව තෝරන්න',
    english: 'English',
    sinhala: 'සිංහල',
    tamil: 'தமிழ்',
    tinTitle: 'ඔබේ බදු හඳුනාගැනීමේ අංකය (TIN) තහවුරු කරන්න',
    tinDesc: 'ඉදිරියට යාමට TIN අංකය ඇතුළු කරන්න.',
    tinPlaceholder: 'TIN අංකය ඇතුළු කරන්න',
    verify: 'තහවුරු කරන්න',
    noTin: 'TIN අංකයක් නැද්ද?',
    getTin: 'TIN අංකයක් ලබා ගන්න',
    dashboard: 'උපකරණ පුවරුව',
    aiAssistant: 'AI බදු සහායකයා',
    calculator: 'බදු ගණකය',
    taxRelief: 'බදු සහනය',
    knowledge: 'බදු දැනුම',
    reports: 'වාර්තා',
    notifications: 'දැනුම්දීම්',
    profile: 'පැතිකඩ',
    settings: 'සැකසීම්',
  },
  ta: {
    welcome: 'வரவேற்கிறோம்',
    welcomeDesc: 'செயற்கை நுண்ணறிவு மூலம் உங்கள் வருமான வரியை எளிதாக புரிந்துகொள்ளுங்கள்.',
    login: 'உள்நுழைய',
    register: 'பதிவு செய்க',
    guestContinue: 'விருந்தினராக தொடரவும்',
    selectLanguage: 'மொழியைத் தேர்ந்தெடுக்கவும்',
    english: 'English',
    sinhala: 'සිංහල',
    tamil: 'தமிழ்',
    tinTitle: 'உங்கள் வரி அடையாள எண்ணை (TIN) சரிபார்க்கவும்',
    tinDesc: 'தொடர TIN எண்ணை உள்ளிடவும்.',
    tinPlaceholder: 'TIN எண்ணை உள்ளிடவும்',
    verify: 'சரிபார்க்கவும்',
    noTin: 'TIN எண் இல்லையா?',
    getTin: 'TIN எண் பெறவும்',
    dashboard: 'டாஷ்போர்டு',
    aiAssistant: 'AI வரி உதவியாளர்',
    calculator: 'வரி கணிப்பான்',
    taxRelief: 'வரி நிவாரணம்',
    knowledge: 'வரி அறிவு',
    reports: 'அறிக்கைகள்',
    notifications: 'அறிவிப்புகள்',
    profile: 'சுயவிவரம்',
    settings: 'அமைப்புகள்',
  },
};
