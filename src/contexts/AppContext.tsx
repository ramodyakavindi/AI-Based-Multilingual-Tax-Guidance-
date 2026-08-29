import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';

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

export interface User {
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
  privacyMode: boolean;
  setPrivacyMode: (mode: boolean) => void;
  clearFinancialSession: () => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export function AppProvider({ children }: { children: ReactNode }) {
  const [currentPage, setCurrentPage] = useState<Page>('splash');
  const [dashboardSection, setDashboardSection] = useState<DashboardSection>('overview');
  const [language, setLanguage] = useState<Language>('en');
  const [user, setUser] = useState<User | null>(() => {
    const saved = sessionStorage.getItem('tax_user_session');
    return saved ? JSON.parse(saved) : null;
  });
  const [tinVerified, setTinVerified] = useState<boolean>(() => {
    return sessionStorage.getItem('tax_tin_verified') === 'true';
  });
  const [verifiedTin, setVerifiedTin] = useState<string>(() => {
    return sessionStorage.getItem('tax_verified_tin') || '';
  });
  const [isGuest, setIsGuest] = useState(false);
  const [pendingAction, setPendingAction] = useState<'login' | 'register' | 'guest' | null>(null);
  const [privacyMode, setPrivacyMode] = useState(false);

  useEffect(() => {
    if (user) {
      sessionStorage.setItem('tax_user_session', JSON.stringify(user));
    } else {
      sessionStorage.removeItem('tax_user_session');
    }
  }, [user]);

  useEffect(() => {
    sessionStorage.setItem('tax_tin_verified', String(tinVerified));
    sessionStorage.setItem('tax_verified_tin', verifiedTin);
  }, [tinVerified, verifiedTin]);

  const clearFinancialSession = () => {
    sessionStorage.clear();
    setUser(null);
    setTinVerified(false);
    setVerifiedTin('');
    setIsGuest(false);
    setCurrentPage('welcome');
  };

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
      privacyMode, setPrivacyMode,
      clearFinancialSession,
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
    tinPlaceholder: 'Enter your TIN Number (e.g. 123456789)',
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
    secureSession: '256-bit Encrypted Session',
    privacyNotice: 'Your financial calculations are kept confidential and private.',
    clearSession: 'Clear Session Data',
    sourcesUsed: 'Sources from Inland Revenue Documents',
  },
  si: {
    welcome: 'සාදරයෙන් පිළිගනිමු',
    welcomeDesc: 'කෘත්‍රිම බුද්ධිය (AI & NLP) භාවිතයෙන් ඔබේ ආදායම් බදු පහසුවෙන් තේරුම් ගන්න.',
    login: 'ප්‍රවේශය',
    register: 'ලියාපදිංචිය',
    guestContinue: 'අමුත්තෙකු ලෙස ඉදිරියට යන්න',
    selectLanguage: 'භාෂාව තෝරන්න',
    english: 'English',
    sinhala: 'සිංහල',
    tamil: 'தமிழ்',
    tinTitle: 'ඔබේ බදු හඳුනාගැනීමේ අංකය (TIN) තහවුරු කරන්න',
    tinDesc: 'ඉදිරියට යාමට ඔබේ TIN අංකය ඇතුළු කරන්න.',
    tinPlaceholder: 'TIN අංකය ඇතුළු කරන්න (උදා: 123456789)',
    verify: 'තහවුරු කරන්න',
    noTin: 'TIN අංකයක් නැද්ද?',
    getTin: 'TIN අංකයක් ලබා ගන්න',
    dashboard: 'උපකරණ පුවරුව',
    aiAssistant: 'AI බදු සහායකයා',
    calculator: 'බදු ගණකය',
    taxRelief: 'බදු සහන විශ්ලේෂණය',
    knowledge: 'බදු දැනුම',
    reports: 'වාර්තා',
    notifications: 'දැනුම්දීම්',
    profile: 'පැතිකඩ',
    settings: 'සැකසීම්',
    secureSession: '256-bit සංකේතාත්මක ආරක්ෂාව',
    privacyNotice: 'ඔබේ මූල්‍ය දත්ත සහ බදු ගණනය කිරීම් සම්පූර්ණයෙන්ම රහස්‍ය වේ.',
    clearSession: 'මූල්‍ය දත්ත මකන්න',
    sourcesUsed: 'දේශීය ආදායම් ලේඛන මූලාශ්‍ර',
  },
  ta: {
    welcome: 'வரவேற்கிறோம்',
    welcomeDesc: 'செயற்கை நுண்ணறிவு (AI & NLP) மூலம் உங்கள் வருமான வரியை எளிதாக புரிந்துகொள்ளுங்கள்.',
    login: 'உள்நுழைய',
    register: 'பதிவு செய்க',
    guestContinue: 'விருந்தினராக தொடரவும்',
    selectLanguage: 'மொழியைத் தேர்ந்தெடுக்கவும்',
    english: 'English',
    sinhala: 'සිංහල',
    tamil: 'தமிழ்',
    tinTitle: 'உங்கள் வரி அடையாள எண்ணை (TIN) சரிபார்க்கவும்',
    tinDesc: 'தொடர உங்கள் TIN எண்ணை உள்ளிடவும்.',
    tinPlaceholder: 'TIN எண்ணை உள்ளிடவும் (எ.கா: 123456789)',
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
    secureSession: '256-bit மறைகுறியாக்கப்பட்ட அமர்வு',
    privacyNotice: 'உங்கள் நிதித் தரவுகள் மற்றும் வரி கணக்கீடுகள் ரகசியமாக வைக்கப்படுகின்றன.',
    clearSession: 'அமர்வு தரவை அழிக்கவும்',
    sourcesUsed: 'உள்நாட்டு இறைவரி ஆவண ஆதாரங்கள்',
  },
};
