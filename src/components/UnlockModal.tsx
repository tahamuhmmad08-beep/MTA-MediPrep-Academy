import React, { useState } from 'react';
import {
  Check,
  Copy,
  ExternalLink,
  KeyRound,
  Lock,
  MessageCircle,
  Send,
  X,
} from 'lucide-react';
import {
  ACADEMY_NAME,
  OWNER_NAME,
  SiteSettings,
  UserProfile,
  WHATSAPP_CHANNEL_URL,
} from '../types';
import { redeemAccessCode, submitUnlockRequest } from '../services/academyService';

export interface UnlockTarget {
  testId: string;
  testTitle: string;
  testType: 'chapter_test' | 'full_mock';
  pricePkr: number;
}

interface UnlockModalProps {
  target: UnlockTarget | null;
  onClose: () => void;
  user: { uid: string; email: string | null; displayName: string | null } | null;
  profile: UserProfile | null;
  onSignIn: () => void;
  onUnlocked: (testId: string, testTitle: string) => void;
  siteSettings?: SiteSettings;
}

export const UnlockModal: React.FC<UnlockModalProps> = ({
  target,
  onClose,
  user,
  profile,
  onSignIn,
  onUnlocked,
  siteSettings,
}) => {
  const academyName = siteSettings?.academyName || ACADEMY_NAME;
  const ownerName = siteSettings?.ownerName || OWNER_NAME;
  const whatsappUrl = siteSettings?.whatsappUrl || WHATSAPP_CHANNEL_URL;
  const paymentInstructions =
    siteSettings?.paymentInstructions ||
    `Contact academy owner ${ownerName} on the official WhatsApp channel to receive EasyPaisa / JazzCash / Bank payment details.`;
  const [tab, setTab] = useState<'whatsapp' | 'code' | 'request'>('whatsapp');
  const [codeInput, setCodeInput] = useState('');
  const [whatsappNum, setWhatsappNum] = useState(profile?.whatsappNumber || '');
  const [paymentRef, setPaymentRef] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [copied, setCopied] = useState(false);

  if (!target) return null;

  const orderMessage = `Assalam-o-Alaikum ${ownerName}! I want to unlock "${target.testTitle}" (PKR ${target.pricePkr}) on ${academyName}.\nMy Email: ${user?.email || '(please sign in first)'}\nMy Name: ${profile?.displayName || user?.displayName || 'Student'}\nTest ID: ${target.testId}`;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(orderMessage);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setError('Could not copy automatically. Please select and copy the message text.');
    }
  };

  const handleRedeem = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      onSignIn();
      return;
    }
    setBusy(true);
    setError('');
    setSuccess('');
    try {
      const res = await redeemAccessCode({
        rawCode: codeInput,
        uid: user.uid,
        studentName: profile?.displayName || user.displayName || 'Student',
      });
      setSuccess(`Unlocked "${res.testTitle}"! You can start your test now.`);
      setCodeInput('');
      setTimeout(() => {
        onUnlocked(res.testId, res.testTitle);
        onClose();
      }, 1000);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to redeem this code.');
    } finally {
      setBusy(false);
    }
  };

  const handleSubmitRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !user.email) {
      onSignIn();
      return;
    }
    if (whatsappNum.trim().length < 7) {
      setError('Please enter a valid WhatsApp number so the owner can contact you.');
      return;
    }
    if (paymentRef.trim().length < 3) {
      setError('Please enter your EasyPaisa, JazzCash, or Bank Transaction ID / sender name.');
      return;
    }
    setBusy(true);
    setError('');
    setSuccess('');
    try {
      await submitUnlockRequest({
        userId: user.uid,
        studentName: profile?.displayName || user.displayName || 'Student',
        studentEmail: user.email,
        whatsappNumber: whatsappNum.trim(),
        testId: target.testId,
        testTitle: target.testTitle,
        testType: target.testType,
        pricePkr: target.pricePkr,
        paymentRef: paymentRef.trim(),
      });
      setSuccess(
        `Request sent to ${OWNER_NAME}! Once verified, this test will unlock automatically in your account.`,
      );
      setPaymentRef('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to submit payment request.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-[#041B35]/70 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl border border-[#DBE2EC] max-w-lg w-full overflow-hidden shadow-xl">
        {/* Header */}
        <div className="bg-[#041B35] text-white px-6 py-5 flex items-start justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-xs text-[#F4BE3B] font-medium">
              <Lock className="w-3.5 h-3.5" />
              <span>Paid Test Access</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono tabular-nums">PKR {target.pricePkr}</span>
            </div>
            <h2 className="font-display font-bold text-lg leading-snug">{target.testTitle}</h2>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-[#CBD8E6] hover:text-white hover:bg-white/10"
            aria-label="Close modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Segmented tabs */}
        <div className="px-6 pt-4">
          <div className="grid grid-cols-3 gap-1 p-1 bg-[#EEF2F6] rounded-lg text-xs font-semibold">
            <button
              onClick={() => { setTab('whatsapp'); setError(''); setSuccess(''); }}
              className={`py-2 px-2 rounded-md transition-colors whitespace-nowrap ${
                tab === 'whatsapp' ? 'bg-white text-[#041B35] shadow-sm' : 'text-[#4B6078] hover:text-[#041B35]'
              }`}
            >
              1. WhatsApp
            </button>
            <button
              onClick={() => { setTab('request'); setError(''); setSuccess(''); }}
              className={`py-2 px-2 rounded-md transition-colors whitespace-nowrap ${
                tab === 'request' ? 'bg-white text-[#041B35] shadow-sm' : 'text-[#4B6078] hover:text-[#041B35]'
              }`}
            >
              2. Send Trx ID
            </button>
            <button
              onClick={() => { setTab('code'); setError(''); setSuccess(''); }}
              className={`py-2 px-2 rounded-md transition-colors whitespace-nowrap ${
                tab === 'code' ? 'bg-white text-[#041B35] shadow-sm' : 'text-[#4B6078] hover:text-[#041B35]'
              }`}
            >
              3. Enter Code
            </button>
          </div>
        </div>

        <div className="p-6 space-y-4">
          {!user && (
            <div className="bg-[#FDF4DC] border border-[#F4BE3B]/60 rounded-xl p-4 flex items-center justify-between gap-3">
              <p className="text-xs text-[#041B35] leading-relaxed">
                Sign in with Google first so your unlocked tests stay permanently saved to your account.
              </p>
              <button
                onClick={onSignIn}
                className="px-3 py-2 rounded-lg bg-[#041B35] text-white text-xs font-semibold whitespace-nowrap shrink-0"
              >
                Sign In
              </button>
            </div>
          )}

          {error && (
            <div className="text-xs font-medium text-[#A41623] bg-red-50 border border-red-200 rounded-lg px-3.5 py-2.5">
              {error}
            </div>
          )}
          {success && (
            <div className="text-xs font-medium text-[#065F46] bg-emerald-50 border border-emerald-200 rounded-lg px-3.5 py-2.5">
              {success}
            </div>
          )}

          {tab === 'whatsapp' && (
            <div className="space-y-4">
              <p className="text-sm text-[#4B6078] leading-relaxed whitespace-pre-line">
                {paymentInstructions} (Fee: <strong className="font-mono text-[#041B35]">PKR {target.pricePkr}</strong>)
              </p>
              <div className="bg-[#F4F6F9] border border-[#DBE2EC] rounded-xl p-3.5 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-[#0F2035]">Ready-to-send order message</span>
                  <button
                    onClick={handleCopy}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[#0B4354] hover:text-[#041B35]"
                  >
                    {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                    {copied ? 'Copied' : 'Copy'}
                  </button>
                </div>
                <pre className="text-xs font-mono text-[#334E68] whitespace-pre-wrap leading-relaxed">
                  {orderMessage}
                </pre>
              </div>
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-lg bg-[#0E7A48] hover:bg-[#109155] text-white text-sm font-bold transition-colors"
              >
                <MessageCircle className="w-4 h-4" />
                Open Official WhatsApp Channel
                <ExternalLink className="w-4 h-4 opacity-80" />
              </a>
              <p className="text-xs text-[#4B6078] text-center">
                After paying, either share your Trx ID in tab 2 or enter your unlock code in tab 3.
              </p>
            </div>
          )}

          {tab === 'request' && (
            <form onSubmit={handleSubmitRequest} className="space-y-3.5">
              <p className="text-xs text-[#4B6078] leading-relaxed">
                Already sent <strong className="font-mono text-[#041B35]">PKR {target.pricePkr}</strong>? Submit your
                payment reference below. {OWNER_NAME} verifies it directly in the Owner Panel and unlocks your test.
              </p>
              <div>
                <label className="block text-xs font-semibold text-[#0F2035] mb-1">Your WhatsApp Number</label>
                <input
                  type="text"
                  required
                  value={whatsappNum}
                  onChange={(e) => setWhatsappNum(e.target.value)}
                  placeholder="e.g. 0300-1234567"
                  className="w-full px-3.5 py-2.5 rounded-lg border border-[#CBD5E1] text-sm focus:outline-none focus:ring-2 focus:ring-[#0B4354]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#0F2035] mb-1">
                  EasyPaisa / JazzCash / Bank Trx ID
                </label>
                <input
                  type="text"
                  required
                  value={paymentRef}
                  onChange={(e) => setPaymentRef(e.target.value)}
                  placeholder="e.g. TID 1829475021 - EasyPaisa"
                  className="w-full px-3.5 py-2.5 rounded-lg border border-[#CBD5E1] text-sm focus:outline-none focus:ring-2 focus:ring-[#0B4354]"
                />
              </div>
              <button
                type="submit"
                disabled={busy}
                className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-lg bg-[#041B35] hover:bg-[#0B4354] text-white text-sm font-bold transition-colors disabled:opacity-60"
              >
                <Send className="w-4 h-4" />
                {busy ? 'Submitting…' : 'Send Verification Request'}
              </button>
            </form>
          )}

          {tab === 'code' && (
            <form onSubmit={handleRedeem} className="space-y-3.5">
              <p className="text-xs text-[#4B6078] leading-relaxed">
                Received a single-use unlock code from <strong className="text-[#041B35]">{OWNER_NAME}</strong> on
                WhatsApp? Enter it here to activate your test immediately.
              </p>
              <div>
                <label className="block text-xs font-semibold text-[#0F2035] mb-1">Access Code</label>
                <input
                  type="text"
                  required
                  value={codeInput}
                  onChange={(e) => setCodeInput(e.target.value.toUpperCase())}
                  placeholder="e.g. MTA7K2P9X4"
                  className="w-full px-3.5 py-2.5 rounded-lg border border-[#CBD5E1] font-mono text-sm tracking-wider uppercase focus:outline-none focus:ring-2 focus:ring-[#0B4354]"
                />
              </div>
              <button
                type="submit"
                disabled={busy}
                className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-lg bg-[#B87E00] hover:bg-[#9C6B00] text-white text-sm font-bold transition-colors disabled:opacity-60"
              >
                <KeyRound className="w-4 h-4" />
                {busy ? 'Verifying…' : 'Unlock Test Immediately'}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
