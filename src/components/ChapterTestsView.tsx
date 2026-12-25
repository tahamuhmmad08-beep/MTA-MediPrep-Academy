import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Clock,
  Lock,
  Search,
  Unlock,
} from 'lucide-react';
import {
  CHAPTER_TEST_PRICE_PKR,
  FREE_CHAPTERS_PER_SUBJECT,
  SubjectKey,
  SyllabusUnit,
  TestResultRecord,
} from '../types';
import { SUBJECT_METAS, getSubjectMeta, getUnitsBySubject } from '../data/syllabus';

interface ChapterTestsViewProps {
  selectedSubject: SubjectKey;
  onSelectSubject: (subject: SubjectKey) => void;
  unlockedTestIds: Set<string>;
  myBestScores: Record<string, TestResultRecord>;
  onStartChapterTest: (unit: SyllabusUnit) => void;
  onRequestUnlock: (unit: SyllabusUnit) => void;
  onOpenNotes: (subject: SubjectKey) => void;
}

export const ChapterTestsView: React.FC<ChapterTestsViewProps> = ({
  selectedSubject,
  onSelectSubject,
  unlockedTestIds,
  myBestScores,
  onStartChapterTest,
  onRequestUnlock,
  onOpenNotes,
}) => {
  const [filter, setFilter] = useState<'all' | 'free' | 'paid' | 'unlocked'>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const units = useMemo(() => getUnitsBySubject(selectedSubject), [selectedSubject]);
  const subjectMeta = getSubjectMeta(selectedSubject);

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return units.filter((u) => {
      const unlocked = u.isFree || unlockedTestIds.has(u.id);
      if (filter === 'free' && !u.isFree) return false;
      if (filter === 'paid' && u.isFree) return false;
      if (filter === 'unlocked' && !unlocked) return false;
      if (
        q &&
        !u.title.toLowerCase().includes(q) &&
        !u.subtopics.some((s) => s.toLowerCase().includes(q))
      ) {
        return false;
      }
      return true;
    });
  }, [units, filter, searchQuery, unlockedTestIds]);

  const unlockedCount = units.filter((u) => u.isFree || unlockedTestIds.has(u.id)).length;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 border-b border-[#DBE2EC] pb-6">
        <div className="space-y-2 max-w-2xl">
          <p className="text-xs font-bold uppercase tracking-wider text-[#0B4354]">
            Chapter-Wise Online Practice Tests
          </p>
          <h1 className="font-display font-bold text-3xl sm:text-4xl text-[#041B35] tracking-tight">
            64 PM&amp;DC Chapter Tests
          </h1>
          <p className="text-sm sm:text-base text-[#4B6078] leading-relaxed">
            Every chapter contains <strong className="text-[#041B35]">20 unique MCQs</strong> with full explanations.
            The first <strong className="text-[#041B35]">{FREE_CHAPTERS_PER_SUBJECT} tests in every subject</strong>{' '}
            are free; remaining chapter tests unlock permanently for{' '}
            <strong className="font-mono text-[#041B35]">PKR {CHAPTER_TEST_PRICE_PKR}</strong> each via WhatsApp.
          </p>
        </div>
        <div className="flex items-center gap-6 text-sm shrink-0">
          <div>
            <p className="text-xs text-[#64748B]">Free per Subject</p>
            <p className="font-mono font-bold text-xl text-[#041B35] tabular-nums">
              {FREE_CHAPTERS_PER_SUBJECT}
            </p>
          </div>
          <div className="h-8 w-px bg-[#DBE2EC]" />
          <div>
            <p className="text-xs text-[#64748B]">Paid Test Fee</p>
            <p className="font-mono font-bold text-xl text-[#B87E00] tabular-nums">
              PKR {CHAPTER_TEST_PRICE_PKR}
            </p>
          </div>
          <div className="h-8 w-px bg-[#DBE2EC]" />
          <div>
            <p className="text-xs text-[#64748B]">Open in {subjectMeta.shortName}</p>
            <p className="font-mono font-bold text-xl text-[#0B4354] tabular-nums">
              {unlockedCount}/{units.length}
            </p>
          </div>
        </div>
      </div>

      {/* Subject Tabs */}
      <div className="flex flex-wrap gap-2">
        {SUBJECT_METAS.map((sub) => {
          const active = sub.key === selectedSubject;
          return (
            <button
              key={sub.key}
              onClick={() => {
                onSelectSubject(sub.key);
                setFilter('all');
              }}
              className={`px-4 py-2.5 rounded-lg text-sm font-semibold transition-colors whitespace-nowrap ${
                active
                  ? 'bg-[#041B35] text-white'
                  : 'bg-white border border-[#DBE2EC] text-[#334E68] hover:border-[#0B4354] hover:text-[#041B35]'
              }`}
            >
              {sub.name}
              <span className={`ml-2 font-mono text-xs ${active ? 'text-[#F4BE3B]' : 'text-[#64748B]'}`}>
                {sub.unitCount} tests
              </span>
            </button>
          );
        })}
      </div>

      {/* Filters & Search */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="inline-flex p-1 bg-[#E7ECF3] rounded-lg text-xs font-semibold self-start">
          {(
            [
              { id: 'all', label: 'All Units' },
              { id: 'free', label: 'Free (1–5)' },
              { id: 'paid', label: 'Paid (PKR 50)' },
              { id: 'unlocked', label: 'Open to Me' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              onClick={() => setFilter(tab.id)}
              className={`px-3 py-1.5 rounded-md whitespace-nowrap transition-colors ${
                filter === tab.id ? 'bg-white text-[#041B35] shadow-sm' : 'text-[#4B6078] hover:text-[#041B35]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 text-[#64748B] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Filter by chapter or topic…"
            className="w-full pl-10 pr-4 py-2 rounded-lg bg-white border border-[#DBE2EC] text-sm focus:outline-none focus:ring-2 focus:ring-[#0B4354]"
          />
        </div>
      </div>

      {/* Chapter Test Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {filtered.map((unit) => {
          const isUnlocked = unit.isFree || unlockedTestIds.has(unit.id);
          const best = myBestScores[unit.id];
          return (
            <article
              key={unit.id}
              className="bg-white rounded-2xl border border-[#DBE2EC] p-6 flex flex-col justify-between gap-5 hover:border-[#0B4354] transition-colors"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="font-mono font-semibold text-[#64748B]">
                    {subjectMeta.shortName.toUpperCase()} · Unit {String(unit.unitNumber).padStart(2, '0')}
                  </span>
                  {unit.isFree ? (
                    <span className="font-bold text-emerald-700 inline-flex items-center gap-1">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      FREE
                    </span>
                  ) : isUnlocked ? (
                    <span className="font-bold text-[#0B4354] inline-flex items-center gap-1">
                      <Unlock className="w-3.5 h-3.5" />
                      Unlocked
                    </span>
                  ) : (
                    <span className="font-mono font-bold text-[#B87E00] inline-flex items-center gap-1">
                      <Lock className="w-3.5 h-3.5" />
                      PKR {unit.pricePkr}
                    </span>
                  )}
                </div>

                <h2 className="font-display font-bold text-lg text-[#041B35] leading-snug">
                  {unit.title}
                </h2>

                <p className="text-xs text-[#4B6078] line-clamp-2 leading-relaxed">
                  {unit.subtopics.join(' · ')}
                </p>

                <div className="flex items-center gap-3 text-xs text-[#4B6078] pt-1 font-mono tabular-nums">
                  <span>20 MCQs</span>
                  <span aria-hidden="true">·</span>
                  <span className="inline-flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5" />
                    20 min
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>0 Neg.</span>
                </div>

                {best && (
                  <p className="text-xs font-medium text-[#0B4354] bg-[#F4F6F9] rounded-lg px-3 py-2 font-mono tabular-nums">
                    Best: {best.score}/{best.total} ({best.percentage}%)
                  </p>
                )}
              </div>

              <div className="pt-4 border-t border-[#EEF2F6] flex items-center justify-between gap-3">
                <button
                  onClick={() => onOpenNotes(selectedSubject)}
                  className="text-xs font-semibold text-[#4B6078] hover:text-[#041B35] transition-colors"
                >
                  Read Notes
                </button>
                {isUnlocked ? (
                  <button
                    onClick={() => onStartChapterTest(unit)}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#041B35] hover:bg-[#0B4354] text-white text-xs font-bold transition-colors whitespace-nowrap"
                  >
                    {best ? 'Retake Test' : 'Start Test'}
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                ) : (
                  <button
                    onClick={() => onRequestUnlock(unit)}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#B87E00] hover:bg-[#9C6B00] text-white text-xs font-bold transition-colors whitespace-nowrap"
                  >
                    <Lock className="w-3.5 h-3.5" />
                    Unlock PKR {unit.pricePkr}
                  </button>
                )}
              </div>
            </article>
          );
        })}
      </div>

      {filtered.length === 0 && (
        <div className="bg-white rounded-2xl border border-[#DBE2EC] p-12 text-center text-sm text-[#4B6078]">
          No chapter tests match the selected filter.
        </div>
      )}
    </div>
  );
};
