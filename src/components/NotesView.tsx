import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Lightbulb,
  Lock,
  Printer,
  Search,
  FlaskConical,
  ListChecks,
} from 'lucide-react';
import { SubjectKey, SyllabusUnit } from '../types';
import { SUBJECT_METAS, getSubjectMeta, getUnitsBySubject } from '../data/syllabus';

interface NotesViewProps {
  selectedSubject: SubjectKey;
  onSelectSubject: (subject: SubjectKey) => void;
  unlockedTestIds: Set<string>;
  onStartChapterTest: (unit: SyllabusUnit) => void;
  onRequestUnlock: (unit: SyllabusUnit) => void;
}

export const NotesView: React.FC<NotesViewProps> = ({
  selectedSubject,
  onSelectSubject,
  unlockedTestIds,
  onStartChapterTest,
  onRequestUnlock,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const units = useMemo(() => getUnitsBySubject(selectedSubject), [selectedSubject]);
  const [activeUnitId, setActiveUnitId] = useState<string>(units[0]?.id || '');

  const filteredUnits = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return units;
    return units.filter(
      (u) =>
        u.title.toLowerCase().includes(q) ||
        u.subtopics.some((s) => s.toLowerCase().includes(q)) ||
        u.highYieldNotes.some((n) => n.toLowerCase().includes(q)),
    );
  }, [units, searchQuery]);

  const activeUnit =
    filteredUnits.find((u) => u.id === activeUnitId) ||
    units.find((u) => u.id === activeUnitId) ||
    filteredUnits[0] ||
    units[0];

  const subjectMeta = getSubjectMeta(selectedSubject);

  const handleSubjectSwitch = (sub: SubjectKey) => {
    onSelectSubject(sub);
    const nextUnits = getUnitsBySubject(sub);
    if (nextUnits[0]) setActiveUnitId(nextUnits[0].id);
    setSearchQuery('');
  };

  const isUnitUnlocked = (u: SyllabusUnit) => u.isFree || unlockedTestIds.has(u.id);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Page Header */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 border-b border-[#DBE2EC] pb-6">
        <div className="space-y-2 max-w-2xl">
          <p className="text-xs font-bold uppercase tracking-wider text-[#0B4354]">
            PM&amp;DC Uniform Curriculum Study Notes
          </p>
          <h1 className="font-display font-bold text-3xl sm:text-4xl text-[#041B35] tracking-tight">
            Syllabus Notes &amp; High-Yield Guides
          </h1>
          <p className="text-sm sm:text-base text-[#4B6078] leading-relaxed">
            Every chapter note set is written directly against the official PM&amp;DC learning outcomes—free to read
            for all MDCAT 2027 students, with formulas, exam tips, and print support.
          </p>
        </div>
        <button
          onClick={() => window.print()}
          className="no-print inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-[#CBD5E1] bg-white hover:bg-[#F8FAFC] text-sm font-semibold text-[#041B35] self-start lg:self-auto transition-colors"
        >
          <Printer className="w-4 h-4" />
          Print Current Notes
        </button>
      </div>

      {/* Subject Tabs */}
      <div className="no-print flex flex-wrap gap-2">
        {SUBJECT_METAS.map((sub) => {
          const active = sub.key === selectedSubject;
          return (
            <button
              key={sub.key}
              onClick={() => handleSubjectSwitch(sub.key)}
              className={`px-4 py-2.5 rounded-lg text-sm font-semibold transition-colors whitespace-nowrap ${
                active
                  ? 'bg-[#041B35] text-white'
                  : 'bg-white border border-[#DBE2EC] text-[#334E68] hover:border-[#0B4354] hover:text-[#041B35]'
              }`}
            >
              {sub.name}
              <span className={`ml-2 font-mono text-xs ${active ? 'text-[#F4BE3B]' : 'text-[#64748B]'}`}>
                {sub.unitCount} units · {sub.weightagePercent}%
              </span>
            </button>
          );
        })}
      </div>

      {/* Main Split Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Chapter List Sidebar */}
        <aside className="no-print lg:col-span-4 space-y-4">
          <div className="relative">
            <Search className="w-4 h-4 text-[#64748B] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={`Search ${subjectMeta.name} chapters…`}
              className="w-full pl-10 pr-4 py-2.5 rounded-lg bg-white border border-[#DBE2EC] text-sm text-[#0F2035] focus:outline-none focus:ring-2 focus:ring-[#0B4354]"
            />
          </div>

          <div className="bg-white rounded-2xl border border-[#DBE2EC] divide-y divide-[#EEF2F6] max-h-[680px] overflow-y-auto">
            {filteredUnits.map((unit) => {
              const selected = activeUnit?.id === unit.id;
              const unlocked = isUnitUnlocked(unit);
              return (
                <button
                  key={unit.id}
                  onClick={() => setActiveUnitId(unit.id)}
                  className={`w-full text-left px-4 py-3.5 transition-colors flex items-start justify-between gap-3 ${
                    selected ? 'bg-[#041B35] text-white' : 'hover:bg-[#F8FAFC] text-[#0F2035]'
                  }`}
                >
                  <div className="min-w-0">
                    <p
                      className={`text-[11px] font-mono font-semibold ${
                        selected ? 'text-[#F4BE3B]' : 'text-[#64748B]'
                      }`}
                    >
                      Unit {String(unit.unitNumber).padStart(2, '0')}
                    </p>
                    <p className="text-sm font-semibold leading-snug mt-0.5 truncate">{unit.title}</p>
                    <p
                      className={`text-xs mt-1 truncate ${
                        selected ? 'text-[#CBD8E6]' : 'text-[#4B6078]'
                      }`}
                    >
                      Notes Free · Test {unlocked ? 'Open' : `PKR ${unit.pricePkr}`}
                    </p>
                  </div>
                  <span className="shrink-0 mt-1">
                    {unlocked ? (
                      <CheckCircle2
                        className={`w-4 h-4 ${selected ? 'text-[#F4BE3B]' : 'text-emerald-600'}`}
                      />
                    ) : (
                      <Lock className={`w-4 h-4 ${selected ? 'text-[#CBD8E6]' : 'text-[#94A3B8]'}`} />
                    )}
                  </span>
                </button>
              );
            })}
            {filteredUnits.length === 0 && (
              <div className="p-6 text-center text-sm text-[#4B6078]">
                No chapters matched "{searchQuery}".
              </div>
            )}
          </div>
        </aside>

        {/* Active Chapter Reading Pane */}
        <article className="lg:col-span-8 bg-white rounded-2xl border border-[#DBE2EC] overflow-hidden">
          {activeUnit ? (
            <>
              <div className="bg-[#041B35] text-white px-6 sm:px-8 py-6 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <p className="text-xs font-mono font-semibold text-[#F4BE3B]">
                    {subjectMeta.name} · Unit {String(activeUnit.unitNumber).padStart(2, '0')} of{' '}
                    {subjectMeta.unitCount}
                  </p>
                  <span className="text-xs font-semibold text-[#CBD8E6]">
                    {activeUnit.isFree ? 'Free Chapter Notes & Test' : 'Free Notes · Test PKR 50'}
                  </span>
                </div>
                <h2 className="font-display font-bold text-2xl sm:text-3xl leading-tight">
                  {activeUnit.title}
                </h2>
                <p className="text-xs sm:text-sm text-[#A8BDD4]">
                  Topics: {activeUnit.subtopics.join(' · ')}
                </p>
              </div>

              <div className="p-6 sm:p-8 space-y-8">
                {/* Official PM&DC Learning Outcomes */}
                <section className="space-y-3">
                  <div className="flex items-center gap-2 text-[#041B35]">
                    <ListChecks className="w-5 h-5 text-[#0B4354]" />
                    <h3 className="font-display font-bold text-lg">Official PM&amp;DC Learning Outcomes</h3>
                  </div>
                  <ul className="space-y-2 text-sm text-[#334E68] leading-relaxed">
                    {activeUnit.learningOutcomes.map((lo, idx) => (
                      <li key={idx} className="flex items-start gap-2.5">
                        <span className="font-mono text-xs font-bold text-[#0B4354] mt-1 shrink-0">
                          {String(idx + 1).padStart(2, '0')}
                        </span>
                        <span>{lo}</span>
                      </li>
                    ))}
                  </ul>
                </section>

                {/* High-Yield Revision Notes */}
                <section className="space-y-3 pt-6 border-t border-[#E7ECF3]">
                  <div className="flex items-center gap-2 text-[#041B35]">
                    <BookOpen className="w-5 h-5 text-[#0B4354]" />
                    <h3 className="font-display font-bold text-lg">High-Yield Revision Notes</h3>
                  </div>
                  <div className="space-y-3">
                    {activeUnit.highYieldNotes.map((note, idx) => (
                      <p
                        key={idx}
                        className="text-sm sm:text-[15px] text-[#0F2035] leading-relaxed bg-[#F8FAFC] border border-[#E7ECF3] rounded-xl px-4 py-3.5"
                      >
                        {note}
                      </p>
                    ))}
                  </div>
                </section>

                {/* Key Formulas / Rapid Facts */}
                <section className="space-y-3 pt-6 border-t border-[#E7ECF3]">
                  <div className="flex items-center gap-2 text-[#041B35]">
                    <FlaskConical className="w-5 h-5 text-[#B87E00]" />
                    <h3 className="font-display font-bold text-lg">Key Formulas &amp; Rapid Facts</h3>
                  </div>
                  <div className="space-y-2">
                    {activeUnit.keyFormulasOrFacts.map((fact, idx) => (
                      <div
                        key={idx}
                        className="font-mono text-xs sm:text-sm text-[#041B35] bg-[#FDF4DC]/70 border border-[#F4BE3B]/40 rounded-lg px-4 py-3"
                      >
                        {fact}
                      </div>
                    ))}
                  </div>
                </section>

                {/* Exam Tip */}
                <section className="bg-[#0B4354] text-white rounded-xl p-5 flex items-start gap-3.5">
                  <Lightbulb className="w-5 h-5 text-[#F4BE3B] shrink-0 mt-0.5" />
                  <div className="space-y-1">
                    <h3 className="font-display font-bold text-sm text-[#F4BE3B]">MDCAT Examiner Tip</h3>
                    <p className="text-sm text-[#E2EDF5] leading-relaxed">{activeUnit.examTips}</p>
                  </div>
                </section>

                {/* Chapter Test CTA */}
                <div className="no-print pt-4 border-t border-[#E7ECF3] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <p className="font-display font-bold text-base text-[#041B35]">
                      Ready to test Unit {activeUnit.unitNumber}?
                    </p>
                    <p className="text-xs text-[#4B6078] mt-0.5">
                      20 syllabus-mapped MCQs · 20 minutes · Instant explanations &amp; scorecard
                    </p>
                  </div>
                  {isUnitUnlocked(activeUnit) ? (
                    <button
                      onClick={() => onStartChapterTest(activeUnit)}
                      className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-lg bg-[#041B35] hover:bg-[#0B4354] text-white text-sm font-bold transition-colors whitespace-nowrap"
                    >
                      Start 20-MCQ Test
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  ) : (
                    <button
                      onClick={() => onRequestUnlock(activeUnit)}
                      className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-lg bg-[#B87E00] hover:bg-[#9C6B00] text-white text-sm font-bold transition-colors whitespace-nowrap"
                    >
                      <Lock className="w-4 h-4" />
                      Unlock Test — PKR {activeUnit.pricePkr}
                    </button>
                  )}
                </div>
              </div>
            </>
          ) : (
            <div className="p-10 text-center text-sm text-[#4B6078]">
              Select a chapter from the left list to read its official PM&amp;DC notes.
            </div>
          )}
        </article>
      </div>
    </div>
  );
};
