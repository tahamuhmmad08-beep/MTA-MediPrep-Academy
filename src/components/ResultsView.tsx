import React, { useMemo, useState } from 'react';
import { Award, Search, Trophy } from 'lucide-react';
import { TestResultRecord } from '../types';
import { todayDateKey } from '../services/academyService';

interface ResultsViewProps {
  cloudResults: TestResultRecord[];
  localResults: TestResultRecord[];
  currentUserId: string | null;
  onSignIn: () => void;
}

type ResultTab = 'today' | 'all' | 'daily_quiz' | 'chapter_test' | 'full_mock' | 'mine';

function formatType(t: TestResultRecord['testType']): string {
  if (t === 'daily_quiz') return 'Daily Quiz';
  if (t === 'full_mock') return '180-MCQ Mock';
  return 'Chapter Test';
}

function formatDuration(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${m}m ${String(s).padStart(2, '0')}s`;
}

export const ResultsView: React.FC<ResultsViewProps> = ({
  cloudResults,
  localResults,
  currentUserId,
  onSignIn,
}) => {
  const [tab, setTab] = useState<ResultTab>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const today = todayDateKey();

  const rows = useMemo(() => {
    const base =
      tab === 'mine'
        ? currentUserId
          ? cloudResults.filter((r) => r.userId === currentUserId)
          : localResults
        : cloudResults;

    const filteredByTab = base.filter((r) => {
      if (tab === 'today') return r.dateKey === today;
      if (tab === 'daily_quiz') return r.testType === 'daily_quiz';
      if (tab === 'chapter_test') return r.testType === 'chapter_test';
      if (tab === 'full_mock') return r.testType === 'full_mock';
      return true;
    });

    const q = searchQuery.trim().toLowerCase();
    return filteredByTab
      .filter((r) => {
        if (!q) return true;
        return (
          r.studentName.toLowerCase().includes(q) ||
          r.city.toLowerCase().includes(q) ||
          r.testTitle.toLowerCase().includes(q) ||
          r.subject.toLowerCase().includes(q)
        );
      })
      .sort((a, b) => b.percentage - a.percentage || a.timeTakenSec - b.timeTakenSec);
  }, [tab, cloudResults, localResults, currentUserId, searchQuery, today]);

  const todayCount = cloudResults.filter((r) => r.dateKey === today).length;
  const avgPct =
    rows.length > 0
      ? Number((rows.reduce((s, r) => s + r.percentage, 0) / rows.length).toFixed(1))
      : 0;
  const topScore = rows.length > 0 ? Math.max(...rows.map((r) => r.percentage)) : 0;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 border-b border-[#DBE2EC] pb-6">
        <div className="space-y-2 max-w-2xl">
          <p className="text-xs font-bold uppercase tracking-wider text-[#0B4354]">
            Official Academy Performance Board
          </p>
          <h1 className="font-display font-bold text-3xl sm:text-4xl text-[#041B35] tracking-tight">
            Daily Student Result Board
          </h1>
          <p className="text-sm sm:text-base text-[#4B6078] leading-relaxed">
            Real scores submitted by MDCAT 2027 students on daily quizzes, chapter tests, and 180-MCQ mock exams.
            Only display name and city are shown publicly—student emails and phone numbers stay private.
          </p>
        </div>

        <div className="grid grid-cols-3 gap-6 shrink-0 font-mono tabular-nums">
          <div>
            <p className="text-xs font-sans text-[#64748B]">Today</p>
            <p className="text-2xl font-bold text-[#041B35]">{todayCount}</p>
          </div>
          <div>
            <p className="text-xs font-sans text-[#64748B]">Avg Score</p>
            <p className="text-2xl font-bold text-[#0B4354]">{avgPct}%</p>
          </div>
          <div>
            <p className="text-xs font-sans text-[#64748B]">Highest</p>
            <p className="text-2xl font-bold text-[#B87E00]">{topScore}%</p>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex flex-wrap gap-1 p-1 bg-[#E7ECF3] rounded-lg text-xs font-semibold">
          {(
            [
              { id: 'all', label: 'All Recent' },
              { id: 'today', label: `Today (${today})` },
              { id: 'daily_quiz', label: 'Daily Quiz' },
              { id: 'chapter_test', label: 'Chapter Tests' },
              { id: 'full_mock', label: 'Full Mocks' },
              { id: 'mine', label: 'My Results' },
            ] as const
          ).map((item) => (
            <button
              key={item.id}
              onClick={() => setTab(item.id)}
              className={`px-3 py-1.5 rounded-md whitespace-nowrap transition-colors ${
                tab === item.id
                  ? 'bg-white text-[#041B35] shadow-sm'
                  : 'text-[#4B6078] hover:text-[#041B35]'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        <div className="relative w-full md:w-72">
          <Search className="w-4 h-4 text-[#64748B] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search student, city, or test…"
            className="w-full pl-10 pr-4 py-2 rounded-lg bg-white border border-[#DBE2EC] text-sm focus:outline-none focus:ring-2 focus:ring-[#0B4354]"
          />
        </div>
      </div>

      {!currentUserId && tab === 'mine' && (
        <div className="bg-[#FDF4DC] border border-[#F4BE3B]/60 rounded-xl px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <p className="text-sm text-[#041B35]">
            Showing results saved on this device. Sign in with Google to sync your results permanently and appear
            on the official academy leaderboard.
          </p>
          <button
            onClick={onSignIn}
            className="px-4 py-2 rounded-lg bg-[#041B35] text-white text-xs font-bold whitespace-nowrap self-start sm:self-auto"
          >
            Sign In with Google
          </button>
        </div>
      )}

      {/* Results Table */}
      <div className="bg-white rounded-2xl border border-[#DBE2EC] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-[#F8FAFC] text-xs font-semibold text-[#4B6078] border-b border-[#DBE2EC]">
              <tr>
                <th className="px-5 py-3.5 w-16">Rank</th>
                <th className="px-5 py-3.5">Student</th>
                <th className="px-5 py-3.5">Test</th>
                <th className="px-5 py-3.5">Type</th>
                <th className="px-5 py-3.5">Date</th>
                <th className="px-5 py-3.5 text-right">Score</th>
                <th className="px-5 py-3.5 text-right">Percent</th>
                <th className="px-5 py-3.5 text-right">Time</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EEF2F6]">
              {rows.map((r, idx) => (
                <tr key={r.id} className="hover:bg-[#F8FAFC]">
                  <td className="px-5 py-3.5 font-mono font-bold text-[#041B35] tabular-nums">
                    {idx === 0 ? (
                      <span className="inline-flex items-center gap-1 text-[#B87E00]">
                        <Trophy className="w-3.5 h-3.5" />1
                      </span>
                    ) : (
                      `#${idx + 1}`
                    )}
                  </td>
                  <td className="px-5 py-3.5">
                    <p className="font-semibold text-[#0F2035]">{r.studentName}</p>
                    <p className="text-xs text-[#64748B]">{r.city}</p>
                  </td>
                  <td className="px-5 py-3.5">
                    <p className="font-medium text-[#0F2035]">{r.testTitle}</p>
                    <p className="text-xs text-[#64748B]">{r.subject}</p>
                  </td>
                  <td className="px-5 py-3.5 text-xs font-semibold text-[#0B4354] whitespace-nowrap">
                    {formatType(r.testType)}
                  </td>
                  <td className="px-5 py-3.5 font-mono text-xs text-[#64748B] whitespace-nowrap">
                    {r.dateKey}
                  </td>
                  <td className="px-5 py-3.5 text-right font-mono font-semibold text-[#041B35] tabular-nums whitespace-nowrap">
                    {r.score}/{r.total}
                  </td>
                  <td
                    className={`px-5 py-3.5 text-right font-mono font-bold tabular-nums whitespace-nowrap ${
                      r.percentage >= 55 ? 'text-emerald-700' : 'text-[#B87E00]'
                    }`}
                  >
                    {r.percentage}%
                  </td>
                  <td className="px-5 py-3.5 text-right font-mono text-xs text-[#4B6078] tabular-nums whitespace-nowrap">
                    {formatDuration(r.timeTakenSec)}
                  </td>
                </tr>
              ))}
              {rows.length === 0 && (
                <tr>
                  <td colSpan={8} className="px-6 py-14 text-center space-y-2">
                    <Award className="w-8 h-8 text-[#94A3B8] mx-auto" />
                    <p className="text-sm font-medium text-[#334E68]">No results found for this view yet.</p>
                    <p className="text-xs text-[#64748B]">
                      Complete any quiz, chapter test, or mock test to see live scores here.
                    </p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
