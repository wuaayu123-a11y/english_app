import React from 'react';
import { HashRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AppProvider, useApp } from './context/AppContext';
import { TopBar } from './components/TopBar';
import { BottomNav } from './components/BottomNav';
import { WordGrammarDrawer } from './components/WordGrammarDrawer';
import { OnboardingModal } from './components/OnboardingModal';
import { HomePage } from './pages/HomePage';
import { ExplorePage } from './pages/ExplorePage';
import { VaultPage } from './pages/VaultPage';
import { SpeakPage } from './pages/SpeakPage';
import { SocialPage } from './pages/SocialPage';
import { ProfilePage } from './pages/ProfilePage';

const AppContent: React.FC = () => {
  const { needsOnboarding, completeOnboarding } = useApp();

  return (
    <HashRouter>
      <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-100">
        <TopBar />
        <main className="flex-1 max-w-3xl w-full mx-auto px-3.5 pt-4 pb-24">
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/explore" element={<ExplorePage />} />
            <Route path="/vault" element={<VaultPage />} />
            <Route path="/speak" element={<SpeakPage />} />
            <Route path="/social" element={<SocialPage />} />
            <Route path="/profile" element={<ProfilePage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>
        <BottomNav />
        <WordGrammarDrawer />
        {needsOnboarding && <OnboardingModal onComplete={completeOnboarding} />}
      </div>
    </HashRouter>
  );
};

export const App: React.FC = () => {
  return (
    <AppProvider>
      <AppContent />
    </AppProvider>
  );
};

export default App;
