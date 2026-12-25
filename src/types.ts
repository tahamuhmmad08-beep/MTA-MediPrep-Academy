export const ACADEMY_NAME = 'MTA MediPrep Academy';
export const OWNER_NAME = 'Muhammad Taha Ansari';
export const OWNER_EMAIL = 'tahamuhmmad08@gmail.com';
export const WHATSAPP_CHANNEL_URL = 'https://whatsapp.com/channel/0029VbEUANs1noyzb2ODp42W';
export const LOGO_URL = '/assets/aistudio/MTA_MediPrep_Academy_Logo_4ff2fd40.png';

export const CHAPTER_TEST_PRICE_PKR = 50;
export const FULL_MOCK_PRICE_PKR = 400;
export const FREE_CHAPTERS_PER_SUBJECT = 5;
export const FREE_FULL_MOCKS = 2;

export type SubjectKey = 'biology' | 'chemistry' | 'physics' | 'english' | 'logical_reasoning';

export type Difficulty = 'Easy' | 'Moderate' | 'Difficult';

export interface McqItem {
  id: string;
  subject: SubjectKey;
  unitId: string;
  question: string;
  options: [string, string, string, string];
  correctIndex: 0 | 1 | 2 | 3;
  explanation: string;
  difficulty: Difficulty;
}

export interface CompactMcq {
  q: string;
  o: [string, string, string, string];
  a: 0 | 1 | 2 | 3;
  e: string;
  d: Difficulty;
}

export interface SyllabusUnit {
  id: string;
  subject: SubjectKey;
  unitNumber: number;
  title: string;
  subtopics: string[];
  learningOutcomes: string[];
  highYieldNotes: string[];
  keyFormulasOrFacts: string[];
  examTips: string;
  isFree: boolean;
  pricePkr: number;
}

export interface SubjectMeta {
  key: SubjectKey;
  name: string;
  shortName: string;
  weightagePercent: number;
  mockMcqCount: number;
  unitCount: number;
  posterUrl: string;
  description: string;
  accentHex: string;
}

export interface MockTestMeta {
  id: string;
  number: number;
  title: string;
  subtitle: string;
  totalMcqs: number;
  durationMinutes: number;
  isFree: boolean;
  pricePkr: number;
  seed: number;
  focusLabel: string;
}

export interface TestSessionConfig {
  testId: string;
  testType: 'daily_quiz' | 'chapter_test' | 'full_mock';
  title: string;
  subtitle: string;
  subjectLabel: string;
  durationMinutes: number;
  questions: McqItem[];
  passingPercent: number;
}

export interface UserProfile {
  uid: string;
  email: string;
  displayName: string;
  city: string;
  targetCollege: string;
  whatsappNumber: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface TestResultRecord {
  id: string;
  userId: string;
  studentName: string;
  city: string;
  testType: 'daily_quiz' | 'chapter_test' | 'full_mock';
  testId: string;
  testTitle: string;
  subject: string;
  score: number;
  total: number;
  percentage: number;
  timeTakenSec: number;
  dateKey: string;
  passed: boolean;
  createdAt?: unknown;
}

export interface EntitlementRecord {
  id: string;
  userId: string;
  testId: string;
  testTitle: string;
  testType: 'chapter_test' | 'full_mock';
  pricePkr: number;
  unlockMethod: 'owner_direct' | 'access_code';
  codeUsed: string;
  grantedBy: string;
  createdAt?: unknown;
}

export interface AccessCodeRecord {
  id: string;
  code: string;
  testId: string;
  testTitle: string;
  testType: 'chapter_test' | 'full_mock';
  pricePkr: number;
  isUsed: boolean;
  usedByUid: string;
  usedByName: string;
  createdBy: string;
  createdAt?: unknown;
  usedAt?: unknown;
}

export interface UnlockRequestRecord {
  id: string;
  userId: string;
  studentName: string;
  studentEmail: string;
  whatsappNumber: string;
  testId: string;
  testTitle: string;
  testType: 'chapter_test' | 'full_mock';
  pricePkr: number;
  paymentRef: string;
  status: 'pending' | 'approved' | 'rejected';
  ownerNote: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface AnnouncementRecord {
  id: string;
  title: string;
  message: string;
  category: 'Notice' | 'Exam Schedule' | 'Daily Quiz' | 'Offer';
  authorName: string;
  createdBy: string;
  createdAt?: unknown;
}

export interface SiteSettings {
  academyName: string;
  ownerName: string;
  heroTagline: string;
  heroHeadline: string;
  heroDescription: string;
  emblemSubtitle: string;
  whatsappUrl: string;
  bannerText: string;
  paymentInstructions: string;
  founderQuote: string;
  updatedBy?: string;
  updatedAt?: unknown;
}

export const DEFAULT_SITE_SETTINGS: SiteSettings = {
  academyName: ACADEMY_NAME,
  ownerName: OWNER_NAME,
  heroTagline: 'MDCAT 2027 Preparation · Official PM&DC Curriculum · Pakistan',
  heroHeadline: `Master Every PM&DC Chapter at ${ACADEMY_NAME}`,
  heroDescription:
    'Complete chapter-wise notes, verified MCQs, 64 structured chapter tests, 10 full-length 180-MCQ mock exams, live daily quizzes, and a real daily student result board — personally directed by Muhammad Taha Ansari.',
  emblemSubtitle:
    'Your structured pathway to MBBS & BDS admission — built for focused Pakistani pre-medical students.',
  whatsappUrl: WHATSAPP_CHANNEL_URL,
  bannerText: '',
  paymentInstructions:
    'Contact academy owner Muhammad Taha Ansari on the official WhatsApp channel to receive EasyPaisa / JazzCash / Bank payment details.',
  founderQuote:
    'Our goal is simple: deliver clean, exam-accurate MDCAT 2027 preparation without distractions. Start with our free resources, join the official WhatsApp channel for daily motivation and test announcements, and reach out directly whenever you want to unlock premium tests.',
};

export type AppView =
  | 'home'
  | 'notes'
  | 'chapters'
  | 'mocks'
  | 'daily'
  | 'results'
  | 'owner'
  | 'about';
