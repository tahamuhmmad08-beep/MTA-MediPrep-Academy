import React from 'react';
import {
  CheckCircle2,
  ExternalLink,
  Globe,
  MessageCircle,
  Search,
  ShieldCheck,
} from 'lucide-react';
import {
  ACADEMY_NAME,
  CHAPTER_TEST_PRICE_PKR,
  FREE_CHAPTERS_PER_SUBJECT,
  FREE_FULL_MOCKS,
  FULL_MOCK_PRICE_PKR,
  LOGO_URL,
  OWNER_NAME,
  WHATSAPP_CHANNEL_URL,
} from '../types';
import { SUBJECT_METAS } from '../data/syllabus';
import { getTotalBankCount } from '../data/mcqs';

export const AboutView: React.FC = () => {
  const totalMcqs = getTotalBankCount();

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-14">
      {/* Founder & Academy Story */}
      <section className="bg-[#041B35] text-white rounded-2xl border border-[#0E3356] p-8 sm:p-12 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
        <div className="lg:col-span-8 space-y-5">
          <p className="text-xs font-bold uppercase tracking-wider text-[#F4BE3B]">
            Official Academy Profile &amp; Ownership
          </p>
          <h1 className="font-display font-bold text-3xl sm:text-4xl leading-tight">
            {ACADEMY_NAME}
          </h1>
          <p className="text-base text-[#CBD8E6] leading-relaxed">
            Founded and owned by <strong className="text-white">{OWNER_NAME}</strong>, {ACADEMY_NAME} is an
            independent Pakistani MDCAT 2027 preparation platform built to give pre-medical students disciplined,
            affordable, syllabus-accurate practice aligned with the official PM&amp;DC Uniform Curriculum.
          </p>
          <p className="text-sm text-[#A8BDD4] leading-relaxed">
            Every chapter note set, daily quiz, chapter-wise test ({totalMcqs.toLocaleString()}+ MCQs total), and
            full-length 180-MCQ simulation is organized around real exam conditions: 3 hours duration, zero negative
            marking, 55% MBBS / 50% BDS pass thresholds, and transparent owner-verified test unlocks via WhatsApp.
          </p>
          <a
            href={WHATSAPP_CHANNEL_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-5 py-3 rounded-lg bg-[#0E7A48] hover:bg-[#109155] text-white text-sm font-bold transition-colors"
          >
            <MessageCircle className="w-4 h-4" />
            Join Official WhatsApp Channel
            <ExternalLink className="w-4 h-4 opacity-80" />
          </a>
        </div>

        <div className="lg:col-span-4 flex flex-col items-center text-center gap-4">
          <img
            src={LOGO_URL}
            alt={`${ACADEMY_NAME} Official Logo`}
            referrerPolicy="no-referrer"
            className="w-44 h-44 rounded-full object-cover ring-2 ring-[#F4BE3B]/80 shadow-lg"
          />
          <div>
            <p className="font-display font-bold text-lg text-white">{OWNER_NAME}</p>
            <p className="text-xs text-[#F4BE3B]">Founder &amp; Owner · {ACADEMY_NAME}</p>
          </div>
        </div>
      </section>

      {/* Official PM&DC Exam Structure Table */}
      <section className="space-y-5">
        <div className="space-y-1.5">
          <h2 className="font-display font-bold text-2xl text-[#041B35]">
            Official PM&amp;DC MDCAT Weightage &amp; Exam Rules
          </h2>
          <p className="text-sm text-[#4B6078]">
            Verified directly from the PM&amp;DC Uniform Curriculum PDF: 180 MCQs · 3 hours · No negative marking ·
            15% Easy, 70% Moderate, 15% Difficult · Pass: 55% Medical, 50% Dental.
          </p>
        </div>

        <div className="bg-white rounded-2xl border border-[#DBE2EC] overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-[#F8FAFC] text-xs font-semibold text-[#4B6078] border-b border-[#DBE2EC]">
                <tr>
                  <th className="px-6 py-3.5">Subject</th>
                  <th className="px-6 py-3.5">PM&amp;DC Weightage</th>
                  <th className="px-6 py-3.5">MCQs in Full Mock</th>
                  <th className="px-6 py-3.5">Chapters / Modules</th>
                  <th className="px-6 py-3.5">Free Tests</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EEF2F6]">
                {SUBJECT_METAS.map((sub) => (
                  <tr key={sub.key}>
                    <td className="px-6 py-3.5 font-semibold text-[#041B35]">{sub.name}</td>
                    <td className="px-6 py-3.5 font-mono text-[#0B4354] font-semibold">
                      {sub.weightagePercent}%
                    </td>
                    <td className="px-6 py-3.5 font-mono text-[#041B35]">{sub.mockMcqCount} MCQs</td>
                    <td className="px-6 py-3.5 font-mono text-[#4B6078]">{sub.unitCount}</td>
                    <td className="px-6 py-3.5 font-semibold text-emerald-700">
                      First {FREE_CHAPTERS_PER_SUBJECT} Free (rest PKR {CHAPTER_TEST_PRICE_PKR})
                    </td>
                  </tr>
                ))}
                <tr className="bg-[#F8FAFC] font-bold">
                  <td className="px-6 py-3.5 text-[#041B35]">Total Full-Length Mock</td>
                  <td className="px-6 py-3.5 font-mono text-[#041B35]">100%</td>
                  <td className="px-6 py-3.5 font-mono text-[#041B35]">180 MCQs</td>
                  <td className="px-6 py-3.5 font-mono text-[#041B35]">64 Modules</td>
                  <td className="px-6 py-3.5 text-[#B87E00]">
                    Mocks 1–{FREE_FULL_MOCKS} Free · 3–10 PKR {FULL_MOCK_PRICE_PKR}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* Posters Gallery */}
      <section className="space-y-5">
        <div className="space-y-1.5">
          <h2 className="font-display font-bold text-2xl text-[#041B35]">Academy Visual Posters</h2>
          <p className="text-sm text-[#4B6078]">
            Official {ACADEMY_NAME} campaign posters built for MDCAT 2027 students.
          </p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
          {[
            {
              src: '/src/assets/images/hero_medical_campus_1798175512046.jpg',
              caption: 'MDCAT 2027 Campus Vision',
            },
            {
              src: '/src/assets/images/poster_biology_genetics_1798175513333.jpg',
              caption: 'Biology · 45% Weightage',
            },
            {
              src: '/src/assets/images/poster_chemistry_lab_1798175513648.jpg',
              caption: 'Chemistry · 25% Weightage',
            },
            {
              src: '/src/assets/images/poster_physics_optics_1798175516608.jpg',
              caption: 'Physics · 20% Weightage',
            },
          ].map((p) => (
            <figure key={p.caption} className="bg-white rounded-2xl border border-[#DBE2EC] overflow-hidden">
              <img
                src={p.src}
                alt={p.caption}
                referrerPolicy="no-referrer"
                className="w-full aspect-[4/3] object-cover"
              />
              <figcaption className="px-4 py-3 text-xs font-semibold text-[#041B35]">{p.caption}</figcaption>
            </figure>
          ))}
        </div>
      </section>

      {/* Google Search Console & SEO Readiness Guide */}
      <section className="bg-white rounded-2xl border border-[#DBE2EC] p-6 sm:p-8 space-y-6">
        <div className="flex items-start gap-3">
          <Globe className="w-6 h-6 text-[#0B4354] shrink-0 mt-0.5" />
          <div className="space-y-1">
            <h2 className="font-display font-bold text-2xl text-[#041B35]">
              Google Search &amp; Brand Branding Setup
            </h2>
            <p className="text-sm text-[#4B6078] leading-relaxed">
              This site is fully configured with your exact brand title (<strong className="text-[#041B35]">{ACADEMY_NAME}</strong>),
              official logo favicon, OpenGraph tags, <code className="font-mono text-xs bg-[#F4F6F9] px-1.5 py-0.5 rounded">robots.txt</code>,{' '}
              <code className="font-mono text-xs bg-[#F4F6F9] px-1.5 py-0.5 rounded">sitemap.xml</code>, and
              Schema.org structured data (<code className="font-mono text-xs bg-[#F4F6F9] px-1.5 py-0.5 rounded">EducationalOrganization</code>,{' '}
              <code className="font-mono text-xs bg-[#F4F6F9] px-1.5 py-0.5 rounded">Course</code>,{' '}
              <code className="font-mono text-xs bg-[#F4F6F9] px-1.5 py-0.5 rounded">FAQPage</code>).
            </p>
          </div>
        </div>

        {/* Mock Google Search Snippet Preview */}
        <div className="bg-[#F8FAFC] border border-[#DBE2EC] rounded-xl p-5 max-w-2xl space-y-2">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-[#64748B] flex items-center gap-1.5">
            <Search className="w-3.5 h-3.5" />
            Target Google Search Appearance Preview
          </p>
          <div className="flex items-center gap-2.5 pt-1">
            <img
              src={LOGO_URL}
              alt="Favicon preview"
              referrerPolicy="no-referrer"
              className="w-7 h-7 rounded-full object-cover border border-[#DBE2EC]"
            />
            <div>
              <p className="text-xs font-medium text-[#202124] leading-tight">{ACADEMY_NAME}</p>
              <p className="text-[11px] text-[#4D5156] leading-tight">https://mta-mediprep-academy.ai.studio</p>
            </div>
          </div>
          <p className="text-lg font-medium text-[#1A0DAB] leading-snug">
            {ACADEMY_NAME} | MDCAT 2027 Preparation by {OWNER_NAME}
          </p>
          <p className="text-xs text-[#4D5156] leading-relaxed">
            PM&amp;DC MDCAT 2027 notes, daily quizzes, daily student result board, 64 chapter-wise tests (first 5
            free per subject), and 10 full-length 180-MCQ mock tests.
          </p>
        </div>

        <ol className="space-y-2.5 text-sm text-[#334E68] pt-2">
          {[
            'Publish the website live and note your final public URL (or connect a custom domain for cleanest branding).',
            'Open Google Search Console (search.google.com/search-console) and add your published URL property.',
            'Verify ownership using the HTML file or meta tag method provided by Google Search Console.',
            'Submit sitemap.xml inside the Sitemaps section and click "Request Indexing" for your home URL.',
          ].map((step, idx) => (
            <li key={idx} className="flex items-start gap-2.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
              <span>{step}</span>
            </li>
          ))}
        </ol>

        <div className="flex items-center gap-2 text-xs text-[#4B6078] pt-2 border-t border-[#EEF2F6]">
          <ShieldCheck className="w-4 h-4 text-[#0B4354]" />
          <span>
            Ownership note: Only <strong>{ACADEMY_NAME}</strong> and <strong>{OWNER_NAME}</strong> appear in page
            titles, structured metadata, and branding.
          </span>
        </div>
      </section>
    </div>
  );
};
