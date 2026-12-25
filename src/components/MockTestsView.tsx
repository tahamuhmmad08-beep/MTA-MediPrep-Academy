import React from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Clock,
  ExternalLink,
  Lock,
  MessageCircle,
  Unlock,
} from 'lucide-react';
import {
  FREE_FULL_MOCKS,
  FULL_MOCK_PRICE_PKR,
  MockTestMeta,
  OWNER_NAME,
  TestResultRecord,
  WHATSAPP_CHANNEL_URL,
} from '../types';
import { MOCK_TESTS } from '../data/syllabus';

interface MockTestsViewProps {
  unlockedTestIds: Set<string>;
  myBestScores: Record<string, TestResultRecord>;
  onStartMock: (mock: MockTestMeta) => void;
  onRequestUnlock: (mock: MockTestMeta) => void;
}

export const MockTestsView: React.FC<MockTestsViewProps> = ({
  unlockedTestIds,
  myBestScores,
  onStartMock,
  onRequestUnlock,
}) => {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
      {/* Banner with Official Poster */}
      <section className="bg-[#041B35] text-white rounded-2xl border border-[#0E3356] overflow-hidden grid grid-cols-1 lg:grid-cols-12">
        <div className="lg:col-span-8 p-7 sm:p-10 flex flex-col justify-center space-y-5">
          <p className="text-xs font-bold uppercase tracking-wider text-[#F4BE3B]">
            10 Full-Length MDCAT 2027 Simulations
          </p>
          <h1 className="font-display font-bold text-3xl sm:text-4xl leading-tight">
            180-MCQ Online Mock Test Series
          </h1>
          <p className="text-sm sm:text-base text-[#CBD8E6] leading-relaxed max-w-2xl">
            Simulated exactly on the official PM&amp;DC Uniform Curriculum: 180 MCQs, 180 minutes (3 hours), zero
            negative marking, 55% MBBS / 50% BDS eligibility reporting, and full answer key explanations.
          </p>

          <div className="grid grid-cols-2 sm:grid-cols-5 gap-4 pt-2 border-t border-white/10 font-mono tabular-nums">
            <div>
              <p className="text-[11px] text-[#A8BDD4] font-sans">Biology (45%)</p>
              <p className="text-xl font-bold text-white">81</p>
            </div>
            <div>
              <p className="text-[11px] text-[#A8BDD4] font-sans">Chemistry (25%)</p>
              <p className="text-xl font-bold text-white">45</p>
            </div>
            <div>
              <p className="text-[11px] text-[#A8BDD4] font-sans">Physics (20%)</p>
              <p className="text-xl font-bold text-white">36</p>
            </div>
            <div>
              <p className="text-[11px] text-[#A8BDD4] font-sans">English (5%)</p>
              <p className="text-xl font-bold text-white">09</p>
            </div>
            <div>
              <p className="text-[11px] text-[#A8BDD4] font-sans">Logical (5%)</p>
              <p className="text-xl font-bold text-white">09</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-4 text-xs text-[#E2EDF5] pt-1">
            <span>Mock Tests 1–{FREE_FULL_MOCKS}: <strong className="text-emerald-300">Free &amp; Open</strong></span>
            <span aria-hidden="true">·</span>
            <span>Mock Tests 3–10: <strong className="text-[#F4BE3B]">PKR {FULL_MOCK_PRICE_PKR} Each</strong></span>
            <span aria-hidden="true">·</span>
            <span>Difficulty: <strong>15% Easy · 70% Moderate · 15% Difficult</strong></span>
          </div>
        </div>

        <div className="lg:col-span-4 relative min-h-[260px] bg-[#08294D]">
          <img
            src="/src/assets/images/poster_mdcat_2027_1798175512863.jpg"
            alt="MTA MediPrep Academy MDCAT 2027 Mock Test Series Poster"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover"
          />
        </div>
      </section>

      {/* Mock Tests Grid */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {MOCK_TESTS.map((mock) => {
          const unlocked = mock.isFree || unlockedTestIds.has(mock.id);
          const best = myBestScores[mock.id];
          return (
            <article
              key={mock.id}
              className="bg-white rounded-2xl border border-[#DBE2EC] p-6 sm:p-7 flex flex-col justify-between gap-6 hover:border-[#0B4354] transition-colors"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-3">
                  <span className="font-mono text-xs font-bold text-[#64748B]">
                    MOCK PAPER {String(mock.number).padStart(2, '0')} / 10
                  </span>
                  {mock.isFree ? (
                    <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700">
                      <CheckCircle2 className="w-4 h-4" />
                      FREE &amp; OPEN
                    </span>
                  ) : unlocked ? (
                    <span className="inline-flex items-center gap-1 text-xs font-bold text-[#0B4354]">
                      <Unlock className="w-4 h-4" />
                      UNLOCKED
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 font-mono text-xs font-bold text-[#B87E00]">
                      <Lock className="w-4 h-4" />
                      PKR {mock.pricePkr}
                    </span>
                  )}
                </div>

                <div>
                  <h2 className="font-display font-bold text-xl text-[#041B35]">{mock.title}</h2>
                  <p className="text-sm text-[#4B6078] mt-1">{mock.subtitle}</p>
                </div>

                <div className="flex flex-wrap items-center gap-3 text-xs text-[#334E68] font-mono tabular-nums pt-1">
                  <span>{mock.totalMcqs} MCQs</span>
                  <span aria-hidden="true">·</span>
                  <span className="inline-flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5 text-[#0B4354]" />
                    {mock.durationMinutes} min (3 hrs)
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>No negative marking</span>
                </div>

                <p className="text-xs text-[#64748B]">{mock.focusLabel}</p>

                {best && (
                  <div className="bg-[#F4F6F9] border border-[#E7ECF3] rounded-lg px-3.5 py-2.5 text-xs font-mono text-[#041B35] tabular-nums">
                    Best Attempt: <strong>{best.score}/{best.total}</strong> ({best.percentage}%)
                    <span className="mx-1.5" aria-hidden="true">·</span>
                    {best.passed ? 'Passed 55% MBBS Cutoff' : 'Below 55%'}
                  </div>
                )}
              </div>

              <div className="pt-4 border-t border-[#EEF2F6] flex items-center justify-between gap-3">
                <span className="text-xs text-[#64748B]">
                  {unlocked ? 'Instant access · Printable scorecard' : `Unlock via ${OWNER_NAME}`}
                </span>
                {unlocked ? (
                  <button
                    onClick={() => onStartMock(mock)}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#041B35] hover:bg-[#0B4354] text-white text-xs sm:text-sm font-bold transition-colors whitespace-nowrap"
                  >
                    {best ? 'Retake Mock' : 'Start 180-MCQ Mock'}
                    <ArrowRight className="w-4 h-4" />
                  </button>
                ) : (
                  <button
                    onClick={() => onRequestUnlock(mock)}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#B87E00] hover:bg-[#9C6B00] text-white text-xs sm:text-sm font-bold transition-colors whitespace-nowrap"
                  >
                    <Lock className="w-4 h-4" />
                    Unlock PKR {mock.pricePkr}
                  </button>
                )}
              </div>
            </article>
          );
        })}
      </section>

      {/* WhatsApp Direct Help Strip */}
      <section className="bg-white rounded-2xl border border-[#DBE2EC] p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-1.5 max-w-xl">
          <h2 className="font-display font-bold text-xl text-[#041B35]">
            Want to unlock Paid Mock Tests 3–10?
          </h2>
          <p className="text-sm text-[#4B6078] leading-relaxed">
            Message academy owner <strong className="text-[#041B35]">{OWNER_NAME}</strong> through the official
            WhatsApp Channel to pay <strong className="font-mono text-[#041B35]">PKR {FULL_MOCK_PRICE_PKR}</strong>{' '}
            per full-length mock test and receive your instant single-use unlock code or direct account activation.
          </p>
        </div>
        <a
          href={WHATSAPP_CHANNEL_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-lg bg-[#0E7A48] hover:bg-[#109155] text-white text-sm font-bold transition-colors whitespace-nowrap shrink-0"
        >
          <MessageCircle className="w-4 h-4" />
          Open WhatsApp Channel
          <ExternalLink className="w-4 h-4 opacity-80" />
        </a>
      </section>
    </div>
  );
};
