import React, { useMemo } from 'react';
import {
  ArrowRight,
  Calendar,
  Clock,
  Trophy,
} from 'lucide-react';
import { TestResultRecord } from '../types';
import { todayDateKey } from '../services/academyService';

interface DailyQuizViewProps {
  results: TestResultRecord[];
  onStartDailyQuiz: () => void;
  onViewAllResults: () => void;
}

export const DailyQuizView: React.FC<DailyQuizViewProps> = ({
  results,
  onStartDailyQuiz,
  onViewAllResults,
}) => {
  const dateKey = todayDateKey();

  const todayDailyResults = useMemo(
    () =>
      results
        .filter((r) => r.testType === 'daily_quiz' && r.dateKey === dateKey)
        .sort((a, b) => b.percentage - a.percentage || a.timeTakenSec - b.timeTakenSec),
    [results, dateKey],
  );

  const recentDailyResults = useMemo(
    () =>
      results
        .filter((r) => r.testType === 'daily_quiz')
        .sort((a, b) => b.percentage - a.percentage || a.timeTakenSec - b.timeTakenSec)
        .slice(0, 10),
    [results],
  );

  const displayList = todayDailyResults.length > 0 ? todayDailyResults : recentDailyResults;
  const showingToday = todayDailyResults.length > 0;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
      {/* Daily Challenge Hero Card */}
      <section className="bg-[#041B35] text-white rounded-2xl border border-[#0E3356] p-7 sm:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        <div className="lg:col-span-8 space-y-4">
          <div className="flex flex-wrap items-center gap-3 text-xs font-mono text-[#F4BE3B]">
            <span className="inline-flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5" />
              {dateKey}
            </span>
            <span aria-hidden="true">·</span>
            <span>Free for Every Student</span>
          </div>
          <h1 className="font-display font-bold text-3xl sm:text-4xl leading-tight">
            Today&apos;s MDCAT 2027 Daily Quiz
          </h1>
          <p className="text-sm sm:text-base text-[#CBD8E6] leading-relaxed max-w-2xl">
            Every day generates a balanced 20-MCQ challenge matching the exact PM&amp;DC subject weightage.
            Sign in with Google before attempting so your score publishes automatically on the Daily Student
            Result Board.
          </p>
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 pt-2 font-mono text-xs tabular-nums">
            <div className="bg-white/10 rounded-lg px-3 py-2.5">
              <p className="text-[#A8BDD4] font-sans text-[11px]">Biology</p>
              <p className="text-lg font-bold text-white mt-0.5">09</p>
            </div>
            <div className="bg-white/10 rounded-lg px-3 py-2.5">
              <p className="text-[#A8BDD4] font-sans text-[11px]">Chemistry</p>
              <p className="text-lg font-bold text-white mt-0.5">05</p>
            </div>
            <div className="bg-white/10 rounded-lg px-3 py-2.5">
              <p className="text-[#A8BDD4] font-sans text-[11px]">Physics</p>
              <p className="text-lg font-bold text-white mt-0.5">04</p>
            </div>
            <div className="bg-white/10 rounded-lg px-3 py-2.5">
              <p className="text-[#A8BDD4] font-sans text-[11px]">English</p>
              <p className="text-lg font-bold text-white mt-0.5">01</p>
            </div>
            <div className="bg-white/10 rounded-lg px-3 py-2.5">
              <p className="text-[#A8BDD4] font-sans text-[11px]">Logical</p>
              <p className="text-lg font-bold text-white mt-0.5">01</p>
            </div>
          </div>
        </div>

        <div className="lg:col-span-4 flex flex-col items-stretch gap-3 bg-[#08294D] border border-white/10 rounded-xl p-6">
          <div className="flex items-center justify-between text-sm">
            <span className="text-[#A8BDD4]">Questions</span>
            <span className="font-mono font-bold text-white">20 MCQs</span>
          </div>
          <div className="flex items-center justify-between text-sm">
            <span className="text-[#A8BDD4]">Duration</span>
            <span className="font-mono font-bold text-white inline-flex items-center gap-1">
              <Clock className="w-3.5 h-3.5 text-[#F4BE3B]" />
              20 min
            </span>
          </div>
          <div className="flex items-center justify-between text-sm">
            <span className="text-[#A8BDD4]">Negative Marking</span>
            <span className="font-semibold text-emerald-300">None</span>
          </div>
          <div className="flex items-center justify-between text-sm pb-2 border-b border-white/10">
            <span className="text-[#A8BDD4]">Fee</span>
            <span className="font-bold text-[#F4BE3B]">FREE</span>
          </div>
          <button
            onClick={onStartDailyQuiz}
            className="w-full inline-flex items-center justify-center gap-2 py-3 px-4 rounded-lg bg-[#F4BE3B] hover:bg-[#F8D26E] text-[#041B35] text-sm font-bold transition-colors mt-1"
          >
            Start Today&apos;s Quiz
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </section>

      {/* Today's Leaderboard */}
      <section className="bg-white rounded-2xl border border-[#DBE2EC] overflow-hidden">
        <div className="px-6 py-5 border-b border-[#DBE2EC] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <Trophy className="w-5 h-5 text-[#B87E00]" />
            <div>
              <h2 className="font-display font-bold text-xl text-[#041B35]">
                {showingToday ? `Today's Top Scorers (${dateKey})` : 'Recent Daily Quiz Leaderboard'}
              </h2>
              <p className="text-xs text-[#4B6078]">
                {showingToday
                  ? 'Live scores submitted by signed-in students today.'
                  : 'Be the first student to publish a score for today’s daily quiz.'}
              </p>
            </div>
          </div>
          <button
            onClick={onViewAllResults}
            className="text-xs font-bold text-[#0B4354] hover:text-[#041B35] transition-colors self-start sm:self-auto"
          >
            View Full Result Board →
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-[#F8FAFC] text-xs font-semibold text-[#4B6078] border-b border-[#DBE2EC]">
              <tr>
                <th className="px-6 py-3.5 w-16">Rank</th>
                <th className="px-6 py-3.5">Student</th>
                <th className="px-6 py-3.5">City</th>
                <th className="px-6 py-3.5">Date</th>
                <th className="px-6 py-3.5 text-right">Score</th>
                <th className="px-6 py-3.5 text-right">Percent</th>
                <th className="px-6 py-3.5 text-right">Time</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EEF2F6]">
              {displayList.map((row, idx) => (
                <tr key={row.id} className="hover:bg-[#F8FAFC]">
                  <td className="px-6 py-3.5 font-mono font-bold text-[#041B35] tabular-nums">
                    #{idx + 1}
                  </td>
                  <td className="px-6 py-3.5 font-semibold text-[#0F2035]">{row.studentName}</td>
                  <td className="px-6 py-3.5 text-[#4B6078]">{row.city}</td>
                  <td className="px-6 py-3.5 font-mono text-xs text-[#64748B]">{row.dateKey}</td>
                  <td className="px-6 py-3.5 text-right font-mono font-semibold text-[#041B35] tabular-nums">
                    {row.score}/{row.total}
                  </td>
                  <td className="px-6 py-3.5 text-right font-mono font-bold text-[#0B4354] tabular-nums">
                    {row.percentage}%
                  </td>
                  <td className="px-6 py-3.5 text-right font-mono text-xs text-[#4B6078] tabular-nums">
                    {Math.floor(row.timeTakenSec / 60)}m {String(row.timeTakenSec % 60).padStart(2, '0')}s
                  </td>
                </tr>
              ))}
              {displayList.length === 0 && (
                <tr>
                  <td colSpan={7} className="px-6 py-10 text-center text-sm text-[#4B6078]">
                    No daily quiz results published yet. Attempt today&apos;s quiz to take #1 on the board!
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
};
