import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Clock,
  Flag,
  Printer,
  RotateCcw,
  XCircle,
  Grid,
} from 'lucide-react';
import {
  ACADEMY_NAME,
  LOGO_URL,
  McqItem,
  OWNER_NAME,
  SubjectKey,
  TestSessionConfig,
  UserProfile,
} from '../types';
import { getSubjectMeta } from '../data/syllabus';
import { submitTestResult, todayDateKey } from '../services/academyService';

interface TestEngineProps {
  session: TestSessionConfig;
  user: { uid: string; email: string | null; displayName: string | null } | null;
  profile: UserProfile | null;
  onExit: () => void;
  onResultSubmitted: () => void;
}

const OPTION_LETTERS = ['A', 'B', 'C', 'D'] as const;

function formatTimer(seconds: number): string {
  const s = Math.max(0, seconds);
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const rem = s % 60;
  if (h > 0) {
    return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(rem).padStart(2, '0')}`;
  }
  return `${String(m).padStart(2, '0')}:${String(rem).padStart(2, '0')}`;
}

export const TestEngine: React.FC<TestEngineProps> = ({
  session,
  user,
  profile,
  onExit,
  onResultSubmitted,
}) => {
  const totalSec = session.durationMinutes * 60;
  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [flagged, setFlagged] = useState<Record<number, boolean>>({});
  const [secondsLeft, setSecondsLeft] = useState(totalSec);
  const [submitted, setSubmitted] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [exitConfirmOpen, setExitConfirmOpen] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [subjectFilter, setSubjectFilter] = useState<SubjectKey | 'all'>('all');
  const [reviewFilter, setReviewFilter] = useState<'all' | 'wrong' | 'skipped' | 'correct'>('all');
  const [syncState, setSyncState] = useState<'idle' | 'saving' | 'saved' | 'local' | 'error'>('idle');
  const [timeTakenSec, setTimeTakenSec] = useState(0);

  const uniqueSubjects = useMemo(() => {
    const set = new Set<SubjectKey>();
    session.questions.forEach((q) => set.add(q.subject));
    return Array.from(set);
  }, [session.questions]);

  useEffect(() => {
    if (submitted) return;
    const id = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          window.clearInterval(id);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [submitted]);

  useEffect(() => {
    if (!submitted && secondsLeft === 0) {
      void finalizeTest();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [secondsLeft, submitted]);

  const currentQuestion: McqItem = session.questions[currentIdx];

  const answeredCount = Object.keys(answers).length;
  const flaggedCount = Object.values(flagged).filter(Boolean).length;

  const subjectBreakdown = useMemo(() => {
    const map: Record<string, { subject: SubjectKey; total: number; correct: number; answered: number }> = {};
    session.questions.forEach((q, idx) => {
      if (!map[q.subject]) {
        map[q.subject] = { subject: q.subject, total: 0, correct: 0, answered: 0 };
      }
      map[q.subject].total += 1;
      if (answers[idx] !== undefined) {
        map[q.subject].answered += 1;
        if (answers[idx] === q.correctIndex) {
          map[q.subject].correct += 1;
        }
      }
    });
    return Object.values(map);
  }, [session.questions, answers]);

  const score = useMemo(
    () =>
      session.questions.reduce(
        (acc, q, idx) => acc + (answers[idx] === q.correctIndex ? 1 : 0),
        0,
      ),
    [session.questions, answers],
  );

  const percentage = Number(((score / Math.max(1, session.questions.length)) * 100).toFixed(1));
  const passedMedical = percentage >= 55;
  const passedDental = percentage >= 50;

  async function finalizeTest() {
    if (submitted) return;
    const elapsed = Math.max(1, totalSec - secondsLeft);
    setTimeTakenSec(elapsed);
    setSubmitted(true);
    setConfirmOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });

    const finalScore = session.questions.reduce(
      (acc, q, idx) => acc + (answers[idx] === q.correctIndex ? 1 : 0),
      0,
    );
    const finalPct = Number(((finalScore / Math.max(1, session.questions.length)) * 100).toFixed(1));

    const localEntry = {
      id: `local_${Date.now()}`,
      userId: user?.uid || 'guest',
      studentName: profile?.displayName || user?.displayName || 'Guest Student',
      city: profile?.city || 'Pakistan',
      testType: session.testType,
      testId: session.testId,
      testTitle: session.title,
      subject: session.subjectLabel,
      score: finalScore,
      total: session.questions.length,
      percentage: finalPct,
      timeTakenSec: elapsed,
      dateKey: todayDateKey(),
      passed: finalPct >= session.passingPercent,
      createdAt: new Date().toISOString(),
    };

    try {
      const existing = JSON.parse(localStorage.getItem('mta_local_results') || '[]');
      localStorage.setItem('mta_local_results', JSON.stringify([localEntry, ...existing].slice(0, 50)));
    } catch {
      // ignore storage errors
    }

    if (user) {
      setSyncState('saving');
      try {
        await submitTestResult({
          userId: user.uid,
          studentName: profile?.displayName || user.displayName || 'Student',
          city: profile?.city || 'Pakistan',
          testType: session.testType,
          testId: session.testId,
          testTitle: session.title,
          subject: session.subjectLabel,
          score: finalScore,
          total: session.questions.length,
          percentage: finalPct,
          timeTakenSec: elapsed,
          dateKey: todayDateKey(),
          passed: finalPct >= session.passingPercent,
        });
        setSyncState('saved');
        onResultSubmitted();
      } catch {
        setSyncState('error');
      }
    } else {
      setSyncState('local');
      onResultSubmitted();
    }
  }

  const jumpToSubject = (sub: SubjectKey | 'all') => {
    setSubjectFilter(sub);
    if (sub === 'all') return;
    const first = session.questions.findIndex((q) => q.subject === sub);
    if (first >= 0) setCurrentIdx(first);
  };

  if (submitted) {
    const wrongCount = session.questions.reduce(
      (acc, q, idx) => acc + (answers[idx] !== undefined && answers[idx] !== q.correctIndex ? 1 : 0),
      0,
    );
    const skippedCount = session.questions.length - answeredCount;

    const filteredReview = session.questions
      .map((q, idx) => ({ q, idx, chosen: answers[idx] }))
      .filter(({ q, chosen }) => {
        if (reviewFilter === 'correct') return chosen === q.correctIndex;
        if (reviewFilter === 'wrong') return chosen !== undefined && chosen !== q.correctIndex;
        if (reviewFilter === 'skipped') return chosen === undefined;
        return true;
      });

    return (
      <div className="min-h-screen bg-[#F4F6F9] py-8 px-4 sm:px-6 lg:px-8">
        <div className="max-w-5xl mx-auto space-y-8">
          {/* Official Scorecard Header */}
          <div className="bg-[#041B35] text-white rounded-2xl p-6 sm:p-8 border border-[#0E3356]">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-white/10">
              <div className="flex items-center gap-3.5">
                <img
                  src={LOGO_URL}
                  alt={ACADEMY_NAME}
                  referrerPolicy="no-referrer"
                  className="w-12 h-12 rounded-full ring-1 ring-[#F4BE3B]/60"
                />
                <div>
                  <p className="text-xs text-[#F4BE3B] font-semibold">
                    {ACADEMY_NAME} · Official Score Report
                  </p>
                  <h1 className="font-display font-bold text-xl sm:text-2xl mt-0.5">{session.title}</h1>
                </div>
              </div>
              <div className="flex items-center gap-2 no-print">
                <button
                  onClick={() => window.print()}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-white/10 hover:bg-white/15 text-xs font-semibold transition-colors"
                >
                  <Printer className="w-4 h-4" />
                  Print Result
                </button>
                <button
                  onClick={onExit}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#F4BE3B] text-[#041B35] text-xs font-bold hover:bg-[#F8D26E] transition-colors"
                >
                  Back to Portal
                </button>
              </div>
            </div>

            <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 pt-6">
              <div>
                <p className="text-xs text-[#A8BDD4]">Total Score</p>
                <p className="font-mono font-semibold text-3xl sm:text-4xl text-white tabular-nums mt-1">
                  {score}/{session.questions.length}
                </p>
              </div>
              <div>
                <p className="text-xs text-[#A8BDD4]">Percentage</p>
                <p className="font-mono font-semibold text-3xl sm:text-4xl text-[#F4BE3B] tabular-nums mt-1">
                  {percentage}%
                </p>
              </div>
              <div>
                <p className="text-xs text-[#A8BDD4]">Time Taken</p>
                <p className="font-mono font-semibold text-2xl sm:text-3xl text-white tabular-nums mt-1">
                  {formatTimer(timeTakenSec)}
                </p>
              </div>
              <div>
                <p className="text-xs text-[#A8BDD4]">PM&amp;DC Eligibility</p>
                <p className="font-display font-bold text-lg text-white mt-1.5">
                  {passedMedical ? 'Medical & Dental Eligible' : passedDental ? 'Dental Eligible (50%+)' : 'Below 50% Cutoff'}
                </p>
              </div>
            </div>

            <div className="mt-6 pt-4 border-t border-white/10 flex flex-wrap items-center justify-between gap-3 text-xs text-[#A8BDD4]">
              <p>
                Correct: <strong className="text-emerald-300 font-mono">{score}</strong>
                <span className="mx-2" aria-hidden="true">·</span>
                Wrong: <strong className="text-red-300 font-mono">{wrongCount}</strong>
                <span className="mx-2" aria-hidden="true">·</span>
                Unanswered: <strong className="text-white font-mono">{skippedCount}</strong>
                <span className="mx-2" aria-hidden="true">·</span>
                Negative Marking: <strong className="text-white">None (PM&amp;DC Rule)</strong>
              </p>
              <p className="text-[#F4BE3B]">
                {syncState === 'saved' && 'Published to Official Daily Student Result Board'}
                {syncState === 'saving' && 'Saving result to Daily Result Board…'}
                {syncState === 'local' && 'Saved locally (Sign in with Google to appear on official leaderboard)'}
                {syncState === 'error' && 'Saved locally on this device'}
              </p>
            </div>
          </div>

          {/* Subject Breakdown */}
          {subjectBreakdown.length > 0 && (
            <div className="bg-white rounded-2xl border border-[#DBE2EC] p-6">
              <h2 className="font-display font-bold text-lg text-[#041B35] mb-4">Subject-Wise Performance</h2>
              <div className="space-y-4">
                {subjectBreakdown.map((item) => {
                  const meta = getSubjectMeta(item.subject);
                  const pct = Math.round((item.correct / Math.max(1, item.total)) * 100);
                  return (
                    <div key={item.subject} className="space-y-1.5">
                      <div className="flex items-center justify-between text-sm">
                        <span className="font-semibold text-[#0F2035]">{meta.name}</span>
                        <span className="font-mono text-xs text-[#4B6078] tabular-nums">
                          {item.correct}/{item.total} correct · {pct}%
                        </span>
                      </div>
                      <div className="h-2.5 bg-[#EEF2F6] rounded-full overflow-hidden">
                        <div
                          className="h-full rounded-full transition-all duration-300"
                          style={{ width: `${pct}%`, backgroundColor: pct >= 55 ? '#0B4354' : '#D62839' }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Answer Key Review */}
          <div className="bg-white rounded-2xl border border-[#DBE2EC] overflow-hidden">
            <div className="px-6 py-4 border-b border-[#DBE2EC] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h2 className="font-display font-bold text-lg text-[#041B35]">Answer Key &amp; Explanations</h2>
                <p className="text-xs text-[#4B6078]">Prepared under {ACADEMY_NAME} · Owner {OWNER_NAME}</p>
              </div>
              <div className="no-print flex items-center gap-1 p-1 bg-[#EEF2F6] rounded-lg text-xs font-semibold">
                {(['all', 'wrong', 'skipped', 'correct'] as const).map((f) => (
                  <button
                    key={f}
                    onClick={() => setReviewFilter(f)}
                    className={`px-3 py-1.5 rounded-md capitalize whitespace-nowrap transition-colors ${
                      reviewFilter === f ? 'bg-white text-[#041B35] shadow-sm' : 'text-[#4B6078]'
                    }`}
                  >
                    {f}
                  </button>
                ))}
              </div>
            </div>

            <div className="divide-y divide-[#E7ECF3]">
              {filteredReview.map(({ q, idx, chosen }) => {
                const isCorrect = chosen === q.correctIndex;
                const isSkipped = chosen === undefined;
                return (
                  <div key={q.id} className="p-6 space-y-3">
                    <div className="flex items-start justify-between gap-4">
                      <p className="text-xs text-[#4B6078] font-medium">
                        Question {idx + 1}
                        <span className="mx-1.5" aria-hidden="true">·</span>
                        {getSubjectMeta(q.subject).name}
                        <span className="mx-1.5" aria-hidden="true">·</span>
                        {q.difficulty}
                      </p>
                      <span
                        className={`inline-flex items-center gap-1 text-xs font-bold whitespace-nowrap ${
                          isCorrect ? 'text-emerald-700' : isSkipped ? 'text-[#64748B]' : 'text-[#C41E30]'
                        }`}
                      >
                        {isCorrect ? (
                          <CheckCircle2 className="w-3.5 h-3.5" />
                        ) : (
                          <XCircle className="w-3.5 h-3.5" />
                        )}
                        {isCorrect ? 'Correct' : isSkipped ? 'Skipped' : 'Incorrect'}
                      </span>
                    </div>
                    <p className="text-sm sm:text-base font-semibold text-[#0F2035] leading-relaxed">
                      {q.question}
                    </p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {q.options.map((opt, optIdx) => {
                        const isAns = optIdx === q.correctIndex;
                        const isUserPick = optIdx === chosen;
                        let cls = 'bg-[#F8FAFC] border-[#E2E8F0] text-[#334155]';
                        if (isAns) cls = 'bg-emerald-50 border-emerald-400 text-emerald-950 font-semibold';
                        else if (isUserPick && !isAns) cls = 'bg-red-50 border-red-300 text-red-900';
                        return (
                          <div
                            key={optIdx}
                            className={`px-3.5 py-2.5 rounded-lg border text-xs sm:text-sm flex items-start gap-2.5 ${cls}`}
                          >
                            <span className="font-mono font-bold shrink-0">{OPTION_LETTERS[optIdx]}.</span>
                            <span>{opt}</span>
                          </div>
                        );
                      })}
                    </div>
                    <p className="text-xs sm:text-sm text-[#334E68] bg-[#F4F6F9] rounded-lg px-4 py-2.5 leading-relaxed">
                      <strong className="text-[#041B35]">Explanation:</strong> {q.explanation}
                    </p>
                  </div>
                );
              })}
              {filteredReview.length === 0 && (
                <div className="p-10 text-center text-sm text-[#4B6078]">
                  No questions match this filter.
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F4F6F9] flex flex-col">
      {/* Exam Header Bar */}
      <header className="sticky top-0 z-30 bg-[#041B35] text-white border-b border-[#0E3356]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
            <button
              onClick={() => (answeredCount > 0 ? setExitConfirmOpen(true) : onExit())}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white text-xs font-semibold transition-colors shrink-0"
              aria-label="Go back"
            >
              <ArrowLeft className="w-4 h-4" />
              <span className="hidden sm:inline">Back</span>
            </button>
            <img
              src={LOGO_URL}
              alt={ACADEMY_NAME}
              referrerPolicy="no-referrer"
              className="w-8 h-8 rounded-full ring-1 ring-[#F4BE3B]/60 shrink-0 hidden sm:block"
            />
            <div className="min-w-0">
              <h1 className="font-display font-bold text-sm sm:text-base truncate">{session.title}</h1>
              <p className="text-[11px] text-[#A8BDD4] truncate">
                {answeredCount}/{session.questions.length} answered
                <span className="mx-1.5" aria-hidden="true">·</span>
                No negative marking
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <div
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-mono text-sm font-semibold tabular-nums ${
                secondsLeft < 300 ? 'bg-[#D62839] text-white' : 'bg-[#0B4354] text-[#F4BE3B]'
              }`}
            >
              <Clock className="w-4 h-4" />
              {formatTimer(secondsLeft)}
            </div>
            <button
              onClick={() => setPaletteOpen((v) => !v)}
              className="lg:hidden p-2 rounded-lg bg-white/10 hover:bg-white/15"
              aria-label="Toggle question palette"
            >
              <Grid className="w-4 h-4" />
            </button>
            <button
              onClick={() => setConfirmOpen(true)}
              className="px-4 py-2 rounded-lg bg-[#F4BE3B] text-[#041B35] text-xs font-bold hover:bg-[#F8D26E] transition-colors whitespace-nowrap"
            >
              Submit Test
            </button>
          </div>
        </div>

        {/* Subject Quick-Jump Strip for multi-subject tests */}
        {uniqueSubjects.length > 1 && (
          <div className="bg-[#08294D] border-t border-white/10 px-4 sm:px-6 lg:px-8 py-2 overflow-x-auto">
            <div className="max-w-7xl mx-auto flex items-center gap-2">
              <span className="text-[11px] text-[#A8BDD4] whitespace-nowrap mr-1">Jump to:</span>
              {uniqueSubjects.map((sub) => {
                const meta = getSubjectMeta(sub);
                const isActive = currentQuestion.subject === sub;
                return (
                  <button
                    key={sub}
                    onClick={() => jumpToSubject(sub)}
                    className={`px-3 py-1 rounded text-xs font-semibold whitespace-nowrap transition-colors ${
                      isActive
                        ? 'bg-[#F4BE3B] text-[#041B35]'
                        : 'bg-white/10 text-[#CBD8E6] hover:bg-white/20'
                    }`}
                  >
                    {meta.name}
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </header>

      {/* Main CBT Split Workspace */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Question Card */}
        <section className="lg:col-span-8 bg-white rounded-2xl border border-[#DBE2EC] overflow-hidden">
          <div className="px-6 py-4 bg-[#F8FAFC] border-b border-[#DBE2EC] flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-xs text-[#4B6078] font-medium">
              <span className="font-mono font-semibold text-[#041B35]">
                Q{currentIdx + 1} / {session.questions.length}
              </span>
              <span aria-hidden="true">·</span>
              <span>{getSubjectMeta(currentQuestion.subject).name}</span>
              <span aria-hidden="true">·</span>
              <span>{currentQuestion.difficulty}</span>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() =>
                  setFlagged((prev) => ({ ...prev, [currentIdx]: !prev[currentIdx] }))
                }
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors ${
                  flagged[currentIdx]
                    ? 'bg-[#FDF4DC] border-[#F4BE3B] text-[#8A5F00]'
                    : 'bg-white border-[#CBD5E1] text-[#4B6078] hover:text-[#041B35]'
                }`}
              >
                <Flag className="w-3.5 h-3.5" />
                {flagged[currentIdx] ? 'Flagged' : 'Mark for Review'}
              </button>
              {answers[currentIdx] !== undefined && (
                <button
                  onClick={() =>
                    setAnswers((prev) => {
                      const next = { ...prev };
                      delete next[currentIdx];
                      return next;
                    })
                  }
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold text-[#4B6078] hover:text-[#C41E30] transition-colors"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  Clear
                </button>
              )}
            </div>
          </div>

          <div className="p-6 sm:p-8 space-y-6">
            <h2 className="font-display font-semibold text-lg sm:text-xl text-[#0F2035] leading-relaxed">
              {currentQuestion.question}
            </h2>

            <div className="space-y-3">
              {currentQuestion.options.map((option, optIdx) => {
                const selected = answers[currentIdx] === optIdx;
                return (
                  <button
                    key={optIdx}
                    onClick={() =>
                      setAnswers((prev) => ({ ...prev, [currentIdx]: optIdx }))
                    }
                    className={`w-full text-left px-4 py-4 rounded-xl border transition-all flex items-start gap-3.5 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0B4354] ${
                      selected
                        ? 'bg-[#041B35] border-[#041B35] text-white'
                        : 'bg-white border-[#CBD5E1] text-[#0F2035] hover:border-[#0B4354] hover:bg-[#F8FAFC]'
                    }`}
                  >
                    <span
                      className={`w-7 h-7 rounded-md font-mono font-bold text-xs flex items-center justify-center shrink-0 ${
                        selected
                          ? 'bg-[#F4BE3B] text-[#041B35]'
                          : 'bg-[#EEF2F6] text-[#041B35]'
                      }`}
                    >
                      {OPTION_LETTERS[optIdx]}
                    </span>
                    <span className="text-sm sm:text-base leading-relaxed pt-0.5">{option}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="px-6 py-4 bg-[#F8FAFC] border-t border-[#DBE2EC] flex items-center justify-between gap-4">
            <button
              onClick={() => setCurrentIdx((i) => Math.max(0, i - 1))}
              disabled={currentIdx === 0}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg border border-[#CBD5E1] bg-white text-sm font-semibold text-[#0F2035] hover:bg-[#EEF2F6] disabled:opacity-40 transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              Previous
            </button>
            {currentIdx < session.questions.length - 1 ? (
              <button
                onClick={() => setCurrentIdx((i) => Math.min(session.questions.length - 1, i + 1))}
                className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-lg bg-[#041B35] text-white text-sm font-semibold hover:bg-[#0B4354] transition-colors"
              >
                Save &amp; Next
                <ArrowRight className="w-4 h-4" />
              </button>
            ) : (
              <button
                onClick={() => setConfirmOpen(true)}
                className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-lg bg-[#B87E00] text-white text-sm font-bold hover:bg-[#9C6B00] transition-colors"
              >
                Finish &amp; Submit
              </button>
            )}
          </div>
        </section>

        {/* Question Palette Sidebar */}
        <aside
          className={`lg:col-span-4 bg-white rounded-2xl border border-[#DBE2EC] p-5 space-y-4 ${
            paletteOpen ? 'block' : 'hidden lg:block'
          }`}
        >
          <div className="flex items-center justify-between">
            <h3 className="font-display font-bold text-sm text-[#041B35]">Question Navigator</h3>
            <span className="font-mono text-xs text-[#4B6078] tabular-nums">
              {answeredCount}/{session.questions.length} done
            </span>
          </div>

          <div className="flex flex-wrap gap-3 text-[11px] text-[#4B6078] pb-3 border-b border-[#E7ECF3]">
            <span><strong className="text-[#0B4354]">Navy:</strong> Answered ({answeredCount})</span>
            <span><strong className="text-[#B87E00]">Gold:</strong> Flagged ({flaggedCount})</span>
            <span><strong className="text-[#64748B]">Gray:</strong> Left ({session.questions.length - answeredCount})</span>
          </div>

          <div className="grid grid-cols-6 sm:grid-cols-8 lg:grid-cols-6 gap-1.5 max-h-[380px] overflow-y-auto pr-1">
            {session.questions.map((q, idx) => {
              if (subjectFilter !== 'all' && q.subject !== subjectFilter) return null;
              const isCurrent = idx === currentIdx;
              const isFlag = Boolean(flagged[idx]);
              const isAns = answers[idx] !== undefined;
              let btnCls = 'bg-[#EEF2F6] text-[#334E68] hover:bg-[#DDE5EF]';
              if (isFlag) btnCls = 'bg-[#F4BE3B] text-[#041B35]';
              else if (isAns) btnCls = 'bg-[#0B4354] text-white';
              return (
                <button
                  key={q.id}
                  onClick={() => {
                    setCurrentIdx(idx);
                    setPaletteOpen(false);
                  }}
                  className={`h-9 rounded-md font-mono text-xs font-semibold tabular-nums transition-transform ${btnCls} ${
                    isCurrent ? 'ring-2 ring-offset-1 ring-[#041B35]' : ''
                  }`}
                >
                  {idx + 1}
                </button>
              );
            })}
          </div>

          <div className="pt-3 border-t border-[#E7ECF3] flex items-center justify-between gap-2">
            <button
              onClick={onExit}
              className="text-xs font-semibold text-[#4B6078] hover:text-[#C41E30] transition-colors"
            >
              Exit Exam
            </button>
            <button
              onClick={() => setConfirmOpen(true)}
              className="px-4 py-2 rounded-lg bg-[#041B35] text-white text-xs font-bold hover:bg-[#0B4354] transition-colors"
            >
              Submit Paper
            </button>
          </div>
        </aside>
      </main>

      {/* In-app Submit Confirmation Modal */}
      {confirmOpen && (
        <div className="fixed inset-0 z-50 bg-[#041B35]/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-[#DBE2EC] max-w-md w-full p-6 space-y-4 shadow-xl">
            <h2 className="font-display font-bold text-xl text-[#041B35]">Submit your test?</h2>
            <p className="text-sm text-[#4B6078] leading-relaxed">
              You have answered <strong className="font-mono text-[#041B35]">{answeredCount}</strong> out of{' '}
              <strong className="font-mono text-[#041B35]">{session.questions.length}</strong> questions. There is
              zero negative marking under PM&amp;DC rules.
            </p>
            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                onClick={() => setConfirmOpen(false)}
                className="px-4 py-2 rounded-lg border border-[#CBD5E1] text-sm font-semibold text-[#334E68] hover:bg-[#F4F6F9]"
              >
                Keep Solving
              </button>
              <button
                onClick={() => void finalizeTest()}
                className="px-5 py-2 rounded-lg bg-[#041B35] text-white text-sm font-bold hover:bg-[#0B4354]"
              >
                Confirm &amp; View Result
              </button>
            </div>
          </div>
        </div>
      )}
      {/* In-app Exit/Back Confirmation Modal */}
      {exitConfirmOpen && (
        <div className="fixed inset-0 z-50 bg-[#041B35]/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-[#DBE2EC] max-w-md w-full p-6 space-y-4 shadow-xl">
            <h2 className="font-display font-bold text-xl text-[#041B35]">Leave this test?</h2>
            <p className="text-sm text-[#4B6078] leading-relaxed">
              You have answered <strong className="font-mono text-[#041B35]">{answeredCount}</strong> questions.
              Going back now will end this attempt without saving your score.
            </p>
            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                onClick={() => setExitConfirmOpen(false)}
                className="px-4 py-2 rounded-lg border border-[#CBD5E1] text-sm font-semibold text-[#334E68] hover:bg-[#F4F6F9]"
              >
                Continue Test
              </button>
              <button
                onClick={onExit}
                className="px-5 py-2 rounded-lg bg-[#D62839] text-white text-sm font-bold hover:bg-[#B91C2C]"
              >
                Yes, Go Back
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
