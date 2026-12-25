/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut, User } from 'firebase/auth';
import { CheckCircle2, AlertCircle, X, ArrowLeft, Home } from 'lucide-react';
import { auth, googleProvider } from './firebase';
import {
  AnnouncementRecord,
  AppView,
  DEFAULT_SITE_SETTINGS,
  MockTestMeta,
  OWNER_EMAIL,
  SiteSettings,
  SubjectKey,
  SyllabusUnit,
  TestResultRecord,
  TestSessionConfig,
  UserProfile,
} from './types';
import {
  ensureUserProfile,
  fetchAnnouncements,
  fetchRecentResults,
  fetchSiteSettings,
  fetchUserEntitlements,
  todayDateKey,
} from './services/academyService';
import { buildDailyQuizQuestions, buildFullMockQuestions, getUnitMcqs } from './data/mcqs';
import { getSubjectMeta, MOCK_TESTS, SYLLABUS_UNITS } from './data/syllabus';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { HomeView } from './components/HomeView';
import { NotesView } from './components/NotesView';
import { ChapterTestsView } from './components/ChapterTestsView';
import { MockTestsView } from './components/MockTestsView';
import { DailyQuizView } from './components/DailyQuizView';
import { ResultsView } from './components/ResultsView';
import { OwnerPanel } from './components/OwnerPanel';
import { AboutView } from './components/AboutView';
import { TestEngine } from './components/TestEngine';
import { UnlockModal, UnlockTarget } from './components/UnlockModal';
import { ProfileModal } from './components/ProfileModal';

interface ToastState {
  message: string;
  kind: 'success' | 'error';
}

function readLocalResults(): TestResultRecord[] {
  try {
    const raw = localStorage.getItem('mta_local_results');
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as TestResultRecord[]) : [];
  } catch {
    return [];
  }
}

const VIEW_LABELS: Record<AppView, string> = {
  home: 'Home',
  notes: 'Notes',
  chapters: 'Chapter Tests',
  mocks: 'Mock Tests',
  daily: 'Daily Quiz',
  results: 'Results',
  owner: 'Admin Panel',
  about: 'About Academy',
};

export default function App() {
  const [activeView, setActiveView] = useState<AppView>('home');
  const [viewHistory, setViewHistory] = useState<AppView[]>(['home']);
  const [notesSubject, setNotesSubject] = useState<SubjectKey>('biology');
  const [testsSubject, setTestsSubject] = useState<SubjectKey>('biology');
  const [siteSettings, setSiteSettings] = useState<SiteSettings>(DEFAULT_SITE_SETTINGS);

  const [authUser, setAuthUser] = useState<User | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [profile, setProfile] = useState<UserProfile | null>(null);

  const [cloudResults, setCloudResults] = useState<TestResultRecord[]>([]);
  const [localResults, setLocalResults] = useState<TestResultRecord[]>(() => readLocalResults());
  const [announcements, setAnnouncements] = useState<AnnouncementRecord[]>([]);
  const [unlockedTestIds, setUnlockedTestIds] = useState<Set<string>>(new Set());

  const [activeSession, setActiveSession] = useState<TestSessionConfig | null>(null);
  const [unlockTarget, setUnlockTarget] = useState<UnlockTarget | null>(null);
  const [profileOpen, setProfileOpen] = useState(false);
  const [toast, setToast] = useState<ToastState | null>(null);

  const showToast = useCallback((message: string, kind: 'success' | 'error' = 'success') => {
    setToast({ message, kind });
    window.setTimeout(() => {
      setToast((prev) => (prev?.message === message ? null : prev));
    }, 3600);
  }, []);

  const isAdmin = Boolean(
    authUser &&
      authUser.email &&
      authUser.email.toLowerCase() === OWNER_EMAIL.toLowerCase() &&
      authUser.emailVerified,
  );

  const refreshPublicData = useCallback(async () => {
    setLocalResults(readLocalResults());
    try {
      const [res, anns, settings] = await Promise.all([
        fetchRecentResults(80),
        fetchAnnouncements(),
        fetchSiteSettings(),
      ]);
      setCloudResults(res);
      setAnnouncements(anns);
      setSiteSettings(settings);
    } catch {
      // Keep UI functional even if offline or rules still deploying
    }
  }, []);

  useEffect(() => {
    if (siteSettings.academyName) {
      document.title = `${siteSettings.academyName} | MDCAT 2027 Prep & Mock Tests`;
    }
  }, [siteSettings.academyName]);

  const refreshEntitlements = useCallback(async (uid: string) => {
    try {
      const list = await fetchUserEntitlements(uid);
      setUnlockedTestIds(new Set(list.map((item) => item.testId)));
    } catch {
      // Ignore quietly for initial load
    }
  }, []);

  useEffect(() => {
    void refreshPublicData();
  }, [refreshPublicData]);

  const navigateTo = useCallback(
    (nextView: AppView) => {
      if (activeView === nextView) {
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return;
      }
      setActiveView(nextView);
      setViewHistory((prev) => [...prev.slice(-20), nextView]);
      try {
        window.history.pushState({ view: nextView }, '');
      } catch {
        // ignore history errors in restricted frames
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [activeView],
  );

  const goBack = useCallback(() => {
    if (activeSession) {
      setActiveSession(null);
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    if (viewHistory.length <= 1) {
      setActiveView('home');
      setViewHistory(['home']);
    } else {
      const next = viewHistory.slice(0, -1);
      setViewHistory(next);
      setActiveView(next[next.length - 1] || 'home');
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [activeSession, viewHistory]);

  useEffect(() => {
    const handlePopState = () => {
      if (activeSession) {
        setActiveSession(null);
        return;
      }
      if (viewHistory.length <= 1) {
        setActiveView('home');
        setViewHistory(['home']);
      } else {
        const next = viewHistory.slice(0, -1);
        setViewHistory(next);
        setActiveView(next[next.length - 1] || 'home');
      }
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, [activeSession, viewHistory]);

  const previousView: AppView =
    viewHistory.length > 1 ? viewHistory[viewHistory.length - 2] : 'home';

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setAuthUser(user);
      if (user) {
        try {
          const prof = await ensureUserProfile(
            user.uid,
            user.email || '',
            user.displayName || 'Student',
          );
          setProfile(prof);
        } catch {
          setProfile({
            uid: user.uid,
            email: user.email || '',
            displayName: user.displayName || 'Student',
            city: 'Pakistan',
            targetCollege: 'MBBS / BDS 2027',
            whatsappNumber: '',
          });
        }
        await refreshEntitlements(user.uid);
      } else {
        setProfile(null);
        setUnlockedTestIds(new Set());
      }
      setAuthLoading(false);
    });
    return () => unsubscribe();
  }, [refreshEntitlements]);

  const handleSignIn = useCallback(async () => {
    try {
      await signInWithPopup(auth, googleProvider);
      showToast('Signed in successfully!', 'success');
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Sign-in cancelled.';
      if (!msg.includes('popup-closed-by-user')) {
        showToast('Could not complete Google sign-in. Please try again.', 'error');
      }
    }
  }, [showToast]);

  const handleSignOut = useCallback(async () => {
    try {
      await signOut(auth);
      if (activeView === 'owner') navigateTo('home');
      showToast('Signed out.', 'success');
    } catch {
      showToast('Error signing out.', 'error');
    }
  }, [activeView, navigateTo, showToast]);

  const effectiveUnlockedIds = useMemo(() => {
    if (!isAdmin) return unlockedTestIds;
    const all = new Set(unlockedTestIds);
    SYLLABUS_UNITS.forEach((u) => all.add(u.id));
    MOCK_TESTS.forEach((m) => all.add(m.id));
    return all;
  }, [isAdmin, unlockedTestIds]);

  const myBestScores = useMemo(() => {
    const source = authUser
      ? cloudResults.filter((r) => r.userId === authUser.uid)
      : localResults;
    const map: Record<string, TestResultRecord> = {};
    for (const r of source) {
      if (!map[r.testId] || r.percentage > map[r.testId].percentage) {
        map[r.testId] = r;
      }
    }
    return map;
  }, [authUser, cloudResults, localResults]);

  const startDailyQuiz = useCallback(() => {
    const dateKey = todayDateKey();
    const questions = buildDailyQuizQuestions(dateKey);
    setActiveSession({
      testId: `daily-${dateKey}`,
      testType: 'daily_quiz',
      title: `Daily Quiz — ${dateKey}`,
      subtitle: 'Balanced 20-MCQ PM&DC Daily Practice',
      subjectLabel: 'Mixed PM&DC',
      durationMinutes: 20,
      questions,
      passingPercent: 55,
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const startChapterTest = useCallback(
    (unit: SyllabusUnit) => {
      if (!unit.isFree && !isAdmin && !unlockedTestIds.has(unit.id)) {
        setUnlockTarget({
          testId: unit.id,
          testTitle: `${getSubjectMeta(unit.subject).name} Unit ${unit.unitNumber}: ${unit.title}`,
          testType: 'chapter_test',
          pricePkr: unit.pricePkr,
        });
        return;
      }
      const questions = getUnitMcqs(unit.id);
      setActiveSession({
        testId: unit.id,
        testType: 'chapter_test',
        title: `${getSubjectMeta(unit.subject).name} Unit ${unit.unitNumber}: ${unit.title}`,
        subtitle: '20-MCQ PM&DC Chapter Assessment',
        subjectLabel: getSubjectMeta(unit.subject).name,
        durationMinutes: 20,
        questions,
        passingPercent: 55,
      });
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [isAdmin, unlockedTestIds],
  );

  const startMockTest = useCallback(
    (mock: MockTestMeta) => {
      if (!mock.isFree && !isAdmin && !unlockedTestIds.has(mock.id)) {
        setUnlockTarget({
          testId: mock.id,
          testTitle: `${mock.title} — ${mock.subtitle}`,
          testType: 'full_mock',
          pricePkr: mock.pricePkr,
        });
        return;
      }
      const questions = buildFullMockQuestions(mock.id);
      setActiveSession({
        testId: mock.id,
        testType: 'full_mock',
        title: mock.title,
        subtitle: mock.subtitle,
        subjectLabel: 'Full 180-MCQ Mock',
        durationMinutes: mock.durationMinutes,
        questions,
        passingPercent: 55,
      });
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [isAdmin, unlockedTestIds],
  );

  const handleRequestUnitUnlock = useCallback((unit: SyllabusUnit) => {
    setUnlockTarget({
      testId: unit.id,
      testTitle: `${getSubjectMeta(unit.subject).name} Unit ${unit.unitNumber}: ${unit.title}`,
      testType: 'chapter_test',
      pricePkr: unit.pricePkr,
    });
  }, []);

  const handleRequestMockUnlock = useCallback((mock: MockTestMeta) => {
    setUnlockTarget({
      testId: mock.id,
      testTitle: `${mock.title} — ${mock.subtitle}`,
      testType: 'full_mock',
      pricePkr: mock.pricePkr,
    });
  }, []);

  const handleUnlocked = useCallback(
    (testId: string, testTitle: string) => {
      setUnlockedTestIds((prev) => {
        const next = new Set(prev);
        next.add(testId);
        return next;
      });
      showToast(`Unlocked "${testTitle}"!`, 'success');
    },
    [showToast],
  );

  // Full-screen CBT Exam Mode when a test is active
  if (activeSession) {
    return (
      <ErrorBoundary>
        <TestEngine
          session={activeSession}
          user={authUser}
          profile={profile}
          onExit={() => setActiveSession(null)}
          onResultSubmitted={() => {
            void refreshPublicData();
          }}
        />
      </ErrorBoundary>
    );
  }

  return (
    <ErrorBoundary>
      <div className="min-h-screen flex flex-col bg-[#F4F6F9] text-[#0F2035]">
        <Navbar
          activeView={activeView}
          onNavigate={navigateTo}
          user={authUser}
          isAdmin={isAdmin}
          onSignIn={() => void handleSignIn()}
          onSignOut={() => void handleSignOut()}
          onOpenProfile={() => setProfileOpen(true)}
          authLoading={authLoading}
          academyName={siteSettings.academyName}
        />

        {siteSettings.bannerText.trim() && (
          <div className="no-print bg-[#F4BE3B] text-[#041B35] text-xs sm:text-sm font-semibold px-4 py-2 text-center border-b border-[#D8A11A]">
            {siteSettings.bannerText}
          </div>
        )}

        {activeView !== 'home' && (
          <div className="no-print bg-white border-b border-[#DBE2EC]">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-12 flex items-center justify-between gap-4">
              <button
                onClick={goBack}
                className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs sm:text-sm font-semibold text-[#041B35] bg-[#EEF2F6] hover:bg-[#041B35] hover:text-white transition-colors"
              >
                <ArrowLeft className="w-4 h-4" />
                Back to {VIEW_LABELS[previousView]}
              </button>

              <div className="flex items-center gap-3 text-xs text-[#64748B]">
                <span className="hidden sm:inline font-medium text-[#0F2035]">
                  {VIEW_LABELS[activeView]}
                </span>
                {previousView !== 'home' && (
                  <button
                    onClick={() => navigateTo('home')}
                    className="inline-flex items-center gap-1 font-semibold text-[#0B4354] hover:text-[#041B35] transition-colors"
                  >
                    <Home className="w-3.5 h-3.5" />
                    Home
                  </button>
                )}
              </div>
            </div>
          </div>
        )}

        <main className="flex-1">
          {activeView === 'home' && (
            <HomeView
              onNavigate={navigateTo}
              onSelectSubjectForNotes={(sub) => {
                setNotesSubject(sub);
                navigateTo('notes');
              }}
              onSelectSubjectForTests={(sub) => {
                setTestsSubject(sub);
                navigateTo('chapters');
              }}
              results={cloudResults}
              announcements={announcements}
              onStartDailyQuiz={startDailyQuiz}
              siteSettings={siteSettings}
            />
          )}

          {activeView === 'notes' && (
            <NotesView
              selectedSubject={notesSubject}
              onSelectSubject={setNotesSubject}
              unlockedTestIds={effectiveUnlockedIds}
              onStartChapterTest={startChapterTest}
              onRequestUnlock={handleRequestUnitUnlock}
            />
          )}

          {activeView === 'chapters' && (
            <ChapterTestsView
              selectedSubject={testsSubject}
              onSelectSubject={setTestsSubject}
              unlockedTestIds={effectiveUnlockedIds}
              myBestScores={myBestScores}
              onStartChapterTest={startChapterTest}
              onRequestUnlock={handleRequestUnitUnlock}
              onOpenNotes={(sub) => {
                setNotesSubject(sub);
                navigateTo('notes');
              }}
            />
          )}

          {activeView === 'mocks' && (
            <MockTestsView
              unlockedTestIds={effectiveUnlockedIds}
              myBestScores={myBestScores}
              onStartMock={startMockTest}
              onRequestUnlock={handleRequestMockUnlock}
            />
          )}

          {activeView === 'daily' && (
            <DailyQuizView
              results={cloudResults}
              onStartDailyQuiz={startDailyQuiz}
              onViewAllResults={() => navigateTo('results')}
            />
          )}

          {activeView === 'results' && (
            <ResultsView
              cloudResults={cloudResults}
              localResults={localResults}
              currentUserId={authUser?.uid || null}
              onSignIn={() => void handleSignIn()}
            />
          )}

          {activeView === 'owner' && (
            <OwnerPanel
              adminUid={authUser?.uid || ''}
              isAdmin={isAdmin}
              results={cloudResults}
              announcements={announcements}
              siteSettings={siteSettings}
              onSiteSettingsSaved={setSiteSettings}
              onRefreshPublicData={refreshPublicData}
              onToast={showToast}
            />
          )}

          {activeView === 'about' && <AboutView />}
        </main>

        <Footer onNavigate={navigateTo} siteSettings={siteSettings} />

        <UnlockModal
          target={unlockTarget}
          onClose={() => setUnlockTarget(null)}
          user={authUser}
          profile={profile}
          onSignIn={() => void handleSignIn()}
          onUnlocked={handleUnlocked}
          siteSettings={siteSettings}
        />

        <ProfileModal
          open={profileOpen}
          onClose={() => setProfileOpen(false)}
          profile={profile}
          onSaved={(updated) => {
            setProfile(updated);
            showToast('Profile saved.', 'success');
          }}
        />

        {/* In-app Toast Notifications (no window.alert) */}
        {toast && (
          <div className="fixed bottom-5 right-5 z-50 max-w-sm bg-[#041B35] text-white border border-[#0E3356] rounded-xl px-4 py-3 shadow-xl flex items-center gap-3 text-sm">
            {toast.kind === 'success' ? (
              <CheckCircle2 className="w-4 h-4 text-[#F4BE3B] shrink-0" />
            ) : (
              <AlertCircle className="w-4 h-4 text-[#EF4444] shrink-0" />
            )}
            <span className="flex-1 leading-snug">{toast.message}</span>
            <button
              onClick={() => setToast(null)}
              className="text-[#A8BDD4] hover:text-white shrink-0"
              aria-label="Dismiss notification"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>
    </ErrorBoundary>
  );
}
