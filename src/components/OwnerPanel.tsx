import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Check,
  CheckCircle2,
  Copy,
  Edit3,
  KeyRound,
  Megaphone,
  Plus,
  RefreshCw,
  RotateCcw,
  Save,
  ShieldCheck,
  Trash2,
  Unlock,
  Users,
  XCircle,
} from 'lucide-react';
import {
  ACADEMY_NAME,
  AccessCodeRecord,
  AnnouncementRecord,
  DEFAULT_SITE_SETTINGS,
  EntitlementRecord,
  OWNER_EMAIL,
  OWNER_NAME,
  SiteSettings,
  TestResultRecord,
  UnlockRequestRecord,
  UserProfile,
} from '../types';
import { MOCK_TESTS, SYLLABUS_UNITS, getSubjectMeta } from '../data/syllabus';
import {
  createAccessCode,
  createAnnouncement,
  deleteAccessCode,
  deleteAnnouncement,
  deleteResult,
  fetchAllAccessCodes,
  fetchAllEntitlements,
  fetchAllUnlockRequests,
  fetchAllUsersForAdmin,
  grantDirectEntitlement,
  resolveUnlockRequest,
  revokeEntitlement,
  saveSiteSettings,
} from '../services/academyService';

interface OwnerPanelProps {
  adminUid: string;
  isAdmin: boolean;
  results: TestResultRecord[];
  announcements: AnnouncementRecord[];
  siteSettings: SiteSettings;
  onSiteSettingsSaved: (updated: SiteSettings) => void;
  onRefreshPublicData: () => Promise<void>;
  onToast: (message: string, kind?: 'success' | 'error') => void;
}

type OwnerTab = 'website' | 'requests' | 'codes' | 'students' | 'announcements' | 'results';

interface PaidCatalogItem {
  id: string;
  title: string;
  testType: 'chapter_test' | 'full_mock';
  pricePkr: number;
  group: string;
}

export const OwnerPanel: React.FC<OwnerPanelProps> = ({
  adminUid,
  isAdmin,
  results,
  announcements,
  siteSettings,
  onSiteSettingsSaved,
  onRefreshPublicData,
  onToast,
}) => {
  const [tab, setTab] = useState<OwnerTab>('website');
  const [loading, setLoading] = useState(false);
  const [requests, setRequests] = useState<UnlockRequestRecord[]>([]);
  const [codes, setCodes] = useState<AccessCodeRecord[]>([]);
  const [entitlements, setEntitlements] = useState<EntitlementRecord[]>([]);
  const [students, setStudents] = useState<UserProfile[]>([]);
  const [draftSettings, setDraftSettings] = useState<SiteSettings>(siteSettings);

  useEffect(() => {
    setDraftSettings(siteSettings);
  }, [siteSettings]);

  // Code generator form
  const paidCatalog = useMemo<PaidCatalogItem[]>(() => {
    const mocks: PaidCatalogItem[] = MOCK_TESTS.filter((m) => !m.isFree).map((m) => ({
      id: m.id,
      title: `${m.title} — ${m.subtitle}`,
      testType: 'full_mock',
      pricePkr: m.pricePkr,
      group: 'Full-Length 180-MCQ Mocks (PKR 400)',
    }));
    const chapters: PaidCatalogItem[] = SYLLABUS_UNITS.filter((u) => !u.isFree).map((u) => ({
      id: u.id,
      title: `${getSubjectMeta(u.subject).name} Unit ${u.unitNumber}: ${u.title}`,
      testType: 'chapter_test',
      pricePkr: u.pricePkr,
      group: `${getSubjectMeta(u.subject).name} Chapter Tests (PKR 50)`,
    }));
    return [...mocks, ...chapters];
  }, []);

  const [selectedTestId, setSelectedTestId] = useState<string>(paidCatalog[0]?.id || 'mock-03');
  const [targetStudentUid, setTargetStudentUid] = useState<string>('');
  const [copiedKey, setCopiedKey] = useState('');
  const [busyId, setBusyId] = useState('');
  const [ownerNotes, setOwnerNotes] = useState<Record<string, string>>({});

  // Announcement form
  const [annTitle, setAnnTitle] = useState('');
  const [annMessage, setAnnMessage] = useState('');
  const [annCategory, setAnnCategory] = useState<'Notice' | 'Exam Schedule' | 'Daily Quiz' | 'Offer'>('Notice');

  const loadAdminData = useCallback(async () => {
    if (!isAdmin) return;
    setLoading(true);
    try {
      const [reqs, cds, ents, usrs] = await Promise.all([
        fetchAllUnlockRequests(),
        fetchAllAccessCodes(),
        fetchAllEntitlements(),
        fetchAllUsersForAdmin(),
      ]);
      setRequests(reqs);
      setCodes(cds);
      setEntitlements(ents);
      setStudents(usrs);
      if (usrs.length > 0 && !targetStudentUid) {
        setTargetStudentUid(usrs[0].uid);
      }
    } catch (err) {
      onToast(err instanceof Error ? err.message : 'Unable to load owner panel data.', 'error');
    } finally {
      setLoading(false);
    }
  }, [isAdmin, onToast, targetStudentUid]);

  useEffect(() => {
    void loadAdminData();
  }, [loadAdminData]);

  if (!isAdmin) {
    return (
      <div className="max-w-xl mx-auto px-4 py-20 text-center space-y-4">
        <ShieldCheck className="w-10 h-10 text-[#C41E30] mx-auto" />
        <h1 className="font-display font-bold text-2xl text-[#041B35]">Owner Access Only</h1>
        <p className="text-sm text-[#4B6078] leading-relaxed">
          This control panel is restricted exclusively to academy owner <strong>{OWNER_NAME}</strong> (
          <span className="font-mono">{OWNER_EMAIL}</span>).
        </p>
      </div>
    );
  }

  const pendingCount = requests.filter((r) => r.status === 'pending').length;
  const unusedCodesCount = codes.filter((c) => !c.isUsed).length;

  const copyText = async (key: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(''), 1800);
      onToast('Copied to clipboard.', 'success');
    } catch {
      onToast('Copy failed. Please copy the text manually.', 'error');
    }
  };

  const handleGenerateCode = async () => {
    const item = paidCatalog.find((x) => x.id === selectedTestId);
    if (!item) return;
    setBusyId('gen-code');
    try {
      const created = await createAccessCode({
        testId: item.id,
        testTitle: item.title,
        testType: item.testType,
        pricePkr: item.pricePkr,
        adminUid,
      });
      setCodes((prev) => [created, ...prev]);
      onToast(`Generated unlock code ${created.code}`, 'success');
    } catch (err) {
      onToast(err instanceof Error ? err.message : 'Failed to create code.', 'error');
    } finally {
      setBusyId('');
    }
  };

  const handleDeleteCode = async (code: string) => {
    setBusyId(code);
    try {
      await deleteAccessCode(code);
      setCodes((prev) => prev.filter((c) => c.code !== code));
      onToast(`Deleted code ${code}.`, 'success');
    } catch (err) {
      onToast(err instanceof Error ? err.message : 'Could not delete code.', 'error');
    } finally {
      setBusyId('');
    }
  };

  const handleResolveRequest = async (req: UnlockRequestRecord, action: 'approved' | 'rejected') => {
    setBusyId(req.id);
    try {
      await resolveUnlockRequest({
        request: req,
        action,
        ownerNote: ownerNotes[req.id] || (action === 'approved' ? 'Verified & unlocked.' : 'Payment not found.'),
        adminUid,
      });
      onToast(
        action === 'approved'
          ? `Approved & unlocked "${req.testTitle}" for ${req.studentName}.`
          : `Rejected request from ${req.studentName}.`,
        'success',
      );
      await loadAdminData();
    } catch (err) {
      onToast(err instanceof Error ? err.message : 'Failed to update request.', 'error');
    } finally {
      setBusyId('');
    }
  };

  const handleDirectGrant = async () => {
    const item = paidCatalog.find((x) => x.id === selectedTestId);
    const student = students.find((s) => s.uid === targetStudentUid);
    if (!item || !student) {
      onToast('Select both a student and a paid test.', 'error');
      return;
    }
    setBusyId('direct-grant');
    try {
      await grantDirectEntitlement({
        userId: student.uid,
        testId: item.id,
        testTitle: item.title,
        testType: item.testType,
        pricePkr: item.pricePkr,
        adminUid,
      });
      onToast(`Unlocked "${item.title}" for ${student.displayName}.`, 'success');
      await loadAdminData();
    } catch (err) {
      onToast(err instanceof Error ? err.message : 'Failed to unlock test.', 'error');
    } finally {
      setBusyId('');
    }
  };

  const handleRevoke = async (entId: string) => {
    setBusyId(entId);
    try {
      await revokeEntitlement(entId);
      setEntitlements((prev) => prev.filter((e) => e.id !== entId));
      onToast('Access revoked.', 'success');
    } catch (err) {
      onToast(err instanceof Error ? err.message : 'Failed to revoke access.', 'error');
    } finally {
      setBusyId('');
    }
  };

  const handlePostAnnouncement = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!annTitle.trim() || !annMessage.trim()) return;
    setBusyId('post-ann');
    try {
      await createAnnouncement({
        title: annTitle,
        message: annMessage,
        category: annCategory,
        authorName: OWNER_NAME,
        adminUid,
      });
      setAnnTitle('');
      setAnnMessage('');
      await onRefreshPublicData();
      onToast('Announcement published on home page.', 'success');
    } catch (err) {
      onToast(err instanceof Error ? err.message : 'Failed to publish announcement.', 'error');
    } finally {
      setBusyId('');
    }
  };

  const handleDeleteAnnouncement = async (id: string) => {
    setBusyId(id);
    try {
      await deleteAnnouncement(id);
      await onRefreshPublicData();
      onToast('Announcement deleted.', 'success');
    } catch (err) {
      onToast(err instanceof Error ? err.message : 'Failed to delete announcement.', 'error');
    } finally {
      setBusyId('');
    }
  };

  const handleDeleteResult = async (id: string) => {
    setBusyId(id);
    try {
      await deleteResult(id);
      await onRefreshPublicData();
      onToast('Result entry removed.', 'success');
    } catch (err) {
      onToast(err instanceof Error ? err.message : 'Failed to delete result.', 'error');
    } finally {
      setBusyId('');
    }
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusyId('save-settings');
    try {
      const saved = await saveSiteSettings(draftSettings, adminUid);
      onSiteSettingsSaved(saved);
      onToast('Website changes saved live for all visitors!', 'success');
    } catch (err) {
      onToast(err instanceof Error ? err.message : 'Failed to save website changes.', 'error');
    } finally {
      setBusyId('');
    }
  };

  const handleResetSettings = () => {
    setDraftSettings(DEFAULT_SITE_SETTINGS);
    onToast('Loaded defaults — click "Save Website Changes" to apply live.', 'success');
  };

  const studentNameMap = new Map(students.map((s) => [s.uid, `${s.displayName} (${s.email})`]));

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Header */}
      <div className="bg-[#041B35] text-white rounded-2xl p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div className="space-y-1.5">
          <p className="text-xs font-bold uppercase tracking-wider text-[#F4BE3B] flex items-center gap-1.5">
            <ShieldCheck className="w-4 h-4" />
            Admin Panel · {draftSettings.academyName || ACADEMY_NAME}
          </p>
          <h1 className="font-display font-bold text-2xl sm:text-3xl">{OWNER_NAME}</h1>
          <p className="text-xs sm:text-sm text-[#A8BDD4]">
            Edit live website text, top banner, WhatsApp link &amp; payment instructions — plus approve student
            requests, generate unlock codes, and post notices.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-5">
          <div className="font-mono tabular-nums">
            <p className="text-[11px] font-sans text-[#A8BDD4]">Pending Requests</p>
            <p className="text-2xl font-bold text-[#F4BE3B]">{pendingCount}</p>
          </div>
          <div className="font-mono tabular-nums">
            <p className="text-[11px] font-sans text-[#A8BDD4]">Unused Codes</p>
            <p className="text-2xl font-bold text-white">{unusedCodesCount}</p>
          </div>
          <div className="font-mono tabular-nums">
            <p className="text-[11px] font-sans text-[#A8BDD4]">Students</p>
            <p className="text-2xl font-bold text-white">{students.length}</p>
          </div>
          <button
            onClick={() => void loadAdminData()}
            disabled={loading}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-white/10 hover:bg-white/20 text-xs font-semibold transition-colors"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2">
        {(
          [
            { id: 'website', label: 'Edit Website' },
            { id: 'requests', label: `Unlock Requests (${pendingCount})` },
            { id: 'codes', label: `Access Codes (${unusedCodesCount})` },
            { id: 'students', label: `Students & Direct Unlock` },
            { id: 'announcements', label: `Announcements (${announcements.length})` },
            { id: 'results', label: `Results Moderation (${results.length})` },
          ] as const
        ).map((item) => (
          <button
            key={item.id}
            onClick={() => setTab(item.id)}
            className={`px-4 py-2.5 rounded-lg text-xs sm:text-sm font-semibold whitespace-nowrap transition-colors ${
              tab === item.id
                ? 'bg-[#041B35] text-white'
                : 'bg-white border border-[#DBE2EC] text-[#334E68] hover:border-[#0B4354]'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {/* Tab 0: Live Website Editor */}
      {tab === 'website' && (
        <form
          onSubmit={handleSaveSettings}
          className="bg-white rounded-2xl border border-[#DBE2EC] p-6 sm:p-8 space-y-6"
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#EEF2F6] pb-4">
            <div className="space-y-1">
              <h2 className="font-display font-bold text-xl text-[#041B35] flex items-center gap-2">
                <Edit3 className="w-5 h-5 text-[#0B4354]" />
                Live Website Content Editor
              </h2>
              <p className="text-xs sm:text-sm text-[#4B6078]">
                Any change saved here updates immediately for every visitor — no code editing or republishing
                required.
              </p>
            </div>
            <button
              type="button"
              onClick={handleResetSettings}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[#CBD5E1] text-xs font-semibold text-[#334E68] hover:bg-[#F4F6F9] self-start sm:self-auto"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset Defaults
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div>
              <label className="block text-xs font-semibold text-[#0F2035] mb-1.5">Academy Name</label>
              <input
                type="text"
                required
                minLength={2}
                maxLength={100}
                value={draftSettings.academyName}
                onChange={(e) => setDraftSettings((s) => ({ ...s, academyName: e.target.value }))}
                className="w-full px-3.5 py-2.5 rounded-lg border border-[#CBD5E1] text-sm focus:outline-none focus:ring-2 focus:ring-[#0B4354]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#0F2035] mb-1.5">Owner / Founder Name</label>
              <input
                type="text"
                required
                minLength={2}
                maxLength={100}
                value={draftSettings.ownerName}
                onChange={(e) => setDraftSettings((s) => ({ ...s, ownerName: e.target.value }))}
                className="w-full px-3.5 py-2.5 rounded-lg border border-[#CBD5E1] text-sm focus:outline-none focus:ring-2 focus:ring-[#0B4354]"
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-xs font-semibold text-[#0F2035] mb-1.5">
                Top Notice Banner (Optional — shows at the top of every page)
              </label>
              <input
                type="text"
                maxLength={240}
                value={draftSettings.bannerText}
                onChange={(e) => setDraftSettings((s) => ({ ...s, bannerText: e.target.value }))}
                placeholder="Example: New Mock Test 3 is now open! Message on WhatsApp to unlock."
                className="w-full px-3.5 py-2.5 rounded-lg border border-[#CBD5E1] text-sm focus:outline-none focus:ring-2 focus:ring-[#0B4354]"
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-xs font-semibold text-[#0F2035] mb-1.5">Hero Tagline (small gold line)</label>
              <input
                type="text"
                maxLength={180}
                value={draftSettings.heroTagline}
                onChange={(e) => setDraftSettings((s) => ({ ...s, heroTagline: e.target.value }))}
                className="w-full px-3.5 py-2.5 rounded-lg border border-[#CBD5E1] text-sm focus:outline-none focus:ring-2 focus:ring-[#0B4354]"
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-xs font-semibold text-[#0F2035] mb-1.5">Hero Main Headline</label>
              <input
                type="text"
                required
                minLength={3}
                maxLength={180}
                value={draftSettings.heroHeadline}
                onChange={(e) => setDraftSettings((s) => ({ ...s, heroHeadline: e.target.value }))}
                className="w-full px-3.5 py-2.5 rounded-lg border border-[#CBD5E1] text-sm focus:outline-none focus:ring-2 focus:ring-[#0B4354]"
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-xs font-semibold text-[#0F2035] mb-1.5">Hero Description</label>
              <textarea
                rows={3}
                maxLength={600}
                value={draftSettings.heroDescription}
                onChange={(e) => setDraftSettings((s) => ({ ...s, heroDescription: e.target.value }))}
                className="w-full px-3.5 py-2.5 rounded-lg border border-[#CBD5E1] text-sm focus:outline-none focus:ring-2 focus:ring-[#0B4354]"
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-xs font-semibold text-[#0F2035] mb-1.5">Emblem Card Subtitle</label>
              <input
                type="text"
                maxLength={300}
                value={draftSettings.emblemSubtitle}
                onChange={(e) => setDraftSettings((s) => ({ ...s, emblemSubtitle: e.target.value }))}
                className="w-full px-3.5 py-2.5 rounded-lg border border-[#CBD5E1] text-sm focus:outline-none focus:ring-2 focus:ring-[#0B4354]"
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-xs font-semibold text-[#0F2035] mb-1.5">
                Official WhatsApp Channel URL (must start with https://)
              </label>
              <input
                type="url"
                maxLength={300}
                value={draftSettings.whatsappUrl}
                onChange={(e) => setDraftSettings((s) => ({ ...s, whatsappUrl: e.target.value }))}
                className="w-full px-3.5 py-2.5 rounded-lg border border-[#CBD5E1] font-mono text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-[#0B4354]"
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-xs font-semibold text-[#0F2035] mb-1.5">
                Payment Instructions (shown inside Unlock popup for EasyPaisa / JazzCash / Bank)
              </label>
              <textarea
                rows={3}
                maxLength={600}
                value={draftSettings.paymentInstructions}
                onChange={(e) => setDraftSettings((s) => ({ ...s, paymentInstructions: e.target.value }))}
                placeholder="Write your EasyPaisa / JazzCash / Bank details or WhatsApp instructions…"
                className="w-full px-3.5 py-2.5 rounded-lg border border-[#CBD5E1] text-sm focus:outline-none focus:ring-2 focus:ring-[#0B4354]"
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-xs font-semibold text-[#0F2035] mb-1.5">Founder Quote (Home Page)</label>
              <textarea
                rows={3}
                maxLength={600}
                value={draftSettings.founderQuote}
                onChange={(e) => setDraftSettings((s) => ({ ...s, founderQuote: e.target.value }))}
                className="w-full px-3.5 py-2.5 rounded-lg border border-[#CBD5E1] text-sm focus:outline-none focus:ring-2 focus:ring-[#0B4354]"
              />
            </div>
          </div>

          <div className="pt-2 flex flex-wrap items-center justify-end gap-3 border-t border-[#EEF2F6]">
            <button
              type="submit"
              disabled={busyId === 'save-settings'}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-[#041B35] hover:bg-[#0B4354] text-white text-sm font-bold transition-colors disabled:opacity-60"
            >
              <Save className="w-4 h-4 text-[#F4BE3B]" />
              {busyId === 'save-settings' ? 'Saving Live…' : 'Save Website Changes'}
            </button>
          </div>
        </form>
      )}

      {/* Tab 1: Unlock Requests */}
      {tab === 'requests' && (
        <div className="bg-white rounded-2xl border border-[#DBE2EC] divide-y divide-[#EEF2F6]">
          {requests.length === 0 ? (
            <div className="p-12 text-center text-sm text-[#4B6078]">
              No payment verification requests submitted yet.
            </div>
          ) : (
            requests.map((req) => (
              <div key={req.id} className="p-6 flex flex-col lg:flex-row lg:items-start justify-between gap-5">
                <div className="space-y-2 flex-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <span
                      className={`font-bold uppercase ${
                        req.status === 'approved'
                          ? 'text-emerald-700'
                          : req.status === 'rejected'
                          ? 'text-[#C41E30]'
                          : 'text-[#B87E00]'
                      }`}
                    >
                      {req.status}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono font-semibold text-[#041B35]">PKR {req.pricePkr}</span>
                    <span aria-hidden="true">·</span>
                    <span className="text-[#4B6078]">{req.testType === 'full_mock' ? 'Full Mock' : 'Chapter Test'}</span>
                  </div>
                  <h3 className="font-display font-bold text-base text-[#041B35]">{req.testTitle}</h3>
                  <p className="text-sm text-[#334E68]">
                    <strong>{req.studentName}</strong> · {req.studentEmail} · WhatsApp:{' '}
                    <span className="font-mono">{req.whatsappNumber}</span>
                  </p>
                  <p className="text-xs font-mono bg-[#F4F6F9] border border-[#E7ECF3] rounded-lg px-3 py-2 text-[#041B35]">
                    Trx / Ref: {req.paymentRef}
                  </p>
                  {req.ownerNote && (
                    <p className="text-xs text-[#64748B]">Owner Note: {req.ownerNote}</p>
                  )}
                </div>

                {req.status === 'pending' && (
                  <div className="lg:w-80 space-y-2.5 shrink-0">
                    <input
                      type="text"
                      value={ownerNotes[req.id] || ''}
                      onChange={(e) => setOwnerNotes((prev) => ({ ...prev, [req.id]: e.target.value }))}
                      placeholder="Optional note to record…"
                      className="w-full px-3 py-2 rounded-lg border border-[#CBD5E1] text-xs focus:outline-none focus:ring-2 focus:ring-[#0B4354]"
                    />
                    <div className="flex gap-2">
                      <button
                        disabled={busyId === req.id}
                        onClick={() => void handleResolveRequest(req, 'approved')}
                        className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-[#0E7A48] hover:bg-[#109155] text-white text-xs font-bold disabled:opacity-60"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        Approve &amp; Unlock
                      </button>
                      <button
                        disabled={busyId === req.id}
                        onClick={() => void handleResolveRequest(req, 'rejected')}
                        className="inline-flex items-center justify-center gap-1 px-3 py-2 rounded-lg border border-red-200 bg-red-50 text-[#C41E30] hover:bg-red-100 text-xs font-bold disabled:opacity-60"
                      >
                        <XCircle className="w-3.5 h-3.5" />
                        Reject
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      )}

      {/* Tab 2: Access Codes */}
      {tab === 'codes' && (
        <div className="space-y-6">
          <div className="bg-white rounded-2xl border border-[#DBE2EC] p-6 space-y-4">
            <h2 className="font-display font-bold text-lg text-[#041B35] flex items-center gap-2">
              <KeyRound className="w-5 h-5 text-[#B87E00]" />
              Generate Single-Use Unlock Code
            </h2>
            <div className="flex flex-col md:flex-row gap-3">
              <select
                value={selectedTestId}
                onChange={(e) => setSelectedTestId(e.target.value)}
                className="flex-1 px-3.5 py-2.5 rounded-lg border border-[#CBD5E1] text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#0B4354]"
              >
                {paidCatalog.map((item) => (
                  <option key={item.id} value={item.id}>
                    [PKR {item.pricePkr}] {item.title}
                  </option>
                ))}
              </select>
              <button
                onClick={() => void handleGenerateCode()}
                disabled={busyId === 'gen-code'}
                className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg bg-[#041B35] hover:bg-[#0B4354] text-white text-sm font-bold whitespace-nowrap disabled:opacity-60"
              >
                <Plus className="w-4 h-4" />
                {busyId === 'gen-code' ? 'Creating…' : 'Generate Code'}
              </button>
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-[#DBE2EC] overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-[#F8FAFC] text-xs font-semibold text-[#4B6078] border-b border-[#DBE2EC]">
                  <tr>
                    <th className="px-5 py-3">Code</th>
                    <th className="px-5 py-3">Test</th>
                    <th className="px-5 py-3">Fee</th>
                    <th className="px-5 py-3">Status</th>
                    <th className="px-5 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EEF2F6]">
                  {codes.map((c) => {
                    const waText = `Assalam-o-Alaikum! Your ${ACADEMY_NAME} unlock code for "${c.testTitle}" is:\n\n${c.code}\n\nOpen the test, click "Unlock", choose "3. Enter Code", and paste this code.`;
                    return (
                      <tr key={c.code} className="hover:bg-[#F8FAFC]">
                        <td className="px-5 py-3 font-mono font-bold text-[#041B35]">{c.code}</td>
                        <td className="px-5 py-3 text-xs sm:text-sm text-[#334E68]">{c.testTitle}</td>
                        <td className="px-5 py-3 font-mono text-xs text-[#4B6078]">PKR {c.pricePkr}</td>
                        <td className="px-5 py-3 text-xs">
                          {c.isUsed ? (
                            <span className="text-[#64748B]">Used by {c.usedByName || 'Student'}</span>
                          ) : (
                            <span className="font-bold text-emerald-700">Available</span>
                          )}
                        </td>
                        <td className="px-5 py-3 text-right whitespace-nowrap space-x-2">
                          {!c.isUsed && (
                            <>
                              <button
                                onClick={() => void copyText(c.code, waText)}
                                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md bg-[#EEF2F6] hover:bg-[#DDE5EF] text-xs font-semibold text-[#041B35]"
                              >
                                {copiedKey === c.code ? (
                                  <Check className="w-3.5 h-3.5 text-emerald-600" />
                                ) : (
                                  <Copy className="w-3.5 h-3.5" />
                                )}
                                Copy WA Msg
                              </button>
                              <button
                                onClick={() => void handleDeleteCode(c.code)}
                                disabled={busyId === c.code}
                                className="inline-flex items-center p-1.5 rounded-md text-[#64748B] hover:text-[#C41E30] hover:bg-red-50"
                                title="Delete unused code"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                  {codes.length === 0 && (
                    <tr>
                      <td colSpan={5} className="px-5 py-10 text-center text-sm text-[#4B6078]">
                        No access codes generated yet.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Tab 3: Students & Direct Unlock */}
      {tab === 'students' && (
        <div className="space-y-6">
          <div className="bg-white rounded-2xl border border-[#DBE2EC] p-6 space-y-4">
            <h2 className="font-display font-bold text-lg text-[#041B35] flex items-center gap-2">
              <Unlock className="w-5 h-5 text-[#0B4354]" />
              Directly Unlock Paid Test for Signed-In Student
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
              <select
                value={targetStudentUid}
                onChange={(e) => setTargetStudentUid(e.target.value)}
                className="md:col-span-5 px-3.5 py-2.5 rounded-lg border border-[#CBD5E1] text-sm bg-white"
              >
                {students.map((s) => (
                  <option key={s.uid} value={s.uid}>
                    {s.displayName} — {s.email}
                  </option>
                ))}
              </select>
              <select
                value={selectedTestId}
                onChange={(e) => setSelectedTestId(e.target.value)}
                className="md:col-span-5 px-3.5 py-2.5 rounded-lg border border-[#CBD5E1] text-sm bg-white"
              >
                {paidCatalog.map((item) => (
                  <option key={item.id} value={item.id}>
                    [PKR {item.pricePkr}] {item.title}
                  </option>
                ))}
              </select>
              <button
                onClick={() => void handleDirectGrant()}
                disabled={busyId === 'direct-grant' || students.length === 0}
                className="md:col-span-2 px-4 py-2.5 rounded-lg bg-[#0E7A48] hover:bg-[#109155] text-white text-sm font-bold disabled:opacity-60"
              >
                Unlock Now
              </button>
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-[#DBE2EC] overflow-hidden">
            <div className="px-5 py-4 border-b border-[#DBE2EC] flex items-center gap-2">
              <Users className="w-4 h-4 text-[#0B4354]" />
              <h3 className="font-display font-bold text-base text-[#041B35]">
                Active Paid Unlocks ({entitlements.length})
              </h3>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-[#F8FAFC] text-xs font-semibold text-[#4B6078] border-b border-[#DBE2EC]">
                  <tr>
                    <th className="px-5 py-3">Student</th>
                    <th className="px-5 py-3">Unlocked Test</th>
                    <th className="px-5 py-3">Method</th>
                    <th className="px-5 py-3 text-right">Revoke</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EEF2F6]">
                  {entitlements.map((ent) => (
                    <tr key={ent.id} className="hover:bg-[#F8FAFC]">
                      <td className="px-5 py-3 text-xs sm:text-sm font-medium text-[#0F2035]">
                        {studentNameMap.get(ent.userId) || ent.userId}
                      </td>
                      <td className="px-5 py-3 text-xs sm:text-sm text-[#334E68]">{ent.testTitle}</td>
                      <td className="px-5 py-3 font-mono text-xs text-[#64748B]">
                        {ent.unlockMethod === 'access_code' ? `Code: ${ent.codeUsed}` : 'Direct Owner Unlock'}
                      </td>
                      <td className="px-5 py-3 text-right">
                        <button
                          onClick={() => void handleRevoke(ent.id)}
                          disabled={busyId === ent.id}
                          className="text-xs font-semibold text-[#C41E30] hover:underline disabled:opacity-50"
                        >
                          Revoke
                        </button>
                      </td>
                    </tr>
                  ))}
                  {entitlements.length === 0 && (
                    <tr>
                      <td colSpan={4} className="px-5 py-10 text-center text-sm text-[#4B6078]">
                        No paid test unlocks granted yet.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Tab 4: Announcements */}
      {tab === 'announcements' && (
        <div className="space-y-6">
          <form onSubmit={handlePostAnnouncement} className="bg-white rounded-2xl border border-[#DBE2EC] p-6 space-y-4">
            <h2 className="font-display font-bold text-lg text-[#041B35] flex items-center gap-2">
              <Megaphone className="w-5 h-5 text-[#0B4354]" />
              Post Academy Announcement
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <input
                type="text"
                required
                value={annTitle}
                onChange={(e) => setAnnTitle(e.target.value)}
                placeholder="Headline (e.g. Mock Test 3 Schedule)"
                className="md:col-span-2 px-3.5 py-2.5 rounded-lg border border-[#CBD5E1] text-sm"
              />
              <select
                value={annCategory}
                onChange={(e) => setAnnCategory(e.target.value as typeof annCategory)}
                className="px-3.5 py-2.5 rounded-lg border border-[#CBD5E1] text-sm bg-white"
              >
                <option value="Notice">Notice</option>
                <option value="Exam Schedule">Exam Schedule</option>
                <option value="Daily Quiz">Daily Quiz</option>
                <option value="Offer">Offer</option>
              </select>
            </div>
            <textarea
              required
              rows={3}
              value={annMessage}
              onChange={(e) => setAnnMessage(e.target.value)}
              placeholder="Write your message for all MDCAT 2027 students…"
              className="w-full px-3.5 py-2.5 rounded-lg border border-[#CBD5E1] text-sm"
            />
            <button
              type="submit"
              disabled={busyId === 'post-ann'}
              className="px-5 py-2.5 rounded-lg bg-[#041B35] hover:bg-[#0B4354] text-white text-sm font-bold disabled:opacity-60"
            >
              Publish Notice
            </button>
          </form>

          <div className="bg-white rounded-2xl border border-[#DBE2EC] divide-y divide-[#EEF2F6]">
            {announcements.map((a) => (
              <div key={a.id} className="p-5 flex items-start justify-between gap-4">
                <div className="space-y-1">
                  <p className="text-xs font-bold text-[#B87E00] uppercase">{a.category}</p>
                  <h3 className="font-display font-bold text-base text-[#041B35]">{a.title}</h3>
                  <p className="text-sm text-[#4B6078] leading-relaxed">{a.message}</p>
                </div>
                <button
                  onClick={() => void handleDeleteAnnouncement(a.id)}
                  disabled={busyId === a.id}
                  className="p-2 rounded-lg text-[#64748B] hover:text-[#C41E30] hover:bg-red-50 shrink-0"
                  aria-label="Delete announcement"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
            {announcements.length === 0 && (
              <div className="p-10 text-center text-sm text-[#4B6078]">No announcements posted yet.</div>
            )}
          </div>
        </div>
      )}

      {/* Tab 5: Results Moderation */}
      {tab === 'results' && (
        <div className="bg-white rounded-2xl border border-[#DBE2EC] overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-[#F8FAFC] text-xs font-semibold text-[#4B6078] border-b border-[#DBE2EC]">
                <tr>
                  <th className="px-5 py-3">Student</th>
                  <th className="px-5 py-3">Test</th>
                  <th className="px-5 py-3">Date</th>
                  <th className="px-5 py-3 text-right">Score</th>
                  <th className="px-5 py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EEF2F6]">
                {results.map((r) => (
                  <tr key={r.id} className="hover:bg-[#F8FAFC]">
                    <td className="px-5 py-3 font-medium text-[#0F2035]">
                      {r.studentName} <span className="text-xs text-[#64748B]">({r.city})</span>
                    </td>
                    <td className="px-5 py-3 text-xs sm:text-sm text-[#334E68]">{r.testTitle}</td>
                    <td className="px-5 py-3 font-mono text-xs text-[#64748B]">{r.dateKey}</td>
                    <td className="px-5 py-3 text-right font-mono font-semibold text-[#041B35]">
                      {r.score}/{r.total} ({r.percentage}%)
                    </td>
                    <td className="px-5 py-3 text-right">
                      <button
                        onClick={() => void handleDeleteResult(r.id)}
                        disabled={busyId === r.id}
                        className="text-xs font-semibold text-[#C41E30] hover:underline disabled:opacity-50"
                      >
                        Remove
                      </button>
                    </td>
                  </tr>
                ))}
                {results.length === 0 && (
                  <tr>
                    <td colSpan={5} className="px-5 py-10 text-center text-sm text-[#4B6078]">
                      No student results submitted yet.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
