import React, { useState } from 'react';
import {
  ArrowRight,
  Award,
  BookOpen,
  ChevronDown,
  ClipboardCheck,
  ExternalLink,
  MessageCircle,
  Trophy,
  Megaphone,
} from 'lucide-react';
import {
  ACADEMY_NAME,
  AnnouncementRecord,
  AppView,
  CHAPTER_TEST_PRICE_PKR,
  FREE_CHAPTERS_PER_SUBJECT,
  FREE_FULL_MOCKS,
  FULL_MOCK_PRICE_PKR,
  LOGO_URL,
  OWNER_NAME,
  SiteSettings,
  SubjectKey,
  TestResultRecord,
  WHATSAPP_CHANNEL_URL,
} from '../types';
import { SUBJECT_METAS } from '../data/syllabus';
import { getTotalBankCount } from '../data/mcqs';

interface HomeViewProps {
  onNavigate: (view: AppView) => void;
  onSelectSubjectForNotes: (subject: SubjectKey) => void;
  onSelectSubjectForTests: (subject: SubjectKey) => void;
  results: TestResultRecord[];
  announcements: AnnouncementRecord[];
  onStartDailyQuiz: () => void;
  siteSettings?: SiteSettings;
}

const FAQS = [
  {
    q: 'Who founded and owns MTA MediPrep Academy?',
    a: `MTA MediPrep Academy is founded, directed, and owned by ${OWNER_NAME}. All test keys, study notes, announcements, and student unlocks are managed directly under his supervision.`,
  },
  {
    q: 'Does this website strictly follow the official PM&DC MDCAT syllabus?',
    a: 'Yes. Every single Biology (16 units), Chemistry (20 units), Physics (16 units), English (3 competencies / 6 modules), and Logical Reasoning (6 themes) note set and chapter test is mapped directly to the official PM&DC Uniform Curriculum PDF.',
  },
  {
    q: 'How many tests are free, and what do paid tests cost?',
    a: `The first ${FREE_CHAPTERS_PER_SUBJECT} chapter-wise tests (20 MCQs each) in every subject are 100% free. Additional chapter tests are PKR ${CHAPTER_TEST_PRICE_PKR} each. Out of 10 full-length 180-MCQ mock exams, the first ${FREE_FULL_MOCKS} are completely free and mocks 3–10 are PKR ${FULL_MOCK_PRICE_PKR} each.`,
  },
  {
    q: 'How do students purchase and unlock paid tests?',
    a: 'Click any locked test and contact Muhammad Taha Ansari through the official WhatsApp Channel. After payment verification, he either unlocks the test directly on your signed-in account or sends you a single-use unlock code.',
  },
  {
    q: 'Is there negative marking in the mock tests?',
    a: 'No. In strict compliance with the official PM&DC exam structure, all mock tests consist of 180 MCQs, 180 minutes duration, zero negative marking, 55% minimum pass mark for MBBS, and 50% for BDS.',
  },
];

export const HomeView: React.FC<HomeViewProps> = ({
  onNavigate,
  onSelectSubjectForNotes,
  onSelectSubjectForTests,
  results,
  announcements,
  onStartDailyQuiz,
  siteSettings,
}) => {
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const totalMcqs = getTotalBankCount();
  const topDaily = results.slice(0, 5);
  const academyName = siteSettings?.academyName || ACADEMY_NAME;
  const ownerName = siteSettings?.ownerName || OWNER_NAME;
  const whatsappUrl = siteSettings?.whatsappUrl || WHATSAPP_CHANNEL_URL;
  const heroTagline =
    siteSettings?.heroTagline || 'MDCAT 2027 Preparation · Official PM&DC Curriculum · Pakistan';
  const heroHeadline =
    siteSettings?.heroHeadline || `Master Every PM&DC Chapter at ${academyName}`;
  const heroDescription = siteSettings?.heroDescription || '';
  const emblemSubtitle =
    siteSettings?.emblemSubtitle ||
    'Your structured pathway to MBBS & BDS admission — built for focused Pakistani pre-medical students.';
  const founderQuote =
    siteSettings?.founderQuote ||
    'Our goal is simple: deliver clean, exam-accurate MDCAT 2027 preparation without distractions. Start with our free resources, join the official WhatsApp channel for daily motivation and test announcements, and reach out directly whenever you want to unlock premium tests.';

  return (
    <div className="space-y-20">
      {/* HERO SECTION */}
      <section className="relative bg-[#041B35] text-white overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-20 grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
          {/* Left Hero Copy */}
          <div className="lg:col-span-7 flex flex-col justify-center space-y-6">
            <div className="flex flex-wrap items-center gap-3 text-xs font-medium text-[#F4BE3B]">
              <span>{heroTagline}</span>
            </div>

            <h1 className="font-display font-extrabold text-4xl sm:text-5xl lg:text-[54px] leading-[1.08] tracking-tight text-white">
              {heroHeadline}
            </h1>

            <p className="text-base sm:text-lg text-[#CBD8E6] leading-relaxed max-w-2xl">
              {heroDescription || (
                <>
                  Complete chapter-wise notes, <strong className="text-white">{totalMcqs.toLocaleString()}+ verified MCQs</strong>,
                  64 structured chapter tests, 10 full-length 180-MCQ mock exams, live daily quizzes, and a real daily
                  student result board — personally directed by <strong className="text-white">{ownerName}</strong>.
                </>
              )}
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button
                onClick={() => onNavigate('mocks')}
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-[#F4BE3B] text-[#041B35] text-sm font-bold hover:bg-[#F8D26E] transition-colors whitespace-nowrap"
              >
                Start Free 180-MCQ Mock
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                onClick={() => onNavigate('chapters')}
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-white/10 text-white text-sm font-semibold hover:bg-white/15 border border-white/15 transition-colors whitespace-nowrap"
              >
                Explore 25 Free Chapter Tests
              </button>
            </div>

            <div className="pt-2 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-[#A8BDD4]">
              <span>Owner: <strong className="text-white">{ownerName}</strong></span>
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-[#5EE09F] hover:text-white font-semibold transition-colors"
              >
                <MessageCircle className="w-3.5 h-3.5" />
                Official WhatsApp Channel
                <ExternalLink className="w-3 h-3" />
              </a>
            </div>
          </div>

          {/* Right Official Academy Poster Card */}
          <div className="lg:col-span-5 relative rounded-2xl overflow-hidden border border-[#F4BE3B]/40 min-h-[360px] flex flex-col justify-end">
            <img
              src="/src/assets/images/hero_medical_campus_1798175512046.jpg"
              alt="Pakistani medical college library study hall"
              referrerPolicy="no-referrer"
              className="absolute inset-0 w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#031326] via-[#041B35]/60 to-[#041B35]/20" />
            <div className="relative z-10 p-6 sm:p-7 space-y-4">
              <img
                src={LOGO_URL}
                alt="MTA MediPrep Academy Official Emblem"
                referrerPolicy="no-referrer"
                className="w-24 h-24 rounded-full object-cover ring-2 ring-[#F4BE3B] shadow-lg"
              />
              <div>
                <p className="text-xs font-semibold text-[#F4BE3B]">Official Academy Emblem</p>
                <h2 className="font-display font-bold text-2xl text-white mt-0.5">{academyName}</h2>
                <p className="text-sm text-[#D7E3F0] mt-1 leading-relaxed">{emblemSubtitle}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Full-Width PM&DC Blueprint Strip */}
        <div className="bg-[#0B4354] border-t border-white/10">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 grid grid-cols-2 lg:grid-cols-4 gap-6">
            <div>
              <p className="font-mono text-2xl sm:text-3xl font-bold text-[#F4BE3B] tabular-nums">180 MCQs</p>
              <p className="text-xs text-[#D7E3F0] mt-1">Exact PM&amp;DC Full Mock Length</p>
            </div>
            <div>
              <p className="font-mono text-2xl sm:text-3xl font-bold text-white tabular-nums">180 Min</p>
              <p className="text-xs text-[#D7E3F0] mt-1">3 Hours · Zero Negative Marking</p>
            </div>
            <div>
              <p className="font-mono text-2xl sm:text-3xl font-bold text-[#F4BE3B] tabular-nums">55% / 50%</p>
              <p className="text-xs text-[#D7E3F0] mt-1">MBBS / BDS Minimum Pass Marks</p>
            </div>
            <div>
              <p className="font-mono text-2xl sm:text-3xl font-bold text-white tabular-nums">15 · 70 · 15</p>
              <p className="text-xs text-[#D7E3F0] mt-1">Easy · Moderate · Difficult Ratio</p>
            </div>
          </div>
        </div>
      </section>

      {/* LIVE ANNOUNCEMENTS */}
      {announcements.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-white rounded-2xl border border-[#DBE2EC] overflow-hidden">
            <div className="px-6 py-4 bg-[#FDF4DC] border-b border-[#F0DCA4] flex items-center justify-between gap-4">
              <div className="flex items-center gap-2 text-[#041B35]">
                <Megaphone className="w-4 h-4 text-[#B87E00]" />
                <h2 className="font-display font-bold text-sm">Latest Notices from {OWNER_NAME}</h2>
              </div>
              <span className="text-xs font-medium text-[#7C5B10]">Official Updates</span>
            </div>
            <div className="divide-y divide-[#E7ECF3]">
              {announcements.slice(0, 3).map((ann) => (
                <div key={ann.id} className="px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div>
                    <p className="text-xs text-[#B87E00] font-semibold">
                      {ann.category}
                      <span className="mx-1.5 text-[#CBD5E1]" aria-hidden="true">·</span>
                      {ann.authorName}
                    </p>
                    <h3 className="font-display font-bold text-base text-[#0F2035] mt-0.5">{ann.title}</h3>
                    <p className="text-sm text-[#4B6078] mt-1 leading-relaxed">{ann.message}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* SUBJECT MASTERY POSTERS */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="max-w-2xl space-y-2">
            <p className="text-xs font-semibold text-[#0B4354]">Official PM&amp;DC Syllabus Coverage</p>
            <h2 className="font-display font-bold text-3xl sm:text-4xl text-[#041B35] tracking-tight">
              Five Subjects, One Unified Preparation System
            </h2>
            <p className="text-sm sm:text-base text-[#4B6078] leading-relaxed">
              Every subject includes structured revision notes directly mapped to official PM&amp;DC learning outcomes,
              plus 20 unique MCQs per chapter — with the first 5 chapter tests completely free in every subject.
            </p>
          </div>
          <button
            onClick={() => onNavigate('notes')}
            className="text-sm font-bold text-[#0B4354] hover:text-[#041B35] inline-flex items-center gap-1.5 whitespace-nowrap"
          >
            Browse All Notes <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {SUBJECT_METAS.map((sub, idx) => (
            <article
              key={sub.key}
              className={`bg-white rounded-2xl border border-[#DBE2EC] overflow-hidden flex flex-col ${
                idx === 0 ? 'lg:col-span-2' : ''
              }`}
            >
              <div className={`relative overflow-hidden ${idx === 0 ? 'h-60' : 'h-48'}`}>
                <img
                  src={sub.posterUrl}
                  alt={`${sub.name} MDCAT 2027 study poster`}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#041B35]/90 via-[#041B35]/35 to-transparent" />
                <div className="absolute bottom-4 left-5 right-5 flex items-end justify-between text-white">
                  <div>
                    <p className="text-xs text-[#F4BE3B] font-semibold">
                      {sub.weightagePercent}% Weightage
                      <span className="mx-1.5" aria-hidden="true">·</span>
                      {sub.mockMcqCount} MCQs in Mock
                    </p>
                    <h3 className="font-display font-bold text-2xl mt-0.5">{sub.name}</h3>
                  </div>
                  <span className="font-mono text-xs text-white/90 tabular-nums">
                    {sub.unitCount} Units · 5 Free
                  </span>
                </div>
              </div>
              <div className="p-6 flex-1 flex flex-col justify-between gap-5">
                <p className="text-sm text-[#4B6078] leading-relaxed">{sub.description}</p>
                <div className="flex flex-wrap items-center gap-3 pt-2 border-t border-[#EEF2F6]">
                  <button
                    onClick={() => onSelectSubjectForNotes(sub.key)}
                    className="inline-flex items-center gap-1.5 text-xs font-bold text-[#041B35] hover:text-[#0B4354]"
                  >
                    <BookOpen className="w-3.5 h-3.5" />
                    Read Notes
                  </button>
                  <span className="text-[#CBD5E1]" aria-hidden="true">·</span>
                  <button
                    onClick={() => onSelectSubjectForTests(sub.key)}
                    className="inline-flex items-center gap-1.5 text-xs font-bold text-[#B87E00] hover:text-[#8A5F00]"
                  >
                    <ClipboardCheck className="w-3.5 h-3.5" />
                    Take Chapter Tests
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* FULL-LENGTH MOCK & CHAPTER PRICING POSTER */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-[#041B35] text-white rounded-3xl overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-stretch border border-[#0E3356]">
          <div className="lg:col-span-5 relative min-h-[300px]">
            <img
              src="/src/assets/images/poster_mdcat_2027_1798175512863.jpg"
              alt="MDCAT 2027 Mock Exam Preparation Poster"
              referrerPolicy="no-referrer"
              className="absolute inset-0 w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#041B35] via-[#041B35]/30 to-transparent lg:bg-gradient-to-r lg:from-transparent lg:to-[#041B35]" />
          </div>

          <div className="lg:col-span-7 p-8 sm:p-10 lg:p-12 space-y-6 flex flex-col justify-center">
            <p className="text-xs font-semibold text-[#F4BE3B]">Transparent Pakistani Fee Structure</p>
            <h2 className="font-display font-bold text-3xl sm:text-4xl leading-tight">
              Start Free, Unlock Only What You Need
            </h2>
            <p className="text-sm sm:text-base text-[#CBD8E6] leading-relaxed">
              We believe every MDCAT aspirant deserves high-quality diagnostic testing before paying a single rupee.
              Begin with 25 free chapter tests and 2 complete 180-MCQ mock exams, then unlock remaining papers directly
              through {OWNER_NAME} on our verified WhatsApp channel.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
              <div className="bg-white/5 border border-white/15 rounded-2xl p-5 space-y-2">
                <p className="text-xs text-[#F4BE3B] font-semibold">Chapter-Wise Tests</p>
                <p className="font-mono text-2xl font-bold text-white tabular-nums">
                  PKR {CHAPTER_TEST_PRICE_PKR} <span className="text-xs font-sans font-normal text-[#A8BDD4]">/ locked unit</span>
                </p>
                <p className="text-xs text-[#CBD8E6] leading-relaxed">
                  Minimum 20 MCQs per chapter with instant answer key. First 5 units in every subject (25 total) are FREE.
                </p>
              </div>
              <div className="bg-white/5 border border-white/15 rounded-2xl p-5 space-y-2">
                <p className="text-xs text-[#F4BE3B] font-semibold">10 Full-Length Mock Tests</p>
                <p className="font-mono text-2xl font-bold text-white tabular-nums">
                  PKR {FULL_MOCK_PRICE_PKR} <span className="text-xs font-sans font-normal text-[#A8BDD4]">/ mock exam</span>
                </p>
                <p className="text-xs text-[#CBD8E6] leading-relaxed">
                  180 MCQs · 3 hours · exact PM&amp;DC weightage. Mock Tests 1 &amp; 2 are completely FREE for every student.
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button
                onClick={() => onNavigate('mocks')}
                className="px-5 py-3 rounded-lg bg-[#F4BE3B] text-[#041B35] text-sm font-bold hover:bg-[#F8D26E] transition-colors"
              >
                Open 10 Mock Exams
              </button>
              <a
                href={WHATSAPP_CHANNEL_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-lg bg-[#0E7A48] hover:bg-[#109155] text-white text-sm font-semibold transition-colors"
              >
                <MessageCircle className="w-4 h-4" />
                Join WhatsApp Channel
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* DAILY QUIZ + LIVE STUDENT RESULT BOARD PREVIEW */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
        <div className="lg:col-span-5 bg-[#0B4354] text-white rounded-2xl p-8 flex flex-col justify-between gap-6">
          <div className="space-y-4">
            <div className="flex items-center gap-2 text-xs text-[#F4BE3B] font-semibold">
              <Award className="w-4 h-4" />
              <span>Daily Discipline Challenge</span>
            </div>
            <h2 className="font-display font-bold text-3xl leading-tight">
              Take Today’s 20-MCQ Daily Quiz
            </h2>
            <p className="text-sm text-[#D7E3F0] leading-relaxed">
              Every single day generates a fresh weighted PM&amp;DC quiz mixing Biology (9), Chemistry (5), Physics (4),
              English (1), and Logical Reasoning (1). Build exam speed, check full explanations, and place your name on
              today’s official Student Result Board.
            </p>
          </div>
          <div className="space-y-3 pt-4 border-t border-white/15">
            <p className="text-xs text-[#CBD8E6]">20 MCQs · 20 Minutes · Instant Score Sync</p>
            <button
              onClick={onStartDailyQuiz}
              className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#F4BE3B] text-[#041B35] text-sm font-bold hover:bg-[#F8D26E] transition-colors"
            >
              Attempt Today’s Quiz
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="lg:col-span-7 bg-white rounded-2xl border border-[#DBE2EC] overflow-hidden flex flex-col">
          <div className="px-6 py-4 border-b border-[#DBE2EC] flex items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <Trophy className="w-4 h-4 text-[#B87E00]" />
              <h2 className="font-display font-bold text-base text-[#041B35]">Recent Student Results</h2>
            </div>
            <button
              onClick={() => onNavigate('results')}
              className="text-xs font-bold text-[#0B4354] hover:text-[#041B35]"
            >
              View Full Board →
            </button>
          </div>

          {topDaily.length > 0 ? (
            <div className="overflow-x-auto flex-1">
              <table className="w-full text-left text-sm">
                <thead className="bg-[#F8FAFC] text-xs text-[#4B6078] border-b border-[#E7ECF3]">
                  <tr>
                    <th className="py-3 px-5 font-semibold">Student</th>
                    <th className="py-3 px-4 font-semibold">Test</th>
                    <th className="py-3 px-4 font-semibold text-right">Score</th>
                    <th className="py-3 px-5 font-semibold text-right">%</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EEF2F6]">
                  {topDaily.map((r) => (
                    <tr key={r.id} className="hover:bg-[#F8FAFC]">
                      <td className="py-3.5 px-5">
                        <p className="font-semibold text-[#0F2035]">{r.studentName}</p>
                        <p className="text-xs text-[#4B6078]">{r.city} · {r.dateKey}</p>
                      </td>
                      <td className="py-3.5 px-4 text-xs text-[#334E68]">{r.testTitle}</td>
                      <td className="py-3.5 px-4 text-right font-mono text-xs tabular-nums text-[#0F2035]">
                        {r.score}/{r.total}
                      </td>
                      <td className="py-3.5 px-5 text-right font-mono text-xs font-bold tabular-nums text-[#0B4354]">
                        {r.percentage}%
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center p-10 text-center space-y-2">
              <p className="font-display font-semibold text-base text-[#041B35]">
                Be the first student on today’s board
              </p>
              <p className="text-xs text-[#4B6078] max-w-sm leading-relaxed">
                Sign in with Google and complete the Daily Quiz or any free mock test to publish your official result
                instantly.
              </p>
            </div>
          )}
        </div>
      </section>

      {/* RICH EDITORIAL OVERVIEW & OWNER SECTION */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        <div className="lg:col-span-7 space-y-5">
          <p className="text-xs font-semibold text-[#0B4354]">About {ACADEMY_NAME}</p>
          <h2 className="font-display font-bold text-3xl sm:text-4xl text-[#041B35] leading-tight">
            Built Specifically for Serious MDCAT 2027 Aspirants Across Pakistan
          </h2>
          <p className="text-sm sm:text-base text-[#334E68] leading-relaxed">
            Preparing for Pakistan’s Medical and Dental College Admission Test demands more than random social-media
            quizzes. Students from Punjab, Sindh, KPK, Balochistan, Islamabad, AJK, and Gilgit-Baltistan need one
            clean, honest platform organized strictly around the official PM&amp;DC Uniform Curriculum.
          </p>
          <p className="text-sm sm:text-base text-[#334E68] leading-relaxed">
            At <strong>{ACADEMY_NAME}</strong>, every chapter is broken down into high-yield conceptual notes, core
            formulas, learning outcomes, and examiner traps before testing your recall with 20 carefully written MCQs.
            Once your foundations are strong, transition into our 10 timed full-length 180-MCQ mock exams replicating
            the real exam distribution: 81 Biology, 45 Chemistry, 36 Physics, 9 English, and 9 Logical Reasoning
            questions with zero negative marking.
          </p>
          <div className="pt-2">
            <button
              onClick={() => onNavigate('about')}
              className="inline-flex items-center gap-1.5 text-sm font-bold text-[#0B4354] hover:text-[#041B35]"
            >
              Read Full Academy Guide &amp; Google Search Info <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="lg:col-span-5 bg-white rounded-2xl border border-[#DBE2EC] p-7 space-y-5">
          <div className="flex items-center gap-4">
            <img
              src={LOGO_URL}
              alt={ACADEMY_NAME}
              referrerPolicy="no-referrer"
              className="w-16 h-16 rounded-full object-cover ring-2 ring-[#F4BE3B]"
            />
            <div>
              <p className="text-xs font-semibold text-[#B87E00]">Founder &amp; Academy Owner</p>
              <h3 className="font-display font-bold text-xl text-[#041B35]">{ownerName}</h3>
              <p className="text-xs text-[#4B6078] mt-0.5">{academyName}</p>
            </div>
          </div>
          <p className="text-sm text-[#4B6078] leading-relaxed">“{founderQuote}”</p>
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full inline-flex items-center justify-center gap-2 py-3 px-4 rounded-lg bg-[#041B35] hover:bg-[#0B4354] text-white text-sm font-bold transition-colors"
          >
            <MessageCircle className="w-4 h-4 text-[#F4BE3B]" />
            Follow Official WhatsApp Channel
          </a>
        </div>
      </section>

      {/* FREQUENTLY ASKED QUESTIONS */}
      <section className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        <div className="text-center space-y-2">
          <p className="text-xs font-semibold text-[#0B4354]">Frequently Asked Questions</p>
          <h2 className="font-display font-bold text-3xl text-[#041B35]">Everything Students Ask Before Starting</h2>
        </div>

        <div className="bg-white rounded-2xl border border-[#DBE2EC] divide-y divide-[#E7ECF3] overflow-hidden">
          {FAQS.map((faq, idx) => {
            const isOpen = openFaq === idx;
            return (
              <div key={idx}>
                <button
                  onClick={() => setOpenFaq(isOpen ? null : idx)}
                  className="w-full px-6 py-5 flex items-center justify-between gap-4 text-left hover:bg-[#F8FAFC] transition-colors"
                >
                  <span className="font-display font-semibold text-sm sm:text-base text-[#0F2035]">{faq.q}</span>
                  <ChevronDown
                    className={`w-4 h-4 text-[#4B6078] shrink-0 transition-transform ${
                      isOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>
                {isOpen && (
                  <div className="px-6 pb-5 text-sm text-[#4B6078] leading-relaxed">{faq.a}</div>
                )}
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};
