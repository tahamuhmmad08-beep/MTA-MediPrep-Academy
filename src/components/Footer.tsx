import React from 'react';
import { ExternalLink, Mail, MessageCircle } from 'lucide-react';
import {
  ACADEMY_NAME,
  AppView,
  LOGO_URL,
  OWNER_NAME,
  SiteSettings,
  WHATSAPP_CHANNEL_URL,
} from '../types';

interface FooterProps {
  onNavigate: (view: AppView) => void;
  siteSettings?: SiteSettings;
}

export const Footer: React.FC<FooterProps> = ({ onNavigate, siteSettings }) => {
  const academyName = siteSettings?.academyName || ACADEMY_NAME;
  const ownerName = siteSettings?.ownerName || OWNER_NAME;
  const whatsappUrl = siteSettings?.whatsappUrl || WHATSAPP_CHANNEL_URL;
  const go = (view: AppView) => {
    onNavigate(view);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="no-print bg-[#041B35] text-[#CBD8E6] border-t border-[#0E3356] mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 grid grid-cols-1 md:grid-cols-12 gap-10">
        <div className="md:col-span-5 space-y-4">
          <div className="flex items-center gap-3">
            <img
              src={LOGO_URL}
              alt="MTA MediPrep Academy"
              referrerPolicy="no-referrer"
              className="w-12 h-12 rounded-full object-cover ring-1 ring-[#F4BE3B]/60"
            />
            <div>
              <p className="font-display font-bold text-lg text-white leading-tight">{academyName}</p>
              <p className="text-xs text-[#F4BE3B] font-medium mt-0.5">MDCAT 2027 Preparation Portal</p>
            </div>
          </div>
          <p className="text-sm leading-relaxed text-[#A8BDD4] max-w-md">
            Founded and owned by <span className="text-white font-semibold">{ownerName}</span>. Structured
            strictly according to the official PM&amp;DC Uniform Curriculum covering Biology, Chemistry, Physics,
            English, and Logical Reasoning for aspiring MBBS and BDS doctors across Pakistan.
          </p>
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#0E7A48] hover:bg-[#109155] text-white text-xs font-semibold transition-colors"
          >
            <MessageCircle className="w-4 h-4" />
            Join Official WhatsApp Channel
            <ExternalLink className="w-3.5 h-3.5 opacity-80" />
          </a>
        </div>

        <div className="md:col-span-2 space-y-3">
          <h3 className="font-display font-semibold text-sm text-white">Study Portal</h3>
          <ul className="space-y-2 text-sm text-[#A8BDD4]">
            <li><button onClick={() => go('home')} className="hover:text-[#F4BE3B] transition-colors">Home Overview</button></li>
            <li><button onClick={() => go('notes')} className="hover:text-[#F4BE3B] transition-colors">PM&amp;DC Notes</button></li>
            <li><button onClick={() => go('chapters')} className="hover:text-[#F4BE3B] transition-colors">Chapter-Wise Tests</button></li>
            <li><button onClick={() => go('mocks')} className="hover:text-[#F4BE3B] transition-colors">180-MCQ Mock Tests</button></li>
          </ul>
        </div>

        <div className="md:col-span-2 space-y-3">
          <h3 className="font-display font-semibold text-sm text-white">Community</h3>
          <ul className="space-y-2 text-sm text-[#A8BDD4]">
            <li><button onClick={() => go('daily')} className="hover:text-[#F4BE3B] transition-colors">Daily Quiz</button></li>
            <li><button onClick={() => go('results')} className="hover:text-[#F4BE3B] transition-colors">Daily Result Board</button></li>
            <li><button onClick={() => go('about')} className="hover:text-[#F4BE3B] transition-colors">About Academy</button></li>
            <li><button onClick={() => go('about')} className="hover:text-[#F4BE3B] transition-colors">Google Search SEO</button></li>
          </ul>
        </div>

        <div className="md:col-span-3 space-y-3">
          <h3 className="font-display font-semibold text-sm text-white">Official Ownership</h3>
          <p className="text-sm text-[#A8BDD4] leading-relaxed">
            Owner &amp; Founder: <strong className="text-white">{ownerName}</strong>
          </p>
          <p className="text-xs text-[#8DA6C2] leading-relaxed">
            Pricing: First 5 chapter tests per subject free (rest PKR 50). Full-length 180-MCQ mocks 1–2 free
            (mocks 3–10 PKR 400 each).
          </p>
          <div className="flex items-center gap-2 text-xs text-[#CBD8E6] pt-1">
            <Mail className="w-3.5 h-3.5 text-[#F4BE3B]" />
            <span>Contact via official WhatsApp Channel</span>
          </div>
        </div>
      </div>

      <div className="border-t border-[#0E3356] py-5 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#8DA6C2]">
          <p>© {new Date().getFullYear()} {academyName} — Owned by {ownerName}. All rights reserved.</p>
          <p>Independent MDCAT 2027 study portal aligned with PM&amp;DC uniform curriculum.</p>
        </div>
      </div>
    </footer>
  );
};
